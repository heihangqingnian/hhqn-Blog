<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import AlbumBanner from "./AlbumBanner.vue";
import PhotoPreview from "./PhotoPreview.vue";

export interface Photo {
  id: number;
  url: string;
  title: string;
  description: string;
}

export interface AlbumData {
  id: number;
  name: string;
  description: string;
  photos: Photo[];
  coverUrl?: string | null;
}

export interface GalleryItem {
  type: "album" | "photo";
  data: AlbumData | Photo;
}

const props = defineProps<{
  currentPath: number[];
  galleries: Record<string, GalleryItem[]>;
  isDarkMode: boolean;
  loading: boolean;
  hasMore: boolean;
}>();

const emit = defineEmits<{
  (event: "update:currentPath", value: number[]): void;
  (event: "loadMore"): void;
}>();

const showPreview = ref(false);
const currentPhotoIndex = ref(0);
const previewPhotos = ref<string[]>([]);
const itemsVisible = ref<boolean[]>([]);

const isPhoto = (item: GalleryItem): item is { type: "photo"; data: Photo } =>
  item.type === "photo";
const isAlbum = (item: GalleryItem): item is { type: "album"; data: AlbumData } =>
  item.type === "album";

const currentGallery = computed(() => {
  const key = props.currentPath.length ? props.currentPath.at(-1)!.toString() : "root";
  return props.galleries[key] || [];
});

function initializeVisibility(startIndex = 0) {
  const length = currentGallery.value.length;
  if (itemsVisible.value.length < length) {
    itemsVisible.value.push(...new Array(length - itemsVisible.value.length).fill(false));
  }
  requestAnimationFrame(() => {
    for (let index = startIndex; index < length; index++) {
      window.setTimeout(() => {
        itemsVisible.value[index] = true;
      }, Math.min((index - startIndex) * 55, 440));
    }
  });
}

function handleItemClick(item: GalleryItem) {
  if (isAlbum(item)) {
    emit("update:currentPath", [...props.currentPath, item.data.id]);
    return;
  }

  const scrollPosition = window.scrollY;
  document.body.style.position = "fixed";
  document.body.style.width = "100%";
  document.body.style.top = `-${scrollPosition}px`;
  document.body.style.overflow = "hidden";
  document.body.style.left = "0";

  const photos = currentGallery.value.filter(isPhoto).map((entry) => entry.data.url);
  previewPhotos.value = photos;
  currentPhotoIndex.value = photos.indexOf(item.data.url);
  showPreview.value = true;
}

function handleScroll() {
  const distanceToBottom =
    document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
  if (!props.loading && props.hasMore && distanceToBottom <= 160) {
    emit("loadMore");
  }
}

watch(
  () => [...props.currentPath],
  async () => {
    itemsVisible.value = [];
    await nextTick();
    initializeVisibility();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },
);

watch(
  () => currentGallery.value.length,
  (length, previousLength = 0) => {
    if (length < previousLength) itemsVisible.value = [];
    initializeVisibility(Math.min(previousLength, length));
  },
  { immediate: true },
);

onMounted(() => window.addEventListener("scroll", handleScroll, { passive: true }));
onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
  document.body.style.position = "";
  document.body.style.width = "";
  document.body.style.top = "";
  document.body.style.overflow = "";
  document.body.style.left = "";
});

const currentAlbum = computed(() => {
  const gallery = currentGallery.value;
  const firstPhoto = gallery.find(isPhoto);

  if (!props.currentPath.length) {
    return {
      title: "我的相册",
      description: "收藏旅途、生活与灵感中值得被记住的瞬间。",
      photosCount: gallery.filter(isPhoto).length,
      albumsCount: gallery.filter(isAlbum).length,
      coverImage: firstPhoto?.data.url,
    };
  }

  const currentId = props.currentPath.at(-1)!;
  const parentKey =
    props.currentPath.length > 1
      ? props.currentPath[props.currentPath.length - 2].toString()
      : "root";
  const parentGallery = props.galleries[parentKey] || [];
  const album = parentGallery.find(
    (item) => isAlbum(item) && item.data.id === currentId,
  ) as { type: "album"; data: AlbumData } | undefined;

  return {
    title: album?.data.name || "未命名相册",
    description: album?.data.description || "这一组影像还在等待更多故事。",
    photosCount: gallery.filter(isPhoto).length,
    albumsCount: gallery.filter(isAlbum).length,
    coverImage: firstPhoto?.data.url || album?.data.coverUrl || undefined,
  };
});

const breadcrumbs = computed(() =>
  props.currentPath.map((id, index) => {
    const parentKey = index === 0 ? "root" : props.currentPath[index - 1].toString();
    const parentGallery = props.galleries[parentKey] || [];
    const album = parentGallery.find((item) => isAlbum(item) && item.data.id === id);
    return { id, name: album?.data.name || "未命名相册" };
  }),
);

function handleBreadcrumbClick(index: number) {
  emit("update:currentPath", index === -1 ? [] : props.currentPath.slice(0, index + 1));
}
</script>

<template>
  <div class="photo-gallery">
    <AlbumBanner
      :title="currentAlbum.title"
      :description="currentAlbum.description"
      :photos-count="currentAlbum.photosCount"
      :albums-count="currentAlbum.albumsCount"
      :cover-image="currentAlbum.coverImage"
      :breadcrumbs="breadcrumbs"
      :is-dark-mode="isDarkMode"
      @breadcrumb-click="handleBreadcrumbClick"
    />

    <section class="gallery-surface">
      <div class="gallery-heading">
        <div>
          <div class="gallery-heading__eyebrow">Browse collection</div>
          <h2>影像与相册</h2>
        </div>
        <v-chip color="primary" variant="tonal" prepend-icon="mdi-shape-outline">
          {{ currentGallery.length }} 项
        </v-chip>
      </div>

      <div v-if="loading && currentGallery.length === 0" class="gallery-grid">
        <v-skeleton-loader
          v-for="index in 8"
          :key="index"
          class="gallery-skeleton"
          type="image, list-item-two-line"
        />
      </div>

      <div v-else-if="currentGallery.length" class="gallery-grid">
        <v-card
          v-for="(item, index) in currentGallery"
          :key="`${item.type}-${item.data.id}`"
          class="gallery-card"
          :class="{ 'gallery-card--visible': itemsVisible[index] }"
          elevation="0"
          tabindex="0"
          @click="handleItemClick(item)"
          @keydown.enter="handleItemClick(item)"
        >
          <div class="gallery-card__media">
            <v-img
              v-if="isPhoto(item) || (isAlbum(item) && item.data.coverUrl)"
              :src="isPhoto(item) ? item.data.url : item.data.coverUrl || ''"
              :alt="isPhoto(item) ? item.data.title : item.data.name"
              cover
              height="100%"
              class="gallery-card__image"
            >
              <template #placeholder>
                <div class="gallery-card__placeholder">
                  <v-progress-circular indeterminate color="primary" size="32" />
                </div>
              </template>
            </v-img>
            <div v-else class="gallery-card__folder">
              <v-icon icon="mdi-folder-multiple-image" size="64" />
            </div>
            <div class="gallery-card__scrim" />
            <v-chip
              class="gallery-card__type"
              color="white"
              variant="tonal"
              size="small"
              :prepend-icon="isAlbum(item) ? 'mdi-folder-outline' : 'mdi-image-outline'"
            >
              {{ isAlbum(item) ? "相册" : "照片" }}
            </v-chip>
          </div>
          <v-card-item class="gallery-card__body">
            <v-card-title>
              {{ isAlbum(item) ? item.data.name : item.data.title || "未命名照片" }}
            </v-card-title>
            <v-card-subtitle>
              {{ item.data.description || (isAlbum(item) ? "打开相册查看更多" : "点击查看大图") }}
            </v-card-subtitle>
          </v-card-item>
        </v-card>
      </div>

      <div v-else class="gallery-empty">
        <v-avatar color="primary" variant="tonal" size="72">
          <v-icon icon="mdi-image-off-outline" size="36" />
        </v-avatar>
        <h3>这里还没有影像</h3>
        <p>内容准备好后，会在这里与你见面。</p>
      </div>

      <div v-if="hasMore && currentGallery.length" class="gallery-load-more">
        <v-progress-circular v-if="loading" indeterminate color="primary" size="28" />
        <span v-else>继续向下浏览，加载更多影像</span>
      </div>
    </section>

    <PhotoPreview
      v-model:show="showPreview"
      v-model:current-index="currentPhotoIndex"
      :photos="previewPhotos"
    />
  </div>
</template>

<style>
.photo-gallery {
  display: grid;
  gap: 1.5rem;
}

.gallery-surface {
  padding: clamp(1rem, 2vw, 1.5rem);
  border: 1px solid var(--mao-border-color);
  border-radius: 28px;
  background: color-mix(in srgb, var(--mao-bg-elevated) 86%, transparent);
  box-shadow: var(--mao-shadow);
  backdrop-filter: blur(18px);
}

.gallery-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.gallery-heading__eyebrow {
  color: var(--mao-brand-primary);
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.gallery-heading h2 {
  margin: 0.15rem 0 0;
  color: var(--mao-text-primary);
  font-size: clamp(1.3rem, 2vw, 1.7rem);
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(230px, 100%), 1fr));
  gap: 1rem;
}

.gallery-card,
.gallery-skeleton {
  overflow: hidden;
  border: 1px solid var(--mao-border-color) !important;
  border-radius: 20px !important;
  background: var(--mao-bg-elevated) !important;
}

.gallery-card {
  cursor: pointer;
  opacity: 0;
  transform: translateY(16px);
  transition: opacity 0.35s ease, transform 0.35s ease, box-shadow 0.25s ease;
}

.gallery-card--visible {
  opacity: 1;
  transform: translateY(0);
}

.gallery-card:hover,
.gallery-card:focus-visible {
  transform: translateY(-5px);
  border-color: var(--mao-border-hover) !important;
  box-shadow: var(--card-hover-box-shadow) !important;
  outline: none;
}

.gallery-card__media {
  position: relative;
  height: clamp(190px, 18vw, 260px);
  overflow: hidden;
  background: var(--mao-bg-category);
}

.gallery-card__image {
  transition: transform 0.45s ease;
}

.gallery-card:hover .gallery-card__image {
  transform: scale(1.045);
}

.gallery-card__placeholder,
.gallery-card__folder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.gallery-card__folder {
  color: rgba(255, 255, 255, 0.88);
  background:
    radial-gradient(circle at 70% 20%, rgba(235, 208, 122, 0.42), transparent 34%),
    var(--mao-bg-category);
}

.gallery-card__scrim {
  position: absolute;
  inset: 45% 0 0;
  background: linear-gradient(transparent, rgba(6, 10, 5, 0.48));
  pointer-events: none;
}

.gallery-card__type {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  backdrop-filter: blur(10px);
}

.gallery-card__body {
  padding: 0.9rem 1rem 1rem;
}

.gallery-card__body .v-card-title {
  padding: 0;
  color: var(--mao-text-primary);
  font-size: 1rem;
  font-weight: 700;
}

.gallery-card__body .v-card-subtitle {
  margin-top: 0.3rem;
  padding: 0;
  color: var(--mao-text-muted);
  opacity: 1;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.gallery-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  text-align: center;
}

.gallery-empty h3 {
  margin: 1rem 0 0.35rem;
  color: var(--mao-text-primary);
}

.gallery-empty p,
.gallery-load-more {
  color: var(--mao-text-muted);
}

.gallery-empty p {
  margin: 0;
}

.gallery-load-more {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 76px;
  font-size: 0.88rem;
}

@media (max-width: 600px) {
  .photo-gallery {
    gap: 1rem;
  }

  .gallery-surface {
    padding: 0.85rem;
    border-radius: 22px;
  }

  .gallery-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.7rem;
  }

  .gallery-card__media {
    height: 150px;
  }

  .gallery-card__body {
    padding: 0.7rem 0.75rem 0.8rem;
  }
}
</style>

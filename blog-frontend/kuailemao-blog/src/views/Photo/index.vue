<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useDark } from "@vueuse/core";
import { useTheme } from "vuetify";
import { getPhotoList } from "@/apis/photo";
import type { PhotoAndAlbumVO } from "@/apis/photo";
import PhotoGallery from "./components/PhotoGallery.vue";
import type { GalleryItem } from "./components/PhotoGallery.vue";

interface Photo {
  id: number;
  url: string;
  title: string;
  description: string;
}

interface AlbumData {
  id: number;
  name: string;
  description: string;
  photos: Photo[];
  coverUrl?: string | null;
}

interface AlbumTreeNode {
  id: number;
  name: string;
  children: AlbumTreeNode[];
  level: number;
}

const currentPath = ref<number[]>([]);
const loading = ref(false);
const currentPage = ref(1);
const pageSize = 16;
const hasMore = ref(true);
const mobileMenuOpen = ref(false);
const galleries = ref<Record<string, GalleryItem[]>>({ root: [] });
const isDark = useDark();
const theme = useTheme();

watch(
  isDark,
  (dark) => {
    theme.global.name.value = dark ? "blogDark" : "blogLight";
  },
  { immediate: true },
);

const convertBackendData = (data: PhotoAndAlbumVO[]): GalleryItem[] =>
  data.map((item) =>
    item.type === 1
      ? {
          type: "album" as const,
          data: {
            id: item.id,
            name: item.name,
            description: item.description || "",
            photos: [],
            coverUrl: item.url,
          },
        }
      : {
          type: "photo" as const,
          data: {
            id: item.id,
            url: item.url || "",
            title: item.name,
            description: item.description || "",
          },
        },
  );

async function loadGalleryData(parentId?: number, page = 1, append = false) {
  try {
    loading.value = true;
    const response = await getPhotoList({
      pageNum: page,
      pageSize,
      parentId: parentId || null,
    });
    const galleryKey = parentId ? parentId.toString() : "root";
    const newItems = convertBackendData(response.data.page);

    galleries.value[galleryKey] = append
      ? [...(galleries.value[galleryKey] || []), ...newItems]
      : newItems;
    hasMore.value = page * pageSize < response.data.total;
    currentPage.value = page;
  } catch (error) {
    console.error("加载相册数据失败:", error);
  } finally {
    loading.value = false;
  }
}

async function loadMore() {
  if (loading.value || !hasMore.value) return;
  const currentId = currentPath.value.at(-1);
  await loadGalleryData(currentId, currentPage.value + 1, true);
}

watch(
  currentPath,
  async (newPath) => {
    currentPage.value = 1;
    hasMore.value = true;
    await loadGalleryData(newPath.at(-1), 1, false);
  },
  { immediate: true },
);

function findInAlbum(albumId: number, targetId: number): number[] | null {
  const items = galleries.value[albumId.toString()];
  if (!items) return null;

  for (const item of items) {
    if (item.type !== "album") continue;
    const album = item.data as AlbumData;
    if (album.id === targetId) return [albumId, targetId];
    const childPath = findInAlbum(album.id, targetId);
    if (childPath) return [albumId, ...childPath];
  }
  return null;
}

function findAlbumPath(targetId: number): number[] | null {
  for (const item of galleries.value.root) {
    if (item.type !== "album") continue;
    const album = item.data as AlbumData;
    if (album.id === targetId) return [targetId];
    const childPath = findInAlbum(album.id, targetId);
    if (childPath) return childPath;
  }
  return null;
}

function navigateToAlbum(id: number) {
  if (currentPath.value.at(-1) !== id) {
    currentPath.value = findAlbumPath(id) || [id];
  }
  mobileMenuOpen.value = false;
}

function navigateHome() {
  currentPath.value = [];
  mobileMenuOpen.value = false;
}

const albumTree = computed<AlbumTreeNode[]>(() => {
  const buildTree = (parentId: string | null = null, level = 0): AlbumTreeNode[] => {
    const result: AlbumTreeNode[] = [];
    for (const [key, items] of Object.entries(galleries.value)) {
      if ((parentId === null && key !== "root") || (parentId !== null && key !== parentId)) {
        continue;
      }
      for (const item of items) {
        if (item.type !== "album") continue;
        const album = item.data as AlbumData;
        result.push({
          id: album.id,
          name: album.name,
          children: buildTree(album.id.toString(), level + 1),
          level,
        });
      }
    }
    return result;
  };
  return buildTree();
});
</script>

<template>
  <div class="photo-page-app">
    <div class="photo-page">
      <div class="photo-mobile-bar">
        <div>
          <div class="photo-mobile-bar__eyebrow">Gallery</div>
          <strong>影像收藏</strong>
        </div>
        <v-btn
          icon="mdi-folder-outline"
          variant="tonal"
          color="primary"
          aria-label="打开相册列表"
          @click="mobileMenuOpen = true"
        />
      </div>

      <v-dialog
        v-model="mobileMenuOpen"
        width="300"
        transition="slide-x-transition"
        content-class="photo-mobile-dialog"
      >
        <v-card class="photo-mobile-sheet">
          <div class="photo-drawer-title">
            <span>浏览相册</span>
            <v-btn icon="mdi-close" variant="text" @click="mobileMenuOpen = false" />
          </div>
          <v-divider />
          <v-list nav density="comfortable" class="photo-album-list">
            <v-list-item
              prepend-icon="mdi-image-multiple-outline"
              title="全部影像"
              :active="currentPath.length === 0"
              color="primary"
              @click="navigateHome"
            />
            <template v-for="album in albumTree" :key="album.id">
              <v-list-item
                prepend-icon="mdi-folder-outline"
                :title="album.name"
                :active="currentPath.at(-1) === album.id"
                color="primary"
                @click="navigateToAlbum(album.id)"
              />
              <template v-for="child in album.children" :key="child.id">
                <v-list-item
                  class="photo-album-list__child"
                  prepend-icon="mdi-folder-outline"
                  :title="child.name"
                  :active="currentPath.at(-1) === child.id"
                  color="primary"
                  @click="navigateToAlbum(child.id)"
                />
                <v-list-item
                  v-for="grandChild in child.children"
                  :key="grandChild.id"
                  class="photo-album-list__grandchild"
                  prepend-icon="mdi-folder-outline"
                  :title="grandChild.name"
                  :active="currentPath.at(-1) === grandChild.id"
                  color="primary"
                  @click="navigateToAlbum(grandChild.id)"
                />
              </template>
            </template>
          </v-list>
        </v-card>
      </v-dialog>

      <aside class="photo-sidebar">
        <v-card class="photo-sidebar-card" elevation="0">
          <div class="photo-sidebar-card__heading">
            <v-avatar color="primary" variant="tonal" size="44">
              <v-icon icon="mdi-folder-multiple-image" />
            </v-avatar>
            <div>
              <div class="photo-sidebar-card__eyebrow">Collections</div>
              <h2>相册列表</h2>
            </div>
          </div>
          <v-divider class="my-4" />
          <v-list nav density="comfortable" class="photo-album-list bg-transparent">
            <v-list-item
              prepend-icon="mdi-image-multiple-outline"
              title="全部影像"
              :active="currentPath.length === 0"
              color="primary"
              rounded="lg"
              @click="navigateHome"
            />
            <template v-for="album in albumTree" :key="album.id">
              <v-list-item
                prepend-icon="mdi-folder-outline"
                :title="album.name"
                :active="currentPath.at(-1) === album.id"
                color="primary"
                rounded="lg"
                @click="navigateToAlbum(album.id)"
              />
              <template v-if="currentPath.includes(album.id)">
                <template v-for="child in album.children" :key="child.id">
                  <v-list-item
                    class="photo-album-list__child"
                    prepend-icon="mdi-folder-outline"
                    :title="child.name"
                    :active="currentPath.at(-1) === child.id"
                    color="primary"
                    rounded="lg"
                    @click="navigateToAlbum(child.id)"
                  />
                  <v-list-item
                    v-for="grandChild in child.children"
                    v-show="currentPath.includes(child.id)"
                    :key="grandChild.id"
                    class="photo-album-list__grandchild"
                    prepend-icon="mdi-folder-outline"
                    :title="grandChild.name"
                    :active="currentPath.at(-1) === grandChild.id"
                    color="primary"
                    rounded="lg"
                    @click="navigateToAlbum(grandChild.id)"
                  />
                </template>
              </template>
            </template>
          </v-list>
        </v-card>
      </aside>

      <main class="photo-content">
        <PhotoGallery
          v-model:current-path="currentPath"
          :galleries="galleries"
          :is-dark-mode="isDark"
          :loading="loading"
          :has-more="hasMore"
          @load-more="loadMore"
        />
      </main>
    </div>
  </div>
</template>

<style>
.photo-page-app {
  min-height: 100vh;
  background: transparent !important;
  color: var(--mao-text-regular);
}

.photo-page {
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr);
  gap: 1.5rem;
  width: min(1480px, calc(100% - 2rem));
  min-height: 100vh;
  margin: 0 auto;
  padding: 6.5rem 0 3rem;
}

.photo-sidebar {
  min-width: 0;
}

.photo-sidebar-card {
  position: sticky;
  top: 6.5rem;
  padding: 1.25rem 1rem;
  border: 1px solid var(--mao-border-color) !important;
  border-radius: 24px !important;
  background: color-mix(in srgb, var(--mao-bg-elevated) 88%, transparent) !important;
  box-shadow: var(--mao-shadow) !important;
  backdrop-filter: blur(18px);
}

.photo-sidebar-card__heading {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0 0.4rem;
}

.photo-sidebar-card__heading h2 {
  margin: 0.1rem 0 0;
  color: var(--mao-text-primary);
  font-size: 1.1rem;
}

.photo-sidebar-card__eyebrow,
.photo-mobile-bar__eyebrow {
  color: var(--mao-brand-primary);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.photo-album-list__child {
  padding-inline-start: 1.6rem !important;
}

.photo-album-list__grandchild {
  padding-inline-start: 2.7rem !important;
}

.photo-content {
  min-width: 0;
}

.photo-mobile-bar {
  display: none;
}

.photo-mobile-dialog {
  height: 100%;
  max-height: 100% !important;
  margin: 0 auto 0 0 !important;
}

.photo-mobile-sheet {
  height: 100vh;
  border-radius: 0 24px 24px 0 !important;
  background: var(--mao-bg-elevated) !important;
}

.photo-drawer-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1rem 0.75rem 1.25rem;
  color: var(--mao-text-primary);
  font-size: 1.05rem;
  font-weight: 700;
}

@media (max-width: 900px) {
  .photo-page {
    display: block;
    width: min(100% - 1.25rem, 760px);
    padding-top: 5.5rem;
  }

  .photo-sidebar {
    display: none;
  }

  .photo-mobile-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1rem;
    padding: 0.85rem 1rem;
    border: 1px solid var(--mao-border-color);
    border-radius: 18px;
    background: color-mix(in srgb, var(--mao-bg-elevated) 88%, transparent);
    box-shadow: var(--mao-shadow);
    backdrop-filter: blur(16px);
  }

}
</style>

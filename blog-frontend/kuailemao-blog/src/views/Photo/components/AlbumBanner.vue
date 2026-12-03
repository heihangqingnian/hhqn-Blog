<script setup lang="ts">
interface Props {
  title: string;
  description?: string;
  coverImage?: string;
  photosCount?: number;
  albumsCount?: number;
  breadcrumbs: Array<{ id: number; name: string }>;
  isDarkMode: boolean;
}

defineProps<Props>();
const emit = defineEmits<{
  (event: "breadcrumbClick", index: number): void;
}>();
</script>

<template>
  <v-card class="album-hero" elevation="0">
    <div
      class="album-hero__media"
      :class="{ 'album-hero__media--fallback': !coverImage }"
      :style="coverImage ? { backgroundImage: `url(${coverImage})` } : undefined"
    />
    <div class="album-hero__scrim" />

    <div class="album-hero__content">
      <nav class="album-breadcrumbs" aria-label="相册路径">
        <v-btn
          variant="text"
          color="white"
          size="small"
          prepend-icon="mdi-image-multiple-outline"
          @click="emit('breadcrumbClick', -1)"
        >
          全部影像
        </v-btn>
        <template v-for="(item, index) in breadcrumbs" :key="item.id">
          <v-icon icon="mdi-chevron-right" color="white" size="small" />
          <v-btn
            variant="text"
            color="white"
            size="small"
            @click="emit('breadcrumbClick', index)"
          >
            {{ item.name }}
          </v-btn>
        </template>
      </nav>

      <div class="album-hero__copy">
        <div class="album-hero__eyebrow">Visual archive</div>
        <h1>{{ title }}</h1>
        <p v-if="description">{{ description }}</p>
        <div class="album-hero__stats">
          <v-chip
            v-if="photosCount !== undefined"
            prepend-icon="mdi-image-outline"
            color="white"
            variant="tonal"
          >
            {{ photosCount }} 张照片
          </v-chip>
          <v-chip
            v-if="albumsCount !== undefined"
            prepend-icon="mdi-folder-outline"
            color="white"
            variant="tonal"
          >
            {{ albumsCount }} 个相册
          </v-chip>
        </div>
      </div>
    </div>
  </v-card>
</template>

<style>
.album-hero {
  position: relative;
  min-height: 330px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.14) !important;
  border-radius: 28px !important;
  background: var(--mao-bg-category) !important;
  box-shadow: var(--mao-shadow) !important;
  color: white;
}

.album-hero__media,
.album-hero__scrim {
  position: absolute;
  inset: 0;
}

.album-hero__media {
  background-position: center;
  background-size: cover;
  transform: scale(1.03);
  transition: transform 0.7s ease;
}

.album-hero:hover .album-hero__media {
  transform: scale(1.07);
}

.album-hero__media--fallback {
  background:
    radial-gradient(circle at 78% 20%, rgba(235, 208, 122, 0.38), transparent 34%),
    radial-gradient(circle at 18% 76%, rgba(255, 255, 255, 0.16), transparent 30%),
    var(--mao-bg-category);
}

.album-hero__scrim {
  background:
    linear-gradient(180deg, rgba(8, 12, 7, 0.18), rgba(8, 12, 7, 0.82)),
    linear-gradient(90deg, rgba(8, 12, 7, 0.56), transparent 72%);
}

.album-hero__content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 330px;
  padding: 1.25rem clamp(1.35rem, 4vw, 3.25rem) clamp(1.6rem, 4vw, 3rem);
}

.album-breadcrumbs {
  display: flex;
  align-items: center;
  max-width: 100%;
  overflow-x: auto;
  scrollbar-width: none;
}

.album-breadcrumbs::-webkit-scrollbar {
  display: none;
}

.album-hero__copy {
  max-width: 720px;
}

.album-hero__eyebrow {
  margin-bottom: 0.55rem;
  color: rgba(255, 255, 255, 0.72);
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.album-hero h1 {
  margin: 0;
  font-size: clamp(2.15rem, 5vw, 4.15rem);
  font-weight: 850;
  line-height: 1.05;
  letter-spacing: -0.045em;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
}

.album-hero p {
  max-width: 620px;
  margin: 0.85rem 0 0;
  color: rgba(255, 255, 255, 0.82);
  font-size: 1rem;
  line-height: 1.7;
}

.album-hero__stats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 1.25rem;
}

@media (max-width: 600px) {
  .album-hero,
  .album-hero__content {
    min-height: 290px;
  }

  .album-hero {
    border-radius: 22px !important;
  }

  .album-hero__content {
    padding: 0.85rem 1.15rem 1.4rem;
  }

  .album-hero p {
    font-size: 0.92rem;
  }
}
</style>

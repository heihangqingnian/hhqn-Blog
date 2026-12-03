<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";

const props = defineProps<{
  show: boolean;
  photos: string[];
  currentIndex: number;
}>();

const emit = defineEmits<{
  (event: "update:show", value: boolean): void;
  (event: "update:currentIndex", value: number): void;
}>();

const scale = ref(1);
const rotation = ref(0);
const flipX = ref(false);
const flipY = ref(false);
const translateX = ref(0);
const translateY = ref(0);
const isDragging = ref(false);
const startX = ref(0);
const startY = ref(0);
const dragStartX = ref(0);
const dragStartY = ref(0);
const startDistance = ref(0);
const startScale = ref(1);
const transitionDirection = ref<"prev" | "next" | "">("");
const currentPhoto = computed(() => props.photos[props.currentIndex]);

function resetTransform() {
  scale.value = 1;
  rotation.value = 0;
  flipX.value = false;
  flipY.value = false;
  translateX.value = 0;
  translateY.value = 0;
}

function restorePageScroll() {
  const scrollY = Number.parseInt(document.body.style.top || "0", 10) * -1;
  document.body.style.position = "";
  document.body.style.width = "";
  document.body.style.top = "";
  document.body.style.left = "";
  document.body.style.overflow = "";
  window.scrollTo(0, scrollY);
}

function closePreview() {
  resetTransform();
  restorePageScroll();
  emit("update:show", false);
}

function changePhoto(direction: "prev" | "next") {
  if (props.photos.length < 2) return;
  transitionDirection.value = direction;
  resetTransform();
  const offset = direction === "prev" ? -1 : 1;
  const nextIndex = (props.currentIndex + offset + props.photos.length) % props.photos.length;
  emit("update:currentIndex", nextIndex);
  window.setTimeout(() => (transitionDirection.value = ""), 280);
}

const prevPhoto = () => changePhoto("prev");
const nextPhoto = () => changePhoto("next");
const zoomIn = () => (scale.value = Math.min(scale.value * 1.2, 10));
const zoomOut = () => (scale.value = Math.max(scale.value / 1.2, 0.1));
const rotateLeft = () => (rotation.value -= 90);
const rotateRight = () => (rotation.value += 90);
const toggleFlipX = () => (flipX.value = !flipX.value);
const toggleFlipY = () => (flipY.value = !flipY.value);

function handleKeydown(event: KeyboardEvent) {
  if (!props.show) return;
  const actions: Record<string, () => void> = {
    Escape: closePreview,
    ArrowLeft: prevPhoto,
    ArrowRight: nextPhoto,
    "+": zoomIn,
    "=": zoomIn,
    "-": zoomOut,
    r: rotateRight,
    R: rotateLeft,
    "0": resetTransform,
  };
  actions[event.key]?.();
}

function handleMouseDown(event: MouseEvent) {
  isDragging.value = true;
  startX.value = event.clientX;
  startY.value = event.clientY;
  dragStartX.value = translateX.value;
  dragStartY.value = translateY.value;
}

function handleMouseMove(event: MouseEvent) {
  if (!isDragging.value) return;
  translateX.value = dragStartX.value + event.clientX - startX.value;
  translateY.value = dragStartY.value + event.clientY - startY.value;
}

function handleMouseUp() {
  isDragging.value = false;
}

function handleWheel(event: WheelEvent) {
  const delta = -event.deltaY * 0.002;
  scale.value = Math.min(Math.max(scale.value * (1 + delta), 0.1), 10);
}

function handleTouchStart(event: TouchEvent) {
  if (event.touches.length === 1) {
    isDragging.value = true;
    startX.value = event.touches[0].clientX;
    startY.value = event.touches[0].clientY;
    dragStartX.value = translateX.value;
    dragStartY.value = translateY.value;
  } else if (event.touches.length === 2) {
    startDistance.value = Math.hypot(
      event.touches[0].clientX - event.touches[1].clientX,
      event.touches[0].clientY - event.touches[1].clientY,
    );
    startScale.value = scale.value;
  }
}

function handleTouchMove(event: TouchEvent) {
  if (event.touches.length === 1 && isDragging.value) {
    translateX.value = dragStartX.value + event.touches[0].clientX - startX.value;
    translateY.value = dragStartY.value + event.touches[0].clientY - startY.value;
  } else if (event.touches.length === 2) {
    const distance = Math.hypot(
      event.touches[0].clientX - event.touches[1].clientX,
      event.touches[0].clientY - event.touches[1].clientY,
    );
    scale.value = Math.min(Math.max(startScale.value * (distance / startDistance.value), 0.1), 10);
  }
}

onMounted(() => {
  window.addEventListener("mousemove", handleMouseMove);
  window.addEventListener("mouseup", handleMouseUp);
  window.addEventListener("keydown", handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener("mousemove", handleMouseMove);
  window.removeEventListener("mouseup", handleMouseUp);
  window.removeEventListener("keydown", handleKeydown);
  if (props.show) restorePageScroll();
});
</script>

<template>
  <v-dialog
    :model-value="show"
    fullscreen
    :scrim="false"
    transition="dialog-bottom-transition"
    @update:model-value="!$event && closePreview()"
  >
    <v-card class="preview-stage" @click="closePreview">
      <header class="preview-header" @click.stop>
        <div class="preview-counter">
          <v-icon icon="mdi-image-outline" size="small" />
          <span>{{ currentIndex + 1 }} / {{ photos.length }}</span>
        </div>
        <v-btn
          icon="mdi-close"
          variant="tonal"
          color="white"
          aria-label="关闭预览"
          @click="closePreview"
        />
      </header>

      <div class="preview-canvas" @click.stop>
        <v-btn
          v-if="photos.length > 1"
          class="preview-nav preview-nav--left"
          icon="mdi-chevron-left"
          variant="tonal"
          color="white"
          aria-label="上一张"
          @click="prevPhoto"
        />
        <div
          class="preview-drag-layer"
          :style="{ transform: `translate(${translateX}px, ${translateY}px)` }"
        >
          <img
            v-if="currentPhoto"
            :key="currentIndex"
            :src="currentPhoto"
            class="preview-image"
            :class="transitionDirection ? `preview-image--${transitionDirection}` : ''"
            :style="{
              transform: `scale(${scale}) rotate(${rotation}deg) scaleX(${flipX ? -1 : 1}) scaleY(${flipY ? -1 : 1})`,
            }"
            alt="预览图片"
            draggable="false"
            @mousedown="handleMouseDown"
            @wheel.prevent="handleWheel"
            @touchstart.prevent="handleTouchStart"
            @touchmove.prevent="handleTouchMove"
            @touchend.prevent="handleMouseUp"
            @dragstart.prevent
          />
        </div>
        <v-btn
          v-if="photos.length > 1"
          class="preview-nav preview-nav--right"
          icon="mdi-chevron-right"
          variant="tonal"
          color="white"
          aria-label="下一张"
          @click="nextPhoto"
        />
      </div>

      <footer class="preview-toolbar" @click.stop>
        <v-btn-group variant="tonal" color="white" divided>
          <v-btn icon="mdi-magnify-plus-outline" title="放大" @click="zoomIn" />
          <v-btn icon="mdi-magnify-minus-outline" title="缩小" @click="zoomOut" />
          <v-btn icon="mdi-rotate-left" title="向左旋转" @click="rotateLeft" />
          <v-btn icon="mdi-rotate-right" title="向右旋转" @click="rotateRight" />
          <v-btn icon="mdi-flip-horizontal" title="水平翻转" @click="toggleFlipX" />
          <v-btn icon="mdi-flip-vertical" title="垂直翻转" @click="toggleFlipY" />
          <v-btn icon="mdi-restore" title="重置" @click="resetTransform" />
        </v-btn-group>
        <span class="preview-scale">{{ Math.round(scale * 100) }}%</span>
      </footer>
    </v-card>
  </v-dialog>
</template>

<style>
.preview-stage {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at 50% 44%, rgba(76, 92, 62, 0.2), transparent 46%),
    #090b08 !important;
  color: white;
  touch-action: none;
}

.preview-header {
  position: fixed;
  z-index: 3;
  top: 1.25rem;
  right: 1.25rem;
  left: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
}

.preview-header > * {
  pointer-events: auto;
}

.preview-counter,
.preview-toolbar {
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(20, 24, 17, 0.66);
  box-shadow: 0 12px 38px rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(18px);
}

.preview-counter {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 0.8rem;
  border-radius: 999px;
  color: rgba(255, 255, 255, 0.82);
  font-size: 0.82rem;
}

.preview-canvas {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.preview-drag-layer {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  will-change: transform;
}

.preview-image {
  max-width: 90vw;
  max-height: 82vh;
  object-fit: contain;
  cursor: grab;
  user-select: none;
  filter: drop-shadow(0 22px 55px rgba(0, 0, 0, 0.5));
  transition: transform 0.25s ease;
  will-change: transform;
}

.preview-image:active {
  cursor: grabbing;
}

.preview-image--prev {
  animation: preview-from-left 0.28s ease;
}

.preview-image--next {
  animation: preview-from-right 0.28s ease;
}

.preview-nav {
  position: fixed;
  z-index: 2;
  top: 50%;
  transform: translateY(-50%);
}

.preview-nav--left {
  left: 1.25rem;
}

.preview-nav--right {
  right: 1.25rem;
}

.preview-toolbar {
  position: fixed;
  z-index: 3;
  bottom: 1.25rem;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  max-width: calc(100vw - 2rem);
  padding: 0.5rem;
  border-radius: 18px;
  transform: translateX(-50%);
}

.preview-scale {
  min-width: 48px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 0.78rem;
  text-align: center;
}

@keyframes preview-from-left {
  from { opacity: 0; translate: -3rem 0; }
}

@keyframes preview-from-right {
  from { opacity: 0; translate: 3rem 0; }
}

@media (max-width: 700px) {
  .preview-header {
    top: 0.75rem;
    right: 0.75rem;
    left: 0.75rem;
  }

  .preview-image {
    max-width: 96vw;
    max-height: 72vh;
  }

  .preview-nav {
    top: auto;
    bottom: 6.2rem;
    transform: none;
  }

  .preview-toolbar {
    bottom: 0.75rem;
    width: calc(100% - 1.5rem);
    overflow-x: auto;
  }

  .preview-toolbar .v-btn {
    width: 40px;
    min-width: 40px;
  }

  .preview-scale {
    display: none;
  }
}
</style>

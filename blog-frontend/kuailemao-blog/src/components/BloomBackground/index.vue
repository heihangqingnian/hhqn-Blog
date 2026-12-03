<script setup lang="ts">
import { gsap } from 'gsap'

const stageRef = ref<HTMLElement | null>(null)
const ambientLayerRef = ref<HTMLElement | null>(null)
const lensGlowRef = ref<HTMLElement | null>(null)

let bloomTimeline: gsap.core.Timeline | undefined
let renderFrame: (() => void) | undefined

const state = { bloom: 0 }
const pointer = {
  x: 0,
  y: 0,
  targetX: 0,
  targetY: 0
}

function handlePointerMove(event: PointerEvent) {
  const w = window.innerWidth || 1
  const h = window.innerHeight || 1
  pointer.targetX = (event.clientX / w) * 2 - 1
  pointer.targetY = (event.clientY / h) * 2 - 1
}

function handlePointerLeave() {
  pointer.targetX = 0
  pointer.targetY = 0
}

onMounted(() => {
  const ambientLayer = ambientLayerRef.value
  const lensGlow = lensGlowRef.value
  if (!ambientLayer || !lensGlow) return

  window.addEventListener('pointermove', handlePointerMove, { passive: true })
  document.addEventListener('mouseleave', handlePointerLeave)

  bloomTimeline = gsap.timeline({ repeat: -1, yoyo: true })
  bloomTimeline.to(state, {
    bloom: 1,
    duration: 6,
    ease: 'sine.inOut'
  })

  renderFrame = () => {
    pointer.x += (pointer.targetX - pointer.x) * 0.065
    pointer.y += (pointer.targetY - pointer.y) * 0.065

    const bloom = state.bloom
    ambientLayer.style.transform = `translate3d(${(-pointer.x * 14).toFixed(2)}px, ${(-pointer.y * 14).toFixed(2)}px, 0)`
    lensGlow.style.opacity = (0.24 + bloom * 0.68).toFixed(3)
    lensGlow.style.transform = `translate(-50%, -50%) scale(${(0.72 + bloom * 0.46).toFixed(3)})`
  }
  gsap.ticker.add(renderFrame)
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', handlePointerMove)
  document.removeEventListener('mouseleave', handlePointerLeave)

  if (renderFrame) gsap.ticker.remove(renderFrame)
  bloomTimeline?.kill()
})
</script>

<template>
  <div ref="stageRef" class="bloom-ambient-stage" aria-hidden="true">
    <div ref="ambientLayerRef" class="ambient-layer">
      <div class="bokeh bokeh-emerald-tl"></div>
      <div class="bokeh bokeh-sage-tr"></div>
      <div class="bokeh bokeh-ochre-br"></div>
      <div class="bokeh bokeh-plum-bl"></div>
      <div class="bokeh bokeh-umbra-center"></div>
      <div class="sun-caustic"></div>
      <div ref="lensGlowRef" class="lens-glow"></div>
    </div>
    <div class="vignette-overlay"></div>
    <div class="film-grain"></div>
  </div>
</template>

<style scoped>
.bloom-ambient-stage {
  position: fixed;
  inset: 0;
  z-index: 0;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  pointer-events: none;
  background-color: #f4f6ee;
  background: radial-gradient(ellipse 78% 68% at 48% 44%, #fdfcf6 0%, #f1f5e7 56%, #e2ead4 100%);
  transition: background 0.45s ease;
}

html.dark .bloom-ambient-stage {
  background-color: #11130e;
  background: radial-gradient(ellipse 75% 65% at 48% 46%, #282c1e 0%, #171912 58%, #0d0e0a 100%);
}

.ambient-layer {
  position: absolute;
  inset: -7%;
  pointer-events: none;
  z-index: 1;
  will-change: transform;
}

.bokeh {
  position: absolute;
  border-radius: 50%;
  filter: blur(clamp(60px, 7.5vw, 120px));
  will-change: transform, opacity;
}

/* 白天模式柔和明亮日光散景 */
.bokeh-emerald-tl {
  width: 54vw;
  height: 54vw;
  top: -10%;
  left: -8%;
  background: radial-gradient(circle, rgba(142, 188, 98, 0.38) 0%, rgba(115, 162, 74, 0.16) 52%, transparent 76%);
}

.bokeh-sage-tr {
  width: 48vw;
  height: 48vw;
  top: 2%;
  right: -8%;
  background: radial-gradient(circle, rgba(164, 202, 166, 0.36) 0%, rgba(130, 172, 134, 0.14) 56%, transparent 78%);
}

.bokeh-ochre-br {
  width: 58vw;
  height: 54vw;
  bottom: -14%;
  right: -6%;
  background: radial-gradient(circle, rgba(240, 204, 118, 0.38) 0%, rgba(218, 178, 86, 0.14) 54%, transparent 78%);
}

.bokeh-plum-bl {
  width: 44vw;
  height: 40vw;
  bottom: -10%;
  left: -4%;
  background: radial-gradient(circle, rgba(244, 198, 214, 0.34) 0%, rgba(226, 174, 194, 0.12) 58%, transparent 78%);
}

.bokeh-umbra-center {
  width: 44vw;
  height: 44vw;
  top: 26%;
  left: 28%;
  background: radial-gradient(circle, rgba(255, 253, 244, 0.6) 0%, transparent 72%);
}

.sun-caustic {
  position: absolute;
  width: 68vw;
  height: 36vw;
  top: 16%;
  left: 8%;
  transform: rotate(-24deg);
  background: radial-gradient(ellipse at center, rgba(255, 240, 168, 0.34) 0%, rgba(210, 224, 150, 0.16) 48%, transparent 74%);
  filter: blur(clamp(36px, 4.5vw, 70px));
}

.lens-glow {
  position: absolute;
  width: clamp(280px, 36vw, 560px);
  height: clamp(280px, 36vw, 560px);
  top: 42%;
  left: 26%;
  transform: translate(-50%, -50%) scale(0.75);
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 248, 200, 0.72) 0%, rgba(238, 210, 92, 0.34) 30%, rgba(168, 152, 54, 0.1) 58%, transparent 76%);
  filter: blur(clamp(28px, 3.6vw, 54px));
  opacity: 0.24;
  will-change: transform, opacity;
}

/* 暗黑模式散景 */
html.dark .bokeh-emerald-tl {
  background: radial-gradient(circle, rgba(104, 154, 54, 0.72) 0%, rgba(64, 98, 34, 0.30) 52%, transparent 76%);
}

html.dark .bokeh-sage-tr {
  background: radial-gradient(circle, rgba(86, 122, 68, 0.56) 0%, rgba(48, 68, 38, 0.22) 56%, transparent 78%);
}

html.dark .bokeh-ochre-br {
  background: radial-gradient(circle, rgba(182, 138, 52, 0.52) 0%, rgba(122, 88, 30, 0.22) 54%, transparent 78%);
}

html.dark .bokeh-plum-bl {
  background: radial-gradient(circle, rgba(92, 74, 58, 0.42) 0%, rgba(46, 38, 30, 0.16) 58%, transparent 78%);
}

html.dark .bokeh-umbra-center {
  background: radial-gradient(circle, rgba(16, 18, 13, 0.78) 0%, transparent 72%);
}

html.dark .sun-caustic {
  background: radial-gradient(ellipse at center, rgba(246, 224, 134, 0.16) 0%, rgba(176, 188, 92, 0.07) 48%, transparent 74%);
  mix-blend-mode: screen;
}

html.dark .lens-glow {
  background: radial-gradient(circle, rgba(255, 249, 192, 0.85) 0%, rgba(238, 210, 92, 0.46) 30%, rgba(168, 152, 54, 0.16) 58%, transparent 76%);
  mix-blend-mode: screen;
}

.vignette-overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background: radial-gradient(circle at 50% 48%, transparent 60%, rgba(205, 216, 190, 0.28) 100%);
}

html.dark .vignette-overlay {
  background: radial-gradient(circle at 50% 48%, transparent 56%, rgba(8, 10, 6, 0.42) 100%);
}

.film-grain {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  opacity: 0.045;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
}

html.dark .film-grain {
  opacity: 0.075;
}
</style>

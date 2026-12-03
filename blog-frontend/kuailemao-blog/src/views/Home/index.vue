<script setup lang="ts">
import { gsap } from 'gsap'
import PrecisionHudLayer from './bloom/PrecisionHudLayer.js'
import AsciiBloomingFlower from './bloom/AsciiBloomingFlower.js'

const stageRef = ref<HTMLElement | null>(null)
const ambientLayerRef = ref<HTMLElement | null>(null)
const typographyLayerRef = ref<HTMLElement | null>(null)
const lensGlowRef = ref<HTMLElement | null>(null)
const starSparkleRef = ref<HTMLElement | null>(null)
const hudCanvasRef = ref<HTMLCanvasElement | null>(null)
const flowerCanvasRef = ref<HTMLCanvasElement | null>(null)

let hudLayer: any
let flowerLayer: any
let bloomTimeline: gsap.core.Timeline | undefined
let sparkleTween: gsap.core.Tween | undefined
let renderFrame: ((time: number) => void) | undefined

const state = { bloom: 0 }
const pointer = {
  x: 0,
  y: 0,
  targetX: 0,
  targetY: 0,
  screenX: 0,
  screenY: 0,
  active: false
}

function handleResize() {
  const stage = stageRef.value
  if (!stage || !hudLayer || !flowerLayer) return

  const { width, height } = stage.getBoundingClientRect()
  hudLayer.resize(width, height)
  flowerLayer.resize(width, height)
}

function handlePointerMove(event: PointerEvent) {
  const stage = stageRef.value
  if (!stage) return

  const bounds = stage.getBoundingClientRect()
  const x = event.clientX - bounds.left
  const y = event.clientY - bounds.top

  pointer.active = true
  pointer.screenX = x
  pointer.screenY = y
  pointer.targetX = (x / bounds.width) * 2 - 1
  pointer.targetY = (y / bounds.height) * 2 - 1
}

function handlePointerLeave() {
  pointer.active = false
  pointer.targetX = 0
  pointer.targetY = 0
}

function handlePointerDown(event: PointerEvent) {
  const stage = stageRef.value
  if (!stage || !flowerLayer) return

  const bounds = stage.getBoundingClientRect()
  flowerLayer.addRipple(
    (event.clientX - bounds.left) / bounds.width,
    (event.clientY - bounds.top) / bounds.height
  )
}

function disposeFlowerLayer() {
  if (!flowerLayer) return

  flowerLayer.scene?.traverse((object: any) => {
    object.geometry?.dispose?.()
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    materials.filter(Boolean).forEach((material: any) => material.dispose?.())
  })
  flowerLayer.renderTarget?.dispose?.()
  flowerLayer.renderer?.dispose?.()
  flowerLayer.renderer?.forceContextLoss?.()
  flowerLayer = undefined
}

onMounted(() => {
  const stage = stageRef.value
  const hudCanvas = hudCanvasRef.value
  const flowerCanvas = flowerCanvasRef.value
  const ambientLayer = ambientLayerRef.value
  const typographyLayer = typographyLayerRef.value
  const lensGlow = lensGlowRef.value
  const starSparkle = starSparkleRef.value

  if (!stage || !hudCanvas || !flowerCanvas || !ambientLayer || !typographyLayer || !lensGlow || !starSparkle) return

  hudLayer = new PrecisionHudLayer(hudCanvas)
  flowerLayer = new AsciiBloomingFlower(flowerCanvas)
  handleResize()

  stage.addEventListener('pointermove', handlePointerMove)
  stage.addEventListener('pointerleave', handlePointerLeave)
  stage.addEventListener('pointerdown', handlePointerDown)
  window.addEventListener('resize', handleResize)

  bloomTimeline = gsap.timeline({ repeat: -1, yoyo: true })
  bloomTimeline.to(state, {
    bloom: 1,
    duration: 6,
    ease: 'sine.inOut'
  })

  sparkleTween = gsap.to(starSparkle, {
    rotation: 90,
    scale: 1.28,
    opacity: 1,
    duration: 6,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut'
  })

  renderFrame = (time: number) => {
    pointer.x += (pointer.targetX - pointer.x) * 0.065
    pointer.y += (pointer.targetY - pointer.y) * 0.065

    const bloom = state.bloom
    ambientLayer.style.transform = `translate3d(${(-pointer.x * 14).toFixed(2)}px, ${(-pointer.y * 14).toFixed(2)}px, 0)`
    lensGlow.style.opacity = (0.24 + bloom * 0.68).toFixed(3)
    lensGlow.style.transform = `translate(-50%, -50%) scale(${(0.72 + bloom * 0.46).toFixed(3)})`
    typographyLayer.style.transform = `translate3d(${(pointer.x * 7).toFixed(2)}px, ${(pointer.y * 7).toFixed(2)}px, 0)`

    hudLayer.render(time, bloom, pointer)
    flowerLayer.render(time, bloom, pointer)
  }
  gsap.ticker.add(renderFrame)
})

onBeforeUnmount(() => {
  const stage = stageRef.value
  stage?.removeEventListener('pointermove', handlePointerMove)
  stage?.removeEventListener('pointerleave', handlePointerLeave)
  stage?.removeEventListener('pointerdown', handlePointerDown)
  window.removeEventListener('resize', handleResize)

  if (renderFrame) gsap.ticker.remove(renderFrame)
  bloomTimeline?.kill()
  sparkleTween?.kill()
  disposeFlowerLayer()
  hudLayer = undefined
})
</script>

<template>
  <main ref="stageRef" class="hero-stage">
    <div ref="ambientLayerRef" class="ambient-layer">
      <div class="bokeh bokeh-emerald-tl"></div>
      <div class="bokeh bokeh-sage-tr"></div>
      <div class="bokeh bokeh-ochre-br"></div>
      <div class="bokeh bokeh-plum-bl"></div>
      <div class="bokeh bokeh-umbra-center"></div>
      <div class="sun-caustic"></div>
      <div ref="lensGlowRef" class="lens-glow"></div>
    </div>

    <canvas id="hudCanvas" ref="hudCanvasRef" class="layer-canvas"></canvas>

    <div ref="typographyLayerRef" class="typography-layer">
      <header class="editorial-rail top-rail" aria-label="You don't have to be ready">
        <div class="rail-words">
          <span>You</span>
          <span>don’t</span>
          <span>have</span>
          <span>to</span>
          <span>be</span>
          <span class="word-emphasis">ready</span>
        </div>
        <div class="rail-hairline" aria-hidden="true"></div>
      </header>

      <h1 class="word-bloom" aria-label="Bloom">
        <span class="glass-text" data-text="Bloom">Bloom</span>
      </h1>

      <div class="word-everything" aria-label="Everything">
        <span class="glass-text" data-text="Everything">
          Everyth<span class="char-i">i<span ref="starSparkleRef" class="star-sparkle" aria-hidden="true">✦</span></span>ng
        </span>
      </div>

      <footer class="editorial-rail bottom-rail" aria-label="You only have to begin">
        <div class="rail-hairline" aria-hidden="true"></div>
        <div class="rail-words">
          <span>You</span>
          <span>only</span>
          <span>have</span>
          <span>to</span>
          <span class="word-emphasis">begin</span>
        </div>
      </footer>
    </div>

    <canvas id="flowerCanvas" ref="flowerCanvasRef" class="layer-canvas"></canvas>
    <div class="vignette-overlay" aria-hidden="true"></div>
    <div class="film-grain" aria-hidden="true"></div>
  </main>
</template>

<style scoped src="./bloom/style.css"></style>

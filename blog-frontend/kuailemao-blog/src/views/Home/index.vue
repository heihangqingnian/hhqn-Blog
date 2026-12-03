<script setup lang="ts">
import { gsap } from 'gsap'
import { useDark } from '@vueuse/core'
import PrecisionHudLayer from './bloom/PrecisionHudLayer.js'
import AsciiBloomingFlower from './bloom/AsciiBloomingFlower.js'
import Main from '@/views/Home/Main/index.vue'
import MouseTrail from '@/components/MouseTrail/index.vue'

const isDark = useDark({
  selector: 'html',
  attribute: 'class',
  valueLight: 'light',
  valueDark: 'dark'
})

const stageRef = ref<HTMLElement | null>(null)
const typographyLayerRef = ref<HTMLElement | null>(null)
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
  const typographyLayer = typographyLayerRef.value
  const starSparkle = starSparkleRef.value

  if (!stage || !hudCanvas || !flowerCanvas || !typographyLayer || !starSparkle) return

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
    typographyLayer.style.transform = `translate3d(${(pointer.x * 7).toFixed(2)}px, ${(pointer.y * 7).toFixed(2)}px, 0)`

    const dark = isDark.value
    hudLayer.render(time, bloom, pointer, dark)
    flowerLayer.render(time, bloom, pointer, dark)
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
  <div class="home_container">
    <MouseTrail />
    <main ref="stageRef" class="hero-stage">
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
    </main>
    <div class="bg">
      <Main />
    </div>
  </div>
</template>

<style scoped src="./bloom/style.css"></style>

<style lang="scss" scoped>
.bg {
  // 保持背景通透，并预留顶部间距避免与首屏花瓣和文字重叠
  position: relative;
  z-index: 2;
  padding-top: 64px;
  background: transparent;
  transition: all 1s ease !important;
}

.home_container {
  // 浏览器宽度 - 滚动条宽度，设置为100vw首页底部会出现滚动条
  width: 100%;
  // 屏幕小910
  @media screen and (max-width: 910px) {
    width: 100vw;
  }
}
</style>

<template>
  <!-- 元初宇宙（原站 pages-home-earth：three.js 加载 world_earth_planet.glb + studio.hdr，自动旋转） -->
  <div class="earth">
    <!-- 导航：默认白底黑字（原站 Navbar title 元初宇宙） -->
    <div class="earth-nav flex align-center">
      <div class="earth-nav-back flex align-center justify-center" @click="router.back()">
        <svg viewBox="0 0 12 20" width="7" height="12"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="earth-nav_title flex-sub text-center">元初宇宙</div>
      <div class="earth-nav_rt"></div>
    </div>

    <!-- 3D 画布容器（透明背景，页面紫渐变透出） -->
    <div class="earth-stage">
      <div ref="container" class="w-h-full"></div>

      <!-- 加载中：三点 loading（原站 z-loading 80rpx） -->
      <div v-if="!loaded" class="earth-loading flex align-center justify-center">
        <div class="dots">
          <span class="dot"></span>
          <span class="dot"></span>
          <span class="dot"></span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const router = useRouter()
const container = ref(null)
const loaded = ref(false)

let renderer = null
let scene = null
let camera = null
let controls = null
let clock = null
let group = null
let rafId = 0

/* 原站参数：renderer alpha/toneMapping 4(ACES)/exposure 1/sRGB；
   camera 45° z=10；controls enablePan=false + damping + autoRotate 2；
   model scale 0.6 居中；env studio.hdr 仅作照明（backgroundVisible false） */
async function init() {
  try {
    const { width, height } = container.value.getBoundingClientRect()
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setSize(width, height)
    renderer.setPixelRatio(window.devicePixelRatio)
    container.value.appendChild(renderer.domElement)

    scene = new THREE.Scene()
    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
    camera.position.z = 10

    group = new THREE.Group()
    group.name = 'main-group'
    scene.add(group)

    clock = new THREE.Clock()
    controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    controls.enableDamping = true
    controls.autoRotate = true
    controls.autoRotateSpeed = 2

    animate()

    // 并行加载模型与环境贴图（本地 static，无原站依赖）
    const glbUrl = '/static/images/earth/world_earth_planet.glb'
    const hdrUrl = '/static/images/earth/studio.hdr'
    new GLTFLoader().load(
      glbUrl,
      (gltf) => {
        const model = gltf.scene
        // 居中 + 缩放（原站 centerAndScale(0.6)）
        const box = new THREE.Box3().setFromObject(model)
        const size = box.getSize(new THREE.Vector3())
        const maxDim = Math.max(size.x, size.y, size.z) || 1
        const scale = (8.28 * 0.6) / maxDim
        model.scale.setScalar(scale)
        const center = box.getCenter(new THREE.Vector3()).multiplyScalar(scale)
        model.position.sub(center)
        group.add(model)
        loaded.value = true // 模型就绪后隐藏 loading
      },
      undefined,
      () => (loaded.value = true)
    )
    new RGBELoader().load(hdrUrl, (texture) => {
      texture.mapping = THREE.EquirectangularReflectionMapping
      scene.environment = texture // 仅照明，不设背景
    })
  } catch (e) {
    // WebGL 不可用（如极旧设备）：保持 loading 态，与原站行为一致
    console.warn('[earth] WebGL 不可用：', e && e.message)
  }
}

function animate() {
  rafId = requestAnimationFrame(animate)
  const delta = clock ? clock.getDelta() : 0
  if (controls) controls.update(delta)
  if (renderer && scene && camera) renderer.render(scene, camera)
}

function dispose() {
  cancelAnimationFrame(rafId)
  if (controls) controls.dispose()
  if (renderer) {
    renderer.dispose()
    if (renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement)
    }
  }
  renderer = null
  scene = null
  camera = null
  controls = null
}

onMounted(init)
onBeforeUnmount(dispose)
</script>

<script>
export default { name: 'HomeEarth' }
</script>

<style scoped>
/* 原站 .earth 背景：顶部大字图 + 紫色渐变（rgba(106,33,174,.2) → #f3f3f3） */
.earth {
  position: fixed;
  inset: 0;
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background:
    url('/static/images/earth/label_en.png') no-repeat center 3.75rem / 100% 6.25rem,
    linear-gradient(to bottom, rgb(106 33 174 / 20%), #f3f3f3);
}

/* 导航 */
.earth-nav { height: 2.75rem; padding: 0 0.75rem; flex-shrink: 0; }
.earth-nav-back { width: 1.59375rem; height: 1.59375rem; cursor: pointer; flex-shrink: 0; }
.earth-nav_title { font-size: 1.0625rem; font-weight: 500; color: #1e1e1e; }
.earth-nav_rt { width: 1.59375rem; }

/* 3D 容器 */
.earth-stage { flex: 1; position: relative; }
.w-h-full { width: 100%; height: 100%; }

/* 加载 dots（原站 z-loading：三颗紫点跳动） */
.earth-loading { position: absolute; inset: 0; }
.dots { display: flex; gap: 0.375rem; }
.dot {
  width: 0.5625rem;
  height: 0.5625rem;
  border-radius: 50%;
  background: #6a21ae;
  animation: dotBounce 0.9s ease-in-out infinite;
}
.dot:nth-child(2) { animation-delay: 0.15s; }
.dot:nth-child(3) { animation-delay: 0.3s; }
@keyframes dotBounce { 0%, 100% { transform: translateY(0); opacity: 1; } 50% { transform: translateY(-0.5rem); opacity: 0.55; } }

.flex { display: flex; }
.align-center { align-items: center; }
.justify-center { justify-content: center; }
.text-center { text-align: center; }
.flex-sub { flex: 1; }
</style>

<template>
  <!-- 虚拟地块（原站 pages-home-land data-v-8afe1b14：蜂巢交错地块 + 相邻选择 + 矩形占用） -->
  <div class="land">
    <!-- 导航：绿色 #27C15F + 白字标题（原站 Navbar background #27C15F color #fff） -->
    <div class="land-nav flex align-center">
      <div class="land-nav-back flex align-center justify-center" @click="router.back()">
        <svg viewBox="0 0 12 20" width="7" height="12"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="flex-sub text-center land-nav_title">虚拟地块</div>
      <div class="land-nav_rt"></div>
    </div>

    <!-- 横向滚动地块画布（原站 2000rpx 宽内容 + z-paging 虚拟列表） -->
    <div class="land-scroll">
      <div class="land-canvas">
        <div class="land-list">
          <div
            v-for="(cell, idx) in cells"
            :key="cell.id"
            class="land-item"
            :style="{ left: cellLeft(cell), top: cellTop(cell), zIndex: idx }"
            @click="onCellClick(cell)"
          >
            <!-- 已占用地块：头像气泡（原站 tooltip：白底 1.5rem 宽圆角 + 下箭头） -->
            <div v-if="cellAvatar(cell)" class="tooltip absolute animate__animated animate__infinite">
              <img class="tooltip_pic" :src="cellAvatar(cell)" alt="avatar" />
            </div>
            <img
              class="land-item_pic animate__animated animate__infinite"
              :class="{ 'animate__pulse active': isSelected(cell) }"
              src="/static/images/land/land.png"
              alt="地块"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 底部：选择地块（原站 .foot bg-black + 按钮 bg #394750 30rpx flex-twice） -->
    <div class="foot">
      <div class="foot-btn" @click="onConfirm">选择地块</div>
    </div>

    <div v-if="toast.show" class="toast-mask">{{ toast.text }}</div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { homeApi } from '@/api/home'

const router = useRouter()

const cells = ref([])          // 全部格子 { rowNum, colNum, landId, id }
const occupiedMap = reactive({})   // landId → occupiedList
const selectedMap = reactive({})   // landId → 已选格子数组

/* 蜂窝交错定位（原站 S(a) 公式，rpx→rem = /32）
   原站：x = (colNum 奇数 ? 67 : 0)rpx - 132rpx × floor((colNum-1)/2)，y = 偶数列 +56rpx
   行距由虚拟列表 wrap 行高提供，此处显式为每行 55rpx×2 并叠加列交错 */
function cellLeft(cell) {
  const t = Math.floor((cell.colNum - 1) / 2)
  const x = (cell.colNum % 2 === 1 ? 67 : 0) - 132 * t
  return (x + 1188) / 32 + 'rem' // 整体右移使最左列落在 0
}
function cellTop(cell) {
  const y = (cell.rowNum - 1) * 110 + (cell.colNum % 2 === 0 ? 56 : 0)
  return y / 32 + 'rem'
}

/* 加载：地块列表 → 展开格子 → 每块拉已占详情（原站 A/L） */
async function load() {
  const plots = await homeApi.plotList({ pageNo: 1, pageSize: 1 })
  const list = (plots.list || []).reduce((acc, plot) => {
    loadOccupied(plot.id)
    const total = plot.colNum * plot.rowNum
    for (let e = 0; e < total; e++) {
      acc.push({
        rowNum: Math.ceil((e + 1) / 20),
        colNum: (e + 1) % 20 || 20,
        landId: plot.id,
        id: e,
      })
    }
    return acc
  }, [])
  cells.value = list
}

async function loadOccupied(landId) {
  const detail = await homeApi.plotDetail({ id: landId })
  occupiedMap[landId] = detail.occupiedList || []
}

/* 已占用判定（原站 q(a)）：格子落在任一区段内且有头像 */
function cellAvatar(cell) {
  const occ = occupiedMap[cell.landId]
  if (!occ || !Array.isArray(occ)) return false
  const hit = occ.findIndex(
    (o) => cell.colNum >= o.startCol && cell.colNum <= o.endCol && cell.rowNum >= o.startRow && cell.rowNum <= o.endRow
  )
  return hit > -1 && occ[hit].avatar
}

function isSelected(cell) {
  return (selectedMap[cell.landId] || []).findIndex((s) => s.id === cell.id) > -1
}

/* 点选（原站逻辑）：同块相邻（上下/左右）才可加选，否则 toast 只能选择相邻的地块；再点取消 */
function onCellClick(cell) {
  const arr = selectedMap[cell.landId] || []
  const idx = arr.findIndex((s) => s.id === cell.id)
  if (idx > -1) {
    arr.splice(idx, 1)
    selectedMap[cell.landId] = arr
    return
  }
  if (arr.length === 0 || arr.some(
    (s) => s.landId === cell.landId &&
      ((Math.abs(s.rowNum - cell.rowNum) === 1 && s.colNum === cell.colNum) ||
        (Math.abs(s.colNum - cell.colNum) === 1 && s.rowNum === cell.rowNum))
  )) {
    selectedMap[cell.landId] = arr.concat([cell])
  } else {
    showToast('只能选择相邻的地块')
  }
}

/* 确认（原站 B）：每块已选格子必须构成矩形 → occupy → toast 占用成功 → 刷新已占 */
async function onConfirm() {
  for (const landId in selectedMap) {
    const arr = selectedMap[landId]
    if (arr.length > 0) {
      if (!isRectangle(arr)) return showToast('选中的地块必须构成矩形')
      const rows = arr.map((c) => c.rowNum)
      const cols = arr.map((c) => c.colNum)
      await homeApi.plotOccupy({
        plotId: parseInt(landId),
        startRow: Math.min(...rows),
        endRow: Math.max(...rows),
        startCol: Math.min(...cols),
        endCol: Math.max(...cols),
      })
      showToast('占用成功')
      await loadOccupied(landId)
      delete selectedMap[landId]
    }
  }
}

// 矩形判定（原站 F）：数量 === 包围盒面积
function isRectangle(arr) {
  if (arr.length <= 1) return true
  const rows = arr.map((c) => c.rowNum)
  const cols = arr.map((c) => c.colNum)
  return (
    (Math.max(...rows) - Math.min(...rows) + 1) * (Math.max(...cols) - Math.min(...cols) + 1) === arr.length
  )
}

onMounted(load)

/* 轻量 toast（原站 uni.showToast 顶部浮层） */
const toast = ref({ show: false, text: '' })
let toastTimer = null
function showToast(text) {
  toast.value = { show: true, text }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value.show = false), 2000)
}
</script>

<script>
export default { name: 'HomeLand' }
</script>

<style scoped>
.land { position: fixed; inset: 0; width: 100%; max-width: 480px; margin: 0 auto; background: #000; display: flex; flex-direction: column; overflow: hidden; }

/* 导航：绿色 #27C15F */
.land-nav { height: 2.75rem; padding: 0 0.75rem; flex-shrink: 0; background: #27c15f; }
.land-nav-back { width: 1.59375rem; height: 1.59375rem; cursor: pointer; flex-shrink: 0; }
.land-nav_title { font-size: 1.0625rem; font-weight: 500; color: #fff; }
.land-nav_rt { width: 1.59375rem; }

/* 横向滚动画布（原站 2000rpx 宽 = 50rem，padding 0 100rpx） */
.land-scroll { flex: 1; overflow: auto; position: relative; }
.land-canvas {
  position: relative;
  width: 45rem;
  height: 87rem;
  margin: 3.125rem auto 0;
}

/* 地块列表：绝对定位蜂窝（对应原站虚拟列表布局效果） */
.land-list { position: relative; }
.land-item { position: absolute; cursor: pointer; }
.land-item_pic { width: 4.1875rem; height: 3.125rem; object-fit: cover; }
.land-item_pic.active { filter: brightness(1.25) saturate(1.3); }

/* 已占用头像气泡（原站 tooltip：宽 1.5rem 白底圆角 .1875rem + 三角箭头） */
.tooltip {
  width: 1.5rem;
  padding: 0.125rem;
  background: #fff;
  left: 0;
  right: 0;
  margin: auto;
  border-radius: 0.1875rem;
  z-index: 5;
  animation: landFloat 1.6s ease-in-out infinite;
}
.tooltip_pic { width: 100%; height: 1.25rem; border-radius: 0.125rem; object-fit: cover; }
.tooltip::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  margin: auto;
  width: 0.8125rem;
  aspect-ratio: 1 / 0.87;
  clip-path: polygon(50% 100%, 100% 0, 0 0);
  background: #fff;
}
@keyframes landFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-0.1875rem); } }

/* 底部（原站 .foot bg-black + 按钮高 2.96875rem 圆角胶囊 bg #394750 30rpx 白字，flex-twice） */
.foot { flex-shrink: 0; background: #000; padding: 0.625rem 0.90625rem calc(1.25rem + env(safe-area-inset-bottom)); }
.foot-btn {
  width: 50%;
  height: 2.96875rem;
  line-height: 2.96875rem;
  text-align: center;
  border-radius: 2.96875rem;
  background: #394750;
  font-size: 0.9375rem;
  color: #fff;
  cursor: pointer;
}

/* toast */
.toast-mask {
  position: fixed;
  top: 20%;
  left: 50%;
  transform: translateX(-50%);
  background: rgb(0 0 0 / 70%);
  color: #fff;
  font-size: 0.8125rem;
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  max-width: 70%;
  z-index: 999;
}
.flex { display: flex; }
.align-center { align-items: center; }
.text-center { text-align: center; }
.flex-sub { flex: 1; }
.absolute { position: absolute; }
</style>

<template>
  <!-- 抽签购详情（原站 pages-home-draw data-v-f0b6e8db：?id={发售id}，立即申购 → batch?id&unit&draw=1） -->
  <div class="draw">
    <!-- 固定透明导航 -->
    <div class="draw-header">
      <div class="draw-nav flex align-center justify-between">
        <div class="nav-lt" @click="router.back()">
          <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
        </div>
        <div class="nav-title text-center text-medium"></div>
        <div class="nav-rt"></div>
      </div>
    </div>

    <div class="draw-scroll flex-sub overflow-scroll bg-white">
      <img class="draw-pic" :src="data.resourceUrl" :alt="data.collectionName" />

      <!-- 名称 + 标签 -->
      <div class="draw-top bg-white flex align-center justify-between">
        <div class="draw-top_name">{{ data.collectionName }}</div>
        <div class="draw-top_tag">抽签购</div>
        <div class="draw-top_tag"> 发行{{ data.publishCount }}份</div>
      </div>

      <!-- 申购流程 -->
      <div class="draw-main bg-white flex flex-direction align-center">
        <div class="draw-title">申购流程</div>
        <div class="width-full draw-main-wrap">
          <div class="draw-main_cell flex width-full bg-black draw-cell1">
            <div class="draw-main_label text-center weight-xm">总发行量 </div>
            <div class="text-center weight-xm draw-main_val flex-sub text-white">{{ data.publishCount }}份</div>
          </div>
          <div class="flex justify-between">
            <div class="flex-sub draw-main_cell bg-black text-center">
              <div class="draw-main_label2 weight-xm">公共抽签发售</div>
              <div class="text-center weight-xm draw-main_val2 flex-sub text-white">{{ data.publishCount }}份 </div>
            </div>
            <div class="flex-sub draw-main_cell bg-black text-center">
              <div class="draw-main_label2 weight-xm">优先购发售</div>
              <div class="text-center weight-xm draw-main_val2 flex-sub text-white">{{ data.publishCount }}份 </div>
            </div>
            <div class="flex-sub draw-main_cell bg-black text-center">
              <div class="draw-main_label2 weight-xm">公共发售</div>
              <div class="text-center weight-xm draw-main_val2 flex-sub text-white">{{ data.publishCount }}份 </div>
            </div>
          </div>
          <div class="draw-main_cell flex width-full bg-black text-white justify-between align-center draw-price-cell">
            <div class="draw-price_label weight-xm">发售价格</div>
            <div class="price weight-xm text-center">{{ data.price }}元</div>
          </div>
        </div>
      </div>

      <!-- 时间线 -->
      <div class="draw-step flex flex-direction align-center bg-white">
        <div class="draw-title">时间线</div>
        <div class="draw-step_dot flex justify-between width-full">
          <div v-for="s in steps" :key="s.key" class="dot"></div>
        </div>
        <div class="flex justify-between draw-step_text width-full">
          <div v-for="s in steps" :key="s.key" class="draw-step_label text-lg weight-xm">{{ s.label }}</div>
        </div>
        <div class="flex justify-between draw-step_time width-full">
          <div v-for="s in steps" :key="s.key" class="time text-center">
            <div>{{ fmtDate(data[s.key] || 0) }}</div>
            <div>{{ fmtTime(data[s.key] || 0) }}</div>
          </div>
        </div>
      </div>

      <!-- 申购码（原站恒渲染，purchaseCodeList 为空时无内容） -->
      <div class="bg-white draw-code-wrap">
        <div class="draw-title text-center width-full">申购码</div>
        <div class="draw-list">
          <div v-for="(e, idx) in purchaseCodeList" :key="idx" class="draw-list_item flex align-center justify-between" :class="e.status === 2 ? 'bg-primary' : 'bg-root'">
            <div class="draw-code weight-xm" :class="{ 'text-white': e.status === 2 }">{{ e.code }}</div>
            <div class="draw-code_btn" :class="e.status === 1 ? 'bg-primary text-white' : e.status === 2 ? 'bg-white text-primary' : 'bg-white text-black'">
              {{ e.status === 1 ? '待公布' : e.status === 2 ? '中签' : '未中签' }}
            </div>
          </div>
        </div>
      </div>

      <!-- 藏品详情 -->
      <div class="draw-foot bg-white">
        <div class="draw-title text-center width-full">藏品详情</div>
        <div class="width-full draw-desc" v-html="data.description || ''" />
      </div>
    </div>

    <!-- 底部：价格 + 立即申购 -->
    <div class="foot bg-white flex align-center">
      <div class="draw-foot_price text-medium weight-xm"><i>¥</i>{{ data.price }}</div>
      <div class="foot-btn flex-sub full bg-primary flex align-center justify-center" @click="onBuy">立即申购</div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { homeApi } from '@/api/home'

const route = useRoute()
const router = useRouter()

// 时间线节点（原站：申购 drawStartTime / 抽签 drawEndTime / 退款 resultPublishTime / 结束 buyEndTime）
const steps = [
  { label: '申购', key: 'drawStartTime' },
  { label: '抽签', key: 'drawEndTime' },
  { label: '退款', key: 'resultPublishTime' },
  { label: '结束', key: 'buyEndTime' },
]

const data = ref({})
const purchaseCodeList = ref([])

async function load() {
  const res = await homeApi.saleDetail(route.query.id || 68)
  data.value = res || {}
  purchaseCodeList.value = res.purchaseCodeList || []
}
load()

// 0/空值按原站表现格式化为 01月01日 08:00（new Date(0) 东八区）
function pad(n) { return String(n).padStart(2, '0') }
function fmtDate(v) {
  const d = new Date(Number(v) || 0)
  return `${pad(d.getMonth() + 1)}月${pad(d.getDate())}日`
}
function fmtTime(v) {
  const d = new Date(Number(v) || 0)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// 原站：uni.navigateTo /pages/home/batch?id={id}&unit={price}&draw=1
function onBuy() {
  router.push({ path: '/pages/home/batch', query: { id: data.value.id, unit: data.value.price, draw: 1 } })
}
</script>

<script>
export default { name: 'HomeDraw' }
</script>

<style scoped>
.draw { height: 100vh; display: flex; flex-direction: column; background: #fff; }
.flex { display: flex; }
.flex-direction { flex-direction: column; }
.flex-sub { flex: 1; min-width: 0; }
.align-center { align-items: center; }
.justify-between { justify-content: space-between; }
.justify-center { justify-content: center; }
.width-full { width: 100%; }
.text-center { text-align: center; }
.text-white { color: #fff; }
.text-black { color: #1e1e1e; }
.text-primary { color: #6a21ae; }
.text-medium { font-weight: 500; }
.weight-xm { font-weight: 700; }
.bg-white { background: #fff; }
.bg-black { background: #1e1e1e; }
.bg-primary { background: #6a21ae; }
.bg-root { background: #f7f8fa; }
.full { width: 100%; border-radius: 2.1875rem; }
.overflow-scroll { overflow-y: auto; }

/* 固定透明导航 */
.draw-header { position: fixed; top: 0; left: 0; z-index: 20; width: 100%; }
.draw-nav { height: 2.75rem; margin-bottom: 0.3125rem; padding: 0 0.75rem; }
.nav-lt { width: 2rem; display: flex; align-items: center; cursor: pointer; }
.nav-title { flex: 1; color: #000; }
.nav-rt { width: 2rem; }

.draw-pic { width: 100%; aspect-ratio: 1 / 1; object-fit: cover; display: block; }

/* 名称 + 标签 */
.draw-top { height: 3.375rem; padding: 1.125rem; margin-bottom: 0.625rem; }
.draw-top_name { font-size: 0.9375rem; color: #1e1e1e; }
.draw-top_tag { font-size: 0.6875rem; padding: 0 0.625rem; line-height: 1.09375rem; height: 1.09375rem; border-radius: 1.09375rem; margin-left: 0.625rem; border: 1px solid #9c9c9c; color: #999; width: fit-content; flex-shrink: 0; }
.draw-top_tag:nth-of-type(1) { margin-left: auto; }

/* 申购流程 */
.draw-main-wrap { padding: 0 0.9375rem 0.9375rem; }
.draw-title { padding: 0.9375rem 0; font-size: 1.25rem; font-weight: 700; display: flex; flex-direction: column; align-items: center; }
.draw-main_cell { padding: 0.21875rem; border-radius: 0.375rem; margin-top: 0.3125rem; box-sizing: border-box; }
.draw-main_cell + .draw-main_cell { margin-left: 0.3125rem; }
.draw-cell1 { height: 2.59375rem; }
.draw-main_label { background: #fff; width: 6.15625rem; border-radius: 0.25rem; font-size: 0.9375rem; line-height: 2.1875rem; color: #1e1e1e; }
.draw-main_val { font-size: 1.0625rem; line-height: 2.1875rem; }
.draw-main_label2 { background: #fff; font-size: 0.8125rem; line-height: 1.375rem; color: #1e1e1e; }
.draw-main_val2 { font-size: 0.8125rem; line-height: 1.25rem; }
.draw-price-cell { padding: 0.21875rem; }
.draw-price_label { font-size: 1.28125rem; padding-left: 1.5625rem; }
.draw-main .price { width: 9.1875rem; height: 2.75rem; font-size: 1.28125rem; line-height: 2.75rem; border-radius: 0.25rem; background: linear-gradient(to left, #8300ff, #00fad9) no-repeat center / 100%; }

/* 时间线（:before 彩虹光晕衬底） */
.draw-step { position: relative; margin-top: 0.625rem; padding-bottom: 0.625rem; }
.draw-step:before { content: ""; position: absolute; z-index: -1; width: 90%; top: 3.4375rem; height: 1.09375rem; filter: blur(15px); background: linear-gradient(to left, #50f, #00ffc8, #b7ff00) no-repeat center center / 100% 100%; }
.draw-step_dot { width: 90%; padding: 0 1.5625rem; margin: 0.9375rem 0 0.3125rem; background: linear-gradient(#fff, #fff) no-repeat center / 100% 0.3125rem; }
.draw-step_dot .dot { width: 0.3125rem; height: 0.3125rem; border-radius: 100%; background: #000; }
.draw-step_text { width: 82%; margin-top: 0.78125rem; margin-bottom: 0.3125rem; }
.draw-step_label { font-size: 1.0625rem; }
.draw-step_time { width: 85%; font-size: 0.65625rem; color: #adadad; }

/* 申购码 */
.draw-code-wrap { margin: 0.625rem 0; }
.draw-list { display: grid; padding: 0 1rem 1rem; gap: 0.625rem 1.25rem; grid-template-columns: repeat(2, 1fr); }
.draw-list_item { padding: 0.53125rem; border-radius: 0.375rem; }
.draw-code { font-size: 1.5625rem; }
.draw-code_btn { line-height: 1.5rem; width: 2.8125rem; text-align: center; font-size: 0.75rem; border-radius: 0.3125rem; font-weight: 700; }

/* 藏品详情富文本 */
.draw-desc { padding: 0 0.9375rem; word-break: break-word; }
.draw-desc :deep(img) { max-width: 100%; }

/* 底部（原站 foot：顶部 1px 渐变线 + 白底） */
.foot { position: relative; background: linear-gradient(to left, #fcfbfc, #cfcfcf 49%, #fcfbfc) no-repeat top / 100% 1px, linear-gradient(#fff, #fff) no-repeat center / 100% 100%; min-height: 5.625rem; align-items: center; padding: 0.625rem 1.0625rem calc(1.25rem + env(safe-area-inset-bottom)); flex-shrink: 0; }
.draw-foot_price { font-size: 1.40625rem; margin-right: 1.5625rem; color: #1e1e1e; }
.draw-foot_price i { font-style: normal; font-size: 70%; margin-right: 0.09375rem; }
.foot-btn { color: #fff; font-size: 1rem; height: 2.1875rem; cursor: pointer; }
</style>

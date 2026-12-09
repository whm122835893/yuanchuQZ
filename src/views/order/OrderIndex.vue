<template>
  <div class="order-page">
    <!-- 顶部导航：返回（回「我的」）+ TLine 分类 tab -->
    <div class="order-nav">
      <div class="nav-back" @click="goMine">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <!-- TLine（原站 line 组件）：margin-left 110rpx / translateY(-10rpx)，item 宽 24px 字 12px 行高 22.5px 间距 18px，active #000 + 紫色下划线 35×6rpx -->
      <div class="tabs-line">
        <span
          v-for="(t, i) in tabs"
          :key="t.label"
          class="tabs-line_item text-center text-medium"
          :class="{ active: tabIdx === i }"
          @click="switchTab(i)"
        >{{ t.label }}</span>
      </div>
    </div>

    <!-- 状态筛选 chips（原站 chunk 组件 data-v-663e26b3） -->
    <div class="order-status flex bg-white">
      <div class="chunk width-full">
        <span
          v-for="o in activeOptions"
          :key="o.label"
          class="chunk_item text-medium"
          :class="{ active: statusIdx === o._i }"
          @click="switchStatus(o._i)"
        >{{ o.label }}</span>
      </div>
    </div>

    <!-- 列表区（原站 z-paging-swiper 每 tab 一页） -->
    <div class="order-scroll">
      <template v-if="list.length">
        <div v-for="item in list" :key="item.id" class="order-item bg-white">
          <!-- top：编号/复制 + 状态/取消 -->
          <div class="order-item_top flex align-center">
            <div class="flex text-grey order-item_top_left">
              <template v-if="item.orderNo">
                <span>{{ tabIdx ? '订单编号' : typeLabel(item.orderType) + '订单' }}：</span>
                <span class="text-cut order-item_no">{{ item.orderNo }}</span>
                <svg class="copy-icon" viewBox="0 0 20 20" width="12" height="12" @click="copy(item.orderNo)"><rect x="6" y="2" width="11" height="13" rx="1.5" fill="none" stroke="#bbb" stroke-width="1.6"/><path d="M4 6v10.5A1.5 1.5 0 0 0 5.5 18H14" fill="none" stroke="#bbb" stroke-width="1.6" stroke-linecap="round"/></svg>
              </template>
              <template v-else>{{ item.createTime }}</template>
            </div>
            <div class="text-xs">
              <span
                v-if="!(item.status === 1 || (tabIdx === 5 && item.status === 2 && item.leftCount))"
                class="order-item_top_status"
                :style="{ color: item.statusStyle.color || '#333' }"
              >{{ item.statusStyle.desc || '' }}</span>
              <span
                v-else
                class="order-item_top_cancel text-primary flex align-center justify-center"
                @click="cancelOrder(item)"
              >取消</span>
            </div>
          </div>

          <!-- mid：图 + 名称/编号/数量 -->
          <div class="order-item_mid flex justify-between">
            <img class="order-item_pic" :src="item.imageUrl" alt="" />
            <div class="flex-sub order-item_mid_info">
              <div class="flex justify-between text-medium">
                <span>{{ item.collectionName }}</span>
                <span v-if="item.totalPrice"> ￥{{ item.totalPrice }}</span>
              </div>
              <div class="text-medium order-item_mid_row">
                <div class="flex justify-between">
                  <span v-if="item.collectionNos" class="text-grey text-cut order-item_nos">#{{ item.collectionNos }}</span>
                  <span v-else-if="item.leftCount" class="text-grey">{{ item.leftCount }}/{{ item.subCount }}</span>
                  <span v-if="item.number || item.buyNumber" class="order-item_x"> x{{ item.number || item.buyNumber }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- bot：时间 + 倒计时/按钮 -->
          <div class="order-item_bot">
            <div class="text-grey">{{ item.createTime }}</div>
            <div class="order-item_bot_rt">
              <div v-if="item.status === 1" class="flex align-center">
                <span class="text-primary text-sm">倒计时</span>
                <span class="count-down">{{ countdown(item.paymentDueTime) }}</span>
              </div>
              <span v-if="item.status === 1" class="order-item_bot_btn text-center flex align-center justify-center" @click="payOrder(item)"> 支付 </span>
              <span v-else class="order-item_bot_btn cancel text-center" @click="goMarket"> 去市场 </span>
            </div>
          </div>
        </div>
      </template>

      <!-- 空状态（原站 nodata 组件：noData.png 125px 居中 + :after 文字） -->
      <div v-else class="nodata flex align-center justify-center"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { orderApi } from '@/api/order'

const router = useRouter()

// 分类 tab 配置——逐项还原原站 JS（label/type/options 含颜色与 desc）
const tabs = [
  { label: '全部', type: null, options: [
    { label: '全部', value: null }, { label: '待支付', value: 1 },
    { label: '已完成', value: 2, color: '#9E9E9E', desc: '订单完成' },
    { label: '已取消', value: 3, color: '#E3493F', desc: '订单取消' },
    { label: '已退款', value: 4, color: '#9E9E9E', desc: '退款成功' },
  ] },
  { label: '市场', type: 2, options: [
    { label: '全部', value: null }, { label: '待支付', value: 1 },
    { label: '已完成', value: 2, color: '#9E9E9E', desc: '订单完成' },
    { label: '已取消', value: 3, color: '#E3493F', desc: '订单取消' },
  ] },
  { label: '首发', type: 1, options: [
    { label: '全部', value: null }, { label: '待支付', value: 1 },
    { label: '已完成', value: 2, color: '#9E9E9E', desc: '订单完成' },
    { label: '已取消', value: 3, color: '#E3493F', desc: '订单取消' },
  ] },
  { label: '合成', type: 8, options: [] },
  { label: '申购', type: 6, options: [
    { label: '全部', value: null }, { label: '待支付', value: 1 },
    { label: '已完成', value: 2, color: '#9E9E9E', desc: '订单完成' },
    { label: '已取消', value: 3, color: '#E3493F', desc: '订单取消' },
    { label: '已退款', value: 4, color: '#9E9E9E', desc: '退款成功' },
  ] },
  { label: '求购', type: 4, options: [
    { label: '全部', value: null }, { label: '待支付', value: 1, desc: '待支付' },
    { label: '求购中', value: 2, color: '#2B6D17', desc: '求购中' },
    { label: '已完成', value: 2, color: '#9E9E9E', desc: '求购完成' },
    { label: '已取消', value: 3, color: '#9E9E9E', desc: '求购取消' },
    { label: '已退款', value: 4, color: '#9E9E9E', desc: '退款成功' },
  ] },
  { label: '批量', type: 3, options: [
    { label: '全部', value: null }, { label: '待支付', value: 1 },
    { label: '已完成', value: 2, color: '#9E9E9E', desc: '订单完成' },
    { label: '已取消', value: 3, color: '#E3493F', desc: '订单取消' },
  ] },
  { label: '委托', type: 5, options: [
    { label: '全部', value: null }, { label: '待支付', value: 1, desc: '待支付' },
    { label: '委托中', value: 2, color: '#2B6D17', desc: '委托中' },
    { label: '已完成', value: 2, color: '#9E9E9E', desc: '委托完成' },
    { label: '已取消', value: 3, color: '#9E9E9E', desc: '委托取消' },
    { label: '已退款', value: 4, color: '#9E9E9E', desc: '退款成功' },
  ] },
]

const tabIdx = ref(0)
const statusIdx = ref(0)
const list = ref([])

const activeTab = computed(() => tabs[tabIdx.value])
const activeOptions = computed(() => activeTab.value.options.map((o, i) => ({ ...o, _i: i })))
const activeOption = computed(() => activeOptions.value[statusIdx.value] || {})

// 原站 G()：求购/委托 tab 下，选中已完成(2)→finish=false、已取消(3)→finish=true，否则 null
const finishParam = computed(() => {
  if (activeTab.value.label !== '求购' && activeTab.value.label !== '委托') return ''
  if (statusIdx.value === 2) return false
  if (statusIdx.value === 3) return true
  return ''
})

// 下划线随 active 项 ::after 定位（与公告列表页同方案）

async function load() {
  const data = await orderApi.list({
    pageNo: 1, pageSize: 14,
    status: activeOption.value.value ?? '',
    finish: finishParam.value,
    type: activeTab.value.type ?? '',
  })
  list.value = (data.list || []).map((it) => {
    // 原站 formatter H：按 status 在 options 中定位状态样式
    const opts = activeTab.value.options
    let idx = opts.findIndex((o) => o.value == it.status)
    if (it.orderType === 4 && it.leftCount === 0) idx += 1
    it.statusStyle = opts[idx] || {}
    return it
  })
}

function switchTab(i) {
  tabIdx.value = i
  statusIdx.value = tabs[i].active || 0
  load()
}
function switchStatus(i) {
  statusIdx.value = i
  load()
}

const TYPE_TEXT = { 1: '首发', 2: '市场', 3: '批量', 4: '求购', 5: '委托', 6: '申购', 8: '合成' }
function typeLabel(t) {
  return TYPE_TEXT[t] || '其他'
}

function countdown(due) {
  const ms = (new Date(due).getTime() || 0) - Date.now()
  if (ms <= 0) return '00:00'
  const m = Math.floor(ms / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0')
}

async function cancelOrder(item) {
  await orderApi.cancel({ orderNo: item.orderNo })
  load()
}
async function payOrder(item) {
  await orderApi.pay({ orderNo: item.orderNo })
}
function copy(text) {
  navigator.clipboard?.writeText(text)
}
function goMine() {
  router.push('/pages/mine/index')
}
function goMarket() {
  router.push('/pages/market/index')
}

onMounted(load)
</script>

<style scoped>
.order-page {
  min-height: 100vh;
  background: #f3f5fa;
  display: flex;
  flex-direction: column;
}

/* 顶部导航：返回 + TLine tab（原站 Navbar title slot） */
.order-nav {
  position: relative;
  height: 2.75rem;
  background: #fff;
  display: flex;
  align-items: center;
  overflow: hidden;
}
.nav-back {
  position: absolute; left: 0.75rem; top: 0; bottom: 0;
  width: 2rem; display: flex; align-items: center;
  cursor: pointer; z-index: 1;
}
.tabs-line {
  position: relative;
  margin-left: 3.4375rem;
  transform: translateY(-0.3125rem);
  white-space: nowrap;
  width: 100%;
  overflow: hidden;
}
.tabs-line_item {
  position: relative;
  display: inline-block;
  width: 1.5rem;
  font-size: 0.75rem;
  color: #7c7c7c;
  line-height: 1.40625rem;
  margin-right: 1.125rem;
  cursor: pointer;
  transition: font-size 0.3s;
}
.tabs-line_item.active { color: #000 !important; }
.tabs-line_item.active::after {
  content: ""; position: absolute; left: 50%; transform: translateX(-50%); bottom: -0.1875rem;
  width: 1.09375rem; height: 0.1875rem; border-radius: 0.1875rem; background: #6a21ae;
}

/* 状态筛选 chips（原站 chunk data-v-663e26b3） */
.order-status { padding: 0.3125rem; }
.chunk { padding-bottom: 0.375rem; white-space: nowrap; overflow: hidden; }
.chunk_item {
  display: inline-block;
  padding: 0 0.75rem;
  line-height: 1.75rem;
  border-radius: 1.75rem;
  transition: all 0.4s;
  margin-right: 0.625rem;
  font-size: 0.8125rem;
  background: #f5f5f5;
  color: #9e9e9e;
  cursor: pointer;
}
.chunk_item:first-of-type { margin-left: 0.90625rem; }
.chunk_item.active { background: #4d10c5; color: #fff; }

/* 列表区 */
.order-scroll { flex: 1; overflow-y: auto; padding: 0.90625rem; }

/* 订单卡片（原站 order 组件 data-v-0a146ec3） */
.order-item {
  border-radius: 0.8125rem;
  padding: 0.8125rem 1rem;
  margin-bottom: 0.90625rem;
}
.order-item_top { padding-bottom: 0.59375rem; border-bottom: 1px solid #E5E5E5; }
.order-item_top_left { margin-right: auto; max-width: 70%; }
.order-item_no { max-width: 3.75rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.copy-icon { margin-left: 0.25rem; cursor: pointer; flex-shrink: 0; }
.order-item_top_cancel {
  width: 2.5625rem; height: 1.21875rem; line-height: 1.21875rem;
  text-align: center;
  background: #f7f7f7;
  border-radius: 0.46875rem;
  cursor: pointer;
  font-size: 0.75rem;
}
.order-item_top_status { font-size: 0.75rem; }
.order-item_mid { font-size: 0.84375rem; padding-top: 0.625rem; }
.order-item_pic { width: 2.65625rem; height: 2.65625rem; object-fit: cover; border-radius: 0.53125rem; flex-shrink: 0; display: block; }
.order-item_mid_info { padding: 0.25rem 0; margin-left: 0.75rem; }
.order-item_mid_row { margin-top: 0.1875rem; }
.order-item_nos { max-width: 10rem; display: inline-block; }
.order-item_x { margin-left: auto; }
.order-item_bot { padding-top: 0.625rem; position: relative; font-size: 0.75rem; }
.order-item_bot_rt { position: absolute; right: 0; bottom: 0; display: flex; align-items: center; }
.count-down { color: #6a21ae; font-size: 0.75rem; margin-left: 0.25rem; }
.order-item_bot_btn {
  line-height: 1.71875rem;
  margin-left: 0.75rem;
  border-radius: 0.625rem;
  width: 4.375rem;
  height: 1.71875rem;
  color: #fff;
  background: #6a21ae;
  cursor: pointer;
  font-size: 0.8125rem;
  text-align: center;
}
.order-item_bot_btn.cancel { background: #f7f7f7; color: #000; }

/* 空状态（原站 nodata 组件 data-v-60e6b4a6） */
.nodata {
  width: 100%;
  min-height: 8.4375rem;
  padding-bottom: 1.5625rem;
  background: url('/static/images/common/noData.png') no-repeat center / 7.8125rem 7.8125rem;
}
.nodata::after {
  content: "暂无数据";
  margin-top: 8.28125rem;
  color: #9e9e9e;
  font-size: 0.75rem;
}

/* 工具类 */
.text-sm { font-size: 0.8125rem; }
.text-xs { font-size: 0.75rem; }
.text-grey { color: #999; }
.text-primary { color: #6a21ae; }
.text-medium { font-weight: 500; }
.text-cut { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bg-white { background: #fff; }
.flex { display: flex; }
.flex-sub { flex: 1; min-width: 0; }
.align-center { align-items: center; }
.justify-center { justify-content: center; }
.justify-between { justify-content: space-between; }
.text-center { text-align: center; }
</style>

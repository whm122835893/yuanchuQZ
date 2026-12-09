<template>
  <!-- 批量购买（原站 pages-home-batch data-v-9d51ed10：?id={发售id}&unit={单价}&draw=1 抽签） -->
  <div class="batch">
    <div class="batch-nav bg-white">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="batch-nav_title text-center text-medium">批量购买</div>
    </div>

    <div class="batch-detail flex-sub bg-root">
      <!-- 支付方式（复用原站 pay 组件封装） -->
      <PayAccounts v-model:selected="paySelected" title="支付方式" radio class="batch-top" />

      <!-- 购买数量 -->
      <div class="bg-white radius-xs batch-mid">
        <div class="batch-mid_label">
          <div class="batch-mid_title text-medium">购买数量</div>
          <div class="text-grey batch-mid_tip">期望购买的最大数量</div>
        </div>
        <div class="flex align-center batch-mid_input">
          <input
            v-model.number="count"
            type="digit"
            class="flex-sub batch-input text-number weight-xm"
            placeholder="小于等于9"
          />
        </div>
      </div>

      <!-- 应付金额 -->
      <div class="bg-white radius-xs batch-mid justify-between flex align-center text-df batch-amount">
        <div class="text-grey batch-amount_label">应付金额</div>
        <div class="batch-amount_val weight-xm"><i>¥</i>{{ fmtAmount }}</div>
      </div>
    </div>

    <!-- 底部：立即购买（原站双行文案） -->
    <div class="foot flex align-center justify-center">
      <div class="foot-btn full flex align-center justify-center flex-direction" :class="canPay ? 'bg-primary' : 'bg-grey'" @click="onSubmit">
        <div class="foot-btn_main">立即购买</div>
        <div class="foot-btn_sub">最高支付总金额：{{ fmtAmount }}元</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PayAccounts from '@/components/PayAccounts.vue'
import { orderApi } from '@/api/order'

const route = useRoute()
const router = useRouter()

const saleId = ref(0)
const unit = ref(0)      // 单价（query.unit）
const isDraw = ref(false) // query.draw=1 → 抽签购下单

const paySelected = ref([1])
const count = ref(1)
const submitting = ref(false)

// 应付金额 = 数量 × 单价（原站 multiply）
const fmtAmount = computed(() => {
  const v = (Number(count.value) || 0) * (Number(unit.value) || 0)
  // 原站 toFixed 两位并去尾零
  return String(Math.round(v * 100) / 100)
})

const canPay = computed(() => Number(fmtAmount.value) > 0 && paySelected.value.length > 0)

// 原站 onLoad：id / unit / draw 取自 query
saleId.value = Number(route.query.id) || 0
unit.value = Number(route.query.unit) || 0
isDraw.value = Number(route.query.draw) > 0

async function onSubmit() {
  if (submitting.value) return
  if (!saleId.value) return toast('请选择藏品')
  submitting.value = true
  // 原站：draw ? createPurchaseOrder : createFirstOrder，{ id, payType:1, count } → orderNo → order/detail?type=1
  const api = isDraw.value ? orderApi.createPurchaseOrder : orderApi.createFirstOrder
  const orderNo = await api({ id: saleId.value, payType: 1, count: Number(count.value) || 1 })
  submitting.value = false
  if (orderNo) router.push({ path: '/pages/order/detail', query: { id: orderNo, type: 1 } })
}

function toast(msg) {
  const el = document.createElement('div')
  el.textContent = msg
  el.className = 'batch-toast'
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 2000)
}
</script>

<script>
export default { name: 'HomeBatch' }
</script>

<style scoped>
.batch { height: 100vh; display: flex; flex-direction: column; background: #f7f8fa; }
.flex { display: flex; }
.flex-sub { flex: 1; min-width: 0; }
.flex-direction { flex-direction: column; }
.align-center { align-items: center; }
.justify-between { justify-content: space-between; }
.justify-center { justify-content: center; }
.text-center { text-align: center; }
.text-medium { font-weight: 500; }
.text-grey { color: #969799; }
.weight-xm { font-weight: 700; }
.bg-white { background: #fff; }
.bg-root { background: #f7f8fa; }
.bg-primary { background: #6a21ae; }
.bg-grey { background: #c8c9cc; }
.full { width: 100%; }
.radius-xs { border-radius: 0.53125rem; }
.text-df { font-size: 0.9375rem; }

/* 导航（原站 Navbar bg #fff） */
.batch-nav { position: relative; height: 2.75rem; flex-shrink: 0; background: #fff; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.batch-nav_title { line-height: 2.75rem; font-size: 1.0625rem; color: #1e1e1e; }

.batch-detail { padding: 0 0.90625rem; box-sizing: border-box; overflow-y: auto; }
.batch-top { margin-top: 0.75rem; padding: 1.0625rem 1rem 0.46875rem; margin-bottom: 0.53125rem; }
.batch-mid { margin-bottom: 0.53125rem; padding: 1rem; }
.batch-mid_label { margin-bottom: 0.75rem; }
.batch-mid_title { font-size: 1rem; color: #333; margin-bottom: 0.15625rem; }
.batch-mid_tip { font-size: 0.625rem; }
.batch-mid_input { font-size: 1.25rem; line-height: 1.5625rem; }
.batch-input { border: none; outline: none; background: transparent; font-size: 1.25rem; color: #1e1e1e; }
.batch-amount { padding-bottom: 1.0625rem; }
.batch-amount_val { color: #1e1e1e; }
.batch-amount_val i { font-style: normal; font-size: 70%; margin-right: 0.09375rem; }

/* 底部按钮（原站 foot-btn 双行：主文案 32rpx + 最高支付总额 xs） */
.foot { display: flex; min-height: 5.625rem; align-items: center; padding: 0.625rem 1.0625rem calc(1.25rem + env(safe-area-inset-bottom)); flex-shrink: 0; background: #fff; }
.foot-btn { height: 2.75rem; border-radius: 2.1875rem; color: #fff; cursor: pointer; }
.foot-btn_main { line-height: 1.09375rem; font-size: 1rem; }
.foot-btn_sub { line-height: 1.09375rem; font-size: 0.625rem; }

/* toast */
.batch-toast { position: fixed; left: 50%; top: 45%; transform: translateX(-50%); background: rgba(0, 0, 0, 0.75); color: #fff; font-size: 0.8125rem; padding: 0.5rem 1rem; border-radius: 0.375rem; z-index: 100; }
</style>

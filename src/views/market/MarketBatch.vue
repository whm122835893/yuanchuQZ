<template>
  <!-- 原站 pages/market/batch data-v-1fe8a7b4：支付方式 + 购买数量 + 购买单价 + 底部立即购买 -->
  <div class="cpage mbatch flex flex-direction">
    <div class="nav bg-white">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="nav-title">批量购买</div>
    </div>

    <div class="mbatch-detail flex-sub bg-root overflow-scroll">
      <PayAccounts v-model:selected="paySelected" class="batch-top" title="支付方式" />
      <!-- 购买数量 -->
      <div class="bg-white batch-mid">
        <div class="batch-mid_label">
          <div class="batch-mid_title text-medium">购买数量</div>
          <div class="text-grey text-xs">期望购买的最大数量</div>
        </div>
        <div class="flex align-center batch-mid_input">
          <input v-model.number="form.count" type="digit" placeholder="小于等于9" class="flex-sub text-number weight-xm" />
        </div>
      </div>
      <!-- 购买单价 -->
      <div class="bg-white batch-mid">
        <div class="batch-mid_label">
          <div class="batch-mid_title text-medium">购买单价</div>
          <div class="text-grey text-xs">请输入可接受的最高单价</div>
        </div>
        <div class="flex align-center batch-mid_input">
          <span class="batch-mid_unit text-lx weight-xs">￥</span>
          <input v-model.number="form.price" type="digit" placeholder="1~99999" class="flex-sub" />
        </div>
      </div>
    </div>

    <div class="foot">
      <div class="foot-btn full flex align-center justify-center" :class="canBuy ? 'bg-primary' : 'bg-grey'" @click="onSubmit">
        <div>
          <div class="foot-btn_main">立即购买</div>
          <div class="text-xs foot-btn_sub">最高支付总金额：{{ total || 0 }}元</div>
        </div>
      </div>
    </div>

    <div v-if="toast" class="mbatch-toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PayAccounts from '@/components/PayAccounts.vue'
import { orderApi } from '@/api/order'

const route = useRoute()
const router = useRouter()
const paySelected = ref([])
const form = reactive({ count: null, price: '' })

// 原站 N = multiply(count||0, price||0)
const total = computed(() => Math.round((Number(form.count) || 0) * (Number(form.price) || 0) * 100) / 100)
const canBuy = computed(() => total.value > 0 && paySelected.value.length > 0)

const toast = ref('')
let toastTimer = null
function showToast(msg) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 1800)
}

// 原站校验：请选择藏品 → 金额与支付方式齐 → batchCreateOrder({...form, payType, collectionId}) → order/detail?type=1
async function onSubmit() {
  if (!route.query.id) return showToast('请选择藏品')
  if (!canBuy.value) return
  const orderNo = await orderApi.batchCreateOrder({ ...form, payType: paySelected.value[0], collectionId: route.query.id })
  router.push(`/pages/order/detail?id=${orderNo}&type=1`)
}
</script>

<style scoped>
.cpage { height: 100vh; background: #f6f6f6; display: flex; flex-direction: column; }
.flex { display: flex; }
.flex-direction { flex-direction: column; }
.align-center { align-items: center; }
.justify-center { justify-content: center; }
.flex-sub { flex: 1; min-width: 0; }
.bg-root { background-color: #f6f6f6; }
.bg-white { background-color: #fff; }
.bg-primary { background-color: #6a21ae; }
.bg-grey { background-color: #a5a6a8; }
.text-grey { color: #969799; }
.text-xs { font-size: 0.6875rem; }
.text-lx { font-size: 1.25rem; }
.text-medium { font-weight: 500; }
.text-number { font-size: 1.25rem; }
.weight-xm { font-weight: 600; }
.weight-xs { font-weight: 500; }
.nav { position: relative; height: 2.75rem; display: flex; align-items: center; justify-content: center; margin-bottom: 0; flex-shrink: 0; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.nav-title { font-size: 1rem; font-weight: 500; color: #1e1e1e; }
.mbatch-detail { box-sizing: border-box; padding: 0 0.90625rem; }
.batch-top { margin-top: 0.75rem; padding: 1.0625rem 1rem 0.46875rem; margin-bottom: 0.53125rem; }
.batch-mid { margin-bottom: 0.53125rem; padding: 1rem; border-radius: 0.6875rem; }
.batch-mid_label { margin-bottom: 0.75rem; }
.batch-mid_title { font-size: 1rem; color: #333; margin-bottom: 0.15625rem; }
.batch-mid_unit { margin-right: 0.3125rem; color: #1e1e1e; }
.batch-mid_input { font-size: 1.25rem; line-height: 1.5625rem; }
.batch-mid_input input { font-size: 1.25rem; color: #1e1e1e; }
.foot { padding: 0.625rem 0.90625rem calc(0.625rem + env(safe-area-inset-bottom)); background: #fff; }
.foot-btn { height: 2.96875rem; text-align: center; border-radius: 2.96875rem; font-size: 1.0625rem; font-weight: 500; color: #fff; cursor: pointer; }
.foot-btn_main { line-height: 1.09375rem; font-size: 1rem; }
.foot-btn_sub { line-height: 1.09375rem; }
.mbatch-toast { position: fixed; left: 50%; bottom: 20%; transform: translateX(-50%); background: rgba(0, 0, 0, 0.75); color: #fff; font-size: 0.8125rem; padding: 0.5rem 0.9375rem; border-radius: 0.375rem; z-index: 1000; white-space: nowrap; }
</style>

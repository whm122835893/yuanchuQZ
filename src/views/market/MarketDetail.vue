<template>
  <!-- 原站 pages/market/detail：复用 DetailCard（index.DlECEYCL.js）+ bottom 价格条 + 支付方式底部弹窗 -->
  <DetailCard :data="info" :show-bottom="Boolean(info.price)" @follow="onFollow">
    <template #bottom>
      <div class="flex align-center detail-foot">
        <div class="detail-price_blk">
          <div class="detail-price text-medium">￥{{ info.price || 0 }}</div>
          <div class="flex align-center detail-price_link" @click="goList">
            市场列表
            <svg viewBox="0 0 6 10" width="6" height="9" style="margin-left: 2px"><path d="M1 1l4 4-4 4" fill="none" stroke="#1e1e1e" stroke-width="1.2" stroke-linecap="round"/></svg>
          </div>
        </div>
        <div class="foot-btn flex-sub flex align-center justify-center" :class="btnClass" @click="onBuy">{{ btnText }}</div>
      </div>
    </template>
  </DetailCard>

  <!-- 支付方式底部弹窗（原站 z-popup position=bottom round） -->
  <div v-if="showPay" class="pay-mask" @click.self="showPay = false">
    <div class="pay-sheet">
      <div class="pay-sheet_body">
        <PayAccounts v-model:selected="paySelected" radio title="请选择支付方式" />
      </div>
      <div class="pay-sheet_foot">
        <div class="foot-btn full flex align-center justify-center" :class="paySelected.length ? 'bg-primary' : 'bg-grey'" @click="onSubmit">立即购买</div>
      </div>
    </div>
  </div>

  <div v-if="toast" class="m-detail-toast">{{ toast }}</div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DetailCard from '@/components/DetailCard.vue'
import PayAccounts from '@/components/PayAccounts.vue'
import { marketApi } from '@/api/market'
import { orderApi } from '@/api/order'
import { payApi } from '@/api/pay'
import { getUser } from '@/api/user'

const route = useRoute()
const router = useRouter()
const info = ref({})
const showPay = ref(false)
const paySelected = ref([])
const toast = ref('')
let toastTimer = null
function showToast(msg) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 1800)
}

// 原站 $：panicRole（内部角色）影响按钮文案与颜色
const panic = computed(() => Boolean(getUser()?.panicRole))

// 原站按钮逻辑：status>=3 已下架（panic→red）/ 2 锁单中（panic→抢付中 red）/ 1 立即购买（primary）
const btnText = computed(() => (info.value.status >= 3 ? '已下架' : info.value.status === 2 ? (panic.value ? '抢付中' : '锁单中') : '立即购买'))
const btnClass = computed(() => {
  if (info.value.status > 1) return panic.value ? 'bg-red' : 'bg-grey'
  return 'bg-primary'
})

async function load() {
  info.value = await marketApi.detail({ id: route.query.id }).catch(() => ({}))
}

// follow 接口字段为 collectionId，值为路由 id（原站 k/z({collectionId: q.value})）
async function onFollow() {
  const api = info.value.follow ? payApi.unfollow : payApi.follow
  const data = await api({ collectionId: route.query.id })
  if (data) info.value.follow = !info.value.follow
}

function goList() {
  router.replace(`/pages/market/list?id=${info.value.collectionId}`)
}

// 原站 A()：status===1 或 panicRole 才弹支付方式
function onBuy() {
  if (Number(info.value.status) === 1 || panic.value) showPay.value = true
}

// 原站提交：quickCreateOrder({marketId, payType}) → order/detail?type=1
async function onSubmit() {
  if (!paySelected.value.length) return
  const orderNo = await orderApi.quickCreateOrder({ marketId: route.query.id, payType: paySelected.value[0] })
  showPay.value = false
  router.push(`/pages/order/detail?id=${orderNo}&type=1`)
}

load()
// 路由复用（仅 query.id 变化）时重新加载
watch(() => route.query.id, () => {
  showPay.value = false
  paySelected.value = []
  load()
})
</script>

<style scoped>
.flex { display: flex; }
.flex-sub { flex: 1; min-width: 0; }
.align-center { align-items: center; }
.justify-center { justify-content: center; }
.text-medium { font-weight: 500; }
.detail-foot { width: 100%; }
.detail-price_blk { margin-right: 2.1875rem; flex-shrink: 0; cursor: pointer; }
.detail-price { font-size: 1.25rem; color: #f23e38; margin-bottom: 0.1875rem; line-height: 1.25rem; }
.detail-price_link { font-size: 0.875rem; color: #1e1e1e; }
.foot-btn { height: 2.96875rem; line-height: 2.96875rem; text-align: center; border-radius: 2.96875rem; font-size: 1.0625rem; font-weight: 500; color: #fff; }
.bg-primary { background-color: #6a21ae; }
.bg-grey { background-color: #a5a6a8; }
.bg-red { background-color: #f23e38; }
.pay-mask { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); z-index: 999; display: flex; align-items: flex-end; }
.pay-sheet { width: 100%; background: #f6f6f6; border-radius: 0.6875rem 0.6875rem 0 0; display: flex; flex-direction: column; justify-content: space-between; }
.pay-sheet_body { padding: 0.625rem; }
.pay-sheet_foot { padding: 0.625rem 0.90625rem calc(0.625rem + env(safe-area-inset-bottom)); }
.foot-btn.full { width: 100%; }
.m-detail-toast { position: fixed; left: 50%; bottom: 20%; transform: translateX(-50%); background: rgba(0, 0, 0, 0.75); color: #fff; font-size: 0.8125rem; padding: 0.5rem 0.9375rem; border-radius: 0.375rem; z-index: 1000; white-space: nowrap; }
</style>

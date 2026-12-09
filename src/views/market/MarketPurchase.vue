<template>
  <div class="cpage flex flex-direction">
    <div class="nav bg-white">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="nav-title">求购</div>
    </div>

    <div class="cpage-scroll flex-sub overflow-scroll">
      <!-- 藏品 + 求购价格（原站 purchase-info data-v-b5fb6cfd） -->
      <div class="purchase-info bg-white">
        <div class="flex purchase-top">
          <img class="purchase-pic" :src="info.resourceUrl || '/static/images/common/noData.png'" alt="" />
          <div class="flex-sub purchase-top_rt">
            <div class="purchase-name text-cut">{{ info.name }}</div>
            <div class="text-grey purchase-number">当前最高求购价￥{{ info.limitUp ? '--' : fmt(info.marketMinPrice || 0) }}</div>
          </div>
        </div>
        <div class="flex align-center purchase-bot_input">
          <span class="purchase-unit">￥</span>
          <input v-model="price" type="digit" placeholder="不得低于2元" class="flex-sub purchase-input" />
        </div>
      </div>

      <!-- 求购数量 + 支付方式（原站 z-stepper button-size 55rpx + pay radio） -->
      <div class="purchase-step bg-white">
        <div class="flex justify-between align-center">
          <div class="purchase-title">求购数量</div>
          <div class="stepper flex align-center text-medium">
            <div class="stepper-btn minus flex align-center justify-center" :class="{ disabled: count <= 1 }" @click="count > 1 && count--">
              <span class="stepper-bar" />
            </div>
            <input v-model="count" type="number" class="stepper-input" />
            <div class="stepper-btn plus flex align-center justify-center" @click="count++">
              <span class="stepper-bar" /><span class="stepper-bar v" />
            </div>
          </div>
        </div>
        <PayAccounts v-model:selected="paySelected" title="支付方式" radio class="purchase-step_pay" />
      </div>

      <!-- 求购说明（原文四条） -->
      <div class="purchase-tip bg-white">
        <div class="purchase-title">求购说明</div>
        <div class="text-grey">
          <div>1.如果自发起求购订单后，一周内没有成交，将会退款。</div>
          <div>2.预付成功后，可在"我的 - 求购订单"中取消订单。</div>
          <div>3.成交顺序以发起求购成功的时间，顺序成交。</div>
          <div>4.求购期间成交，无法撤销。</div>
        </div>
      </div>
    </div>

    <!-- 底部：合计 + 预付（选中支付方式才亮主色，原站 bg-primary / bg-primary_half） -->
    <div class="cpage-foot bg-white flex justify-between align-center">
      <div class="purchase-sum weight-xl">￥{{ fmt(total) }}</div>
      <div class="purchase-btn foot-btn" :class="paySelected.length && Number(price) ? 'bg-primary' : 'bg-primary_half'" @click="submit"> 预付 </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { payApi } from '@/api/pay'
import PayAccounts from '@/components/PayAccounts.vue'

const route = useRoute()
const router = useRouter()

const info = ref({})
const price = ref('')
const count = ref(1)
const paySelected = ref([])

const total = computed(() => Number(((Number(price.value) || 0) * (Number(count.value) || 0)).toFixed(2)))

function fmt(n) {
  return String(n)
}

function showToast(text) {
  const el = document.createElement('div')
  el.textContent = text
  el.style.cssText = 'position:fixed;top:40%;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.7);color:#fff;font-size:.8125rem;padding:.5rem .75rem;border-radius:.5rem;z-index:999;white-space:nowrap;'
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 1800)
}

async function load() {
  const data = await payApi.wantToBuyDetail(route.query.id || 823)
  if (data) info.value = data
}

// 原站 A()：校验 → POST /api/orders/createWantToBuyOrder → navigateTo order/detail?type=0
async function submit() {
  if (!price.value) return showToast('价格不能为空')
  if (!paySelected.value.length) return showToast('支付方式不能为空')
  const data = await payApi.createWantToBuyOrder({ count: Number(count.value), price: Number(price.value), payType: paySelected.value[0], collectionId: route.query.id || 823 })
  if (data && data.orderNo) router.push(`/pages/order/detail?id=${data.orderNo}&type=0`)
}

onMounted(load)
</script>

<style scoped>
.cpage { height: 100vh; background: #f6f6f6; display: flex; flex-direction: column; }
.flex { display: flex; }
.flex-direction { flex-direction: column; }
.align-center { align-items: center; }
.justify-between { justify-content: space-between; }

.nav { position: relative; height: 2.75rem; display: flex; align-items: center; justify-content: center; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.nav-title { font-size: 1rem; font-weight: 500; color: #1e1e1e; }

.cpage-scroll { padding: 0 0.90625rem; overflow: hidden; }
.bg-white { background: #fff; }
.bg-primary { background-color: #6a21ae; }
.bg-primary_half { background: #b490d6; }
.text-grey { color: #969799; }
.text-medium { font-weight: 500; }
.text-cut { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.flex { display: flex; }
.align-center { align-items: center; }
.justify-between { justify-content: space-between; }
.justify-center { justify-content: center; }
.weight-xl { font-weight: 700; }
.flex-sub { flex: 1; min-width: 0; }

/* 藏品卡（原站 purchase-info > purchase-top） */
.purchase-info { border-radius: 0.5rem; padding-bottom: 0.75rem; }
.purchase-top { margin: 0.75rem 0.75rem 0.75rem; }
.purchase-pic { width: 3.5625rem; height: 3.5625rem; border-radius: 0.5625rem; object-fit: cover; }
.purchase-top_rt { margin-left: 0.75rem; justify-content: center; }
.purchase-name { font-size: 0.90625rem; line-height: 1.71875rem; margin-bottom: 0.3125rem; font-weight: 500; color: #323233; }
.purchase-number { font-size: 0.75rem; }
.purchase-bot_input { width: auto; margin: 0 0.75rem 0; height: 2.71875rem; background: #f5f5f5; padding: 0 0.90625rem; border-radius: 0.4375rem; }
.purchase-unit { margin-right: 0.3125rem; color: #1d2129; font-weight: 500; font-size: 1.0625rem; }
.purchase-input { height: 100%; font-size: 0.875rem; }

/* 数量 + 支付方式（原站 purchase-step） */
.purchase-step { margin-top: 0.75rem; margin-bottom: 0.53125rem; padding: 0.90625rem; border-radius: 0.5rem; }
.purchase-title { font-size: 0.9375rem; color: #2e2e2e; margin-bottom: 0.46875rem; font-family: "HarmonyOS MEDIUM", "PingFang SC", sans-serif; font-weight: 500; }
.stepper-btn { width: 1.71875rem; height: 1.71875rem; border-radius: 50%; background: #f5f5f5; position: relative; cursor: pointer; }
.stepper-btn.minus { background-color: #fbfbfb; }
.stepper-btn.disabled .stepper-bar { background: #a4a6a9; }
.stepper-bar { width: 0.5625rem; height: 0.0625rem; background: #1d2129; border-radius: 0.0625rem; }
.stepper-bar.v { position: absolute; width: 0.0625rem; height: 0.5625rem; }
.stepper-input { width: 2.125rem; text-align: center; font-weight: 500; font-size: 0.9375rem; }
.purchase-step_pay { margin-top: 0.75rem; }

/* 求购说明（原站 purchase-tip） */
.purchase-tip { padding: 0.90625rem; border-radius: 0.5rem; color: #aaa; line-height: 1.25rem; font-size: 0.8125rem; }
.purchase-tip .text-grey > div { margin-bottom: 0.25rem; }
.purchase-tip .text-grey { color: #aaa; }

/* 底部（原站 foot justify-between bg-white + purchase-btn） */
.cpage-foot { padding: 0.625rem 0.90625rem calc(0.625rem + env(safe-area-inset-bottom)); }
.purchase-sum { font-size: 1.0625rem; }
.foot-btn { height: 2.96875rem; line-height: 2.96875rem; text-align: center; border-radius: 2.96875rem; font-size: 1.0625rem; font-weight: 500; color: #fff; cursor: pointer; }
.purchase-btn { width: 12.03125rem; cursor: pointer; }
</style>

<template>
  <div class="cpage flex flex-direction">
    <div class="nav bg-white">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="nav-title">出售</div>
    </div>

    <div class="purchase-detail flex-sub overflow-hidden">
      <!-- 藏品卡（原站 sell purchase-top data-v-f305ba77：图 84rpx radius 17rpx，选中后显示 #编号/发行量） -->
      <div class="purchase-top bg-white flex align-center">
        <img class="purchase-top_image" :src="info.resourceUrl || '/static/images/common/noData.png'" alt="" />
        <div class="flex-sub purchase-top_rt">
          <div class="purchase-top_name text-medium">{{ info.name }}</div>
          <div v-if="selectedItem" class="text-grey purchase-no">#{{ selectedItem.collectionNo }}/{{ info.publishCount }}</div>
        </div>
        <svg class="purchase-arrow" viewBox="0 0 10 16" width="10" height="15" @click="pickerShow = !pickerShow"><path d="M1.5 1l7 7-7 7" fill="none" stroke="#1e1e1e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>

      <!-- 收款账户（原站 pay 组件） -->
      <PayAccounts v-model:selected="paySelected" class="sell-pay" />

      <!-- 求购价格（原站 purchase-tip） -->
      <div class="purchase-tip bg-white flex justify-between align-center">
        <div>求购价格</div>
        <div class="purchase-top_price"> ￥{{ fmt(info.price || 0) }}</div>
      </div>
    </div>

    <!-- 底部：出售（选藏品+收款账户 → bg-primary，否则 bg-grey） -->
    <div class="foot">
      <div class="foot-btn full flex align-center justify-center" :class="selectedItem && paySelected.length ? 'bg-primary' : 'bg-grey'" @click="submit">
        {{ submitting ? '出售中…' : ' 出售 ' }}
      </div>
    </div>

    <!-- 藏品选择弹窗（原站 product 组件，点击 right-big 图标开关） -->
    <ProductPicker
      v-model:show="pickerShow"
      :product-id="info.collectionId"
      :product-name="info.name"
      :product-image="info.resourceUrl"
      :selected="selectedIds"
      @item-click="onPick"
    />

    <!-- 安全密码弹窗（原站 safe 组件，confirm → sellerForWantToBuyOrder） -->
    <SafePassword v-model:show="pwdShow" @confirm="onPwd" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { payApi, MY_COLLECTION_ITEMS } from '@/api/pay'
import { MARKET_ITEMS, MARKET_WANTBUY_ITEMS } from '@/api/marketData'
import PayAccounts from '@/components/PayAccounts.vue'
import SafePassword from '@/components/SafePassword.vue'
import ProductPicker from '@/components/ProductPicker.vue'

const route = useRoute()
const router = useRouter()

const info = ref({})
const paySelected = ref([])
const pickerShow = ref(false)
const pwdShow = ref(false)
const submitting = ref(false)

// 原站入口：市场列表求购 tab 挂单行 → store.collection = {...藏品, ...行}，navigateTo sell?id={求购单id}
// 此处按 id 从 mock 还原等价数据（求购单 price + 藏品信息）
const row = MARKET_WANTBUY_ITEMS.find((i) => i.id === Number(route.query.id)) || MARKET_WANTBUY_ITEMS[0] || {}
const col = MARKET_ITEMS.find((i) => i.id === Number(row.collectionId)) || {}
// 原站 store.collection = {...藏品信息, ...求购单行}，含 collectionId/price；此处等价构造
info.value = { ...col, collectionId: col.id, price: row.price }

const selectedItem = ref(null)
const selectedIds = computed(() => (selectedItem.value ? [selectedItem.value.collectionItemId] : []))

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

// 原站 Y(e)：单选持有明细（选中显示 #编号/发行量）
function onPick(it) {
  if (selectedIds.value.indexOf(it.collectionItemId) > -1) {
    selectedItem.value = null
  } else {
    selectedItem.value = it
  }
}

// 原站 X(e)：校验 → POST /api/orders/sellerForWantToBuyOrder → toast 出售成功 → 2s navigateBack
function submit() {
  if (!selectedItem.value) return showToast('请选择出售的藏品')
  if (!paySelected.value.length) return showToast('请选择收款账户')
  pwdShow.value = true
}

async function onPwd(password) {
  if (submitting.value) return
  submitting.value = true
  const data = await payApi.sellerForWantToBuyOrder({ id: Number(route.query.id), password, collectionItemId: selectedItem.value.collectionItemId })
  submitting.value = false
  if (data) {
    pwdShow.value = false
    showToast('出售成功')
    setTimeout(() => router.back(), 2000)
  }
}
</script>

<style scoped>
.cpage { height: 100vh; background: #f6f6f6; display: flex; flex-direction: column; }
.flex { display: flex; }
.flex-direction { flex-direction: column; }
.flex-sub { flex: 1; min-width: 0; }
.align-center { align-items: center; }
.justify-between { justify-content: space-between; }
.justify-center { justify-content: center; }
.text-grey { color: #969799; }
.text-medium { font-weight: 500; }
.bg-white { background: #fff; }
.bg-primary { background-color: #6a21ae; }
.bg-grey { background-color: #a5a6a8; }

.nav { position: relative; height: 2.75rem; display: flex; align-items: center; justify-content: center; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.nav-title { font-size: 1rem; font-weight: 500; color: #1e1e1e; }

/* 藏品卡（原站 sell-tWCS5pXc.css data-v-f305ba77） */
.purchase-detail { box-sizing: border-box; padding: 0 0.90625rem; overflow-y: auto; }
.purchase-top { margin-top: 0.75rem; padding: 1.25rem; font-size: 0.8125rem; border-radius: 0.5rem; cursor: pointer; }
.purchase-top_image { width: 2.625rem; height: 2.625rem; border-radius: 0.53125rem; object-fit: cover; flex-shrink: 0; }
.purchase-top_rt { padding-top: 0.21875rem; margin-left: 0.75rem; }
.purchase-top_name { font-size: 0.90625rem; margin-bottom: auto; color: #1e1e1e; }
.purchase-no { margin-top: 0.375rem; font-size: 0.75rem; }
.purchase-arrow { flex-shrink: 0; cursor: pointer; }
.sell-pay { padding-bottom: 0.625rem; }

/* 求购价格条（原站 purchase-tip） */
.purchase-tip { margin-top: 0.75rem; padding: 0.90625rem; color: #666; font-size: 0.90625rem; line-height: 1.25rem; border-radius: 0.5rem; }
.purchase-top_price { font-size: 0.9375rem; font-weight: 600; color: #1e1e1e; }

/* 底部按钮（原站 foot-btn full flex align-center justify-center） */
.foot { padding: 0.625rem 0.90625rem calc(0.625rem + env(safe-area-inset-bottom)); }
.foot-btn { height: 2.96875rem; line-height: 2.96875rem; text-align: center; border-radius: 2.96875rem; font-size: 1.0625rem; font-weight: 500; color: #fff; cursor: pointer; }
.foot-btn.full { width: 100%; }
</style>

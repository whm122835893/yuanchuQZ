<template>
  <div class="cpage flex flex-direction">
    <div class="nav bg-white">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="nav-title">委托</div>
    </div>

    <div class="purchase-detail flex-sub overflow-hidden">
      <!-- 藏品卡（原站 entrust purchase-top data-v-85eaffbd：图 115rpx radius 17rpx + 拥有数量） -->
      <div class="purchase-top bg-white">
        <div class="flex">
          <img class="purchase-top_image" :src="info.resourceUrl || '/static/images/common/noData.png'" alt="" />
          <div class="flex-sub flex flex-direction purchase-top_rt text-medium">
            <div class="purchase-top_name">{{ info.name }}</div>
            <div class="text-grey flex align-center">
              <span>拥有数量</span>
              <span class="text-primary">{{ ownCount }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 委托价格（原站 purchase-bot：输入行 + 右侧建议出价） -->
      <div class="purchase-bot bg-white">
        <div class="purchase-title">委托价格</div>
        <div class="flex purchase-bot_input align-center">
          <span class="purchase-bot_unit">￥</span>
          <input v-model="price" type="digit" placeholder="输入价格" class="flex-sub purchase-input" />
          <span class="text-grey">建议出价<span class="text-primary price-mid">￥{{ fmt(info.marketMinPrice || 0) }}</span></span>
        </div>
      </div>

      <!-- 委托数量（原站 purchase-step：z-stepper 55rpx，minus 底 #fbfbfb） -->
      <div class="purchase-step bg-white flex justify-between align-center">
        <div class="purchase-title step-title">委托数量</div>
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

      <!-- 支付方式（原站 pay 组件 radio） -->
      <PayAccounts v-model:selected="paySelected" title="支付方式" radio />

      <!-- 购买须知（原站 entrust purchase-tip：单段长文，#aaa） -->
      <div class="purchase-tip bg-white">
        <div class="purchase-title">购买须知</div>
        <div class="tip-body">数字文创藏品为虚拟数字商品，而非实物，仅限年满18周岁的中国大陆实名认证用户购买。数字文创藏品的版权由发行方和原创者拥有，除另行获得版权拥有者书面同意外，用户不得将数字文创藏品用于任何商业用途。本商品一经售出，不支持退换。请勿对数字文创藏品进行炒卖、场外交易、欺诈或以任何其他非法方式进行使用。</div>
      </div>
    </div>

    <!-- 底部：总计 + 开始委托（有价格 → bg-primary，否则 bg-grey） -->
    <div class="foot flex justify-between align-center">
      <div class="purchase-sum">总计<span class="text-primary">￥{{ fmt(total) }}</span></div>
      <div class="purchase-btn foot-btn flex align-center justify-center" :class="price ? 'bg-primary' : 'bg-grey'" @click="submit">
        {{ submitting ? '委托中…' : ' 开始委托 ' }}
      </div>
    </div>

    <!-- 安全密码弹窗（原站 entrust 不弹密码，直接提交——保持原站一致） -->
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { payApi } from '@/api/pay'
import PayAccounts from '@/components/PayAccounts.vue'

const route = useRoute()
const router = useRouter()

const info = ref({})
const price = ref('')
const count = ref(1)
const paySelected = ref([])
const submitting = ref(false)

const ownCount = computed(() => info.value.ownCount || 0)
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

// 原站 onLoad：GET /api/orders/wantToBuyDetail?collectionId= → {ownCount, marketMinPrice}
async function load() {
  const data = await payApi.wantToBuyDetail(route.query.id || 823)
  if (data) info.value = data
}

// 原站提交：校验价格 → POST /api/orders/createCommissionedOrder → navigateTo order/detail?type=0
// 注意：原站委托页不弹安全密码，直接提交
async function submit() {
  if (!price.value) return showToast('价格不能为空')
  if (submitting.value) return
  submitting.value = true
  const data = await payApi.createCommissionedOrder({ count: Number(count.value), price: Number(price.value), collectionId: Number(route.query.id || 823), payType: paySelected.value[0] })
  submitting.value = false
  if (data && data.orderNo) router.push(`/pages/order/detail?id=${data.orderNo}&type=0`)
}

onMounted(load)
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
.text-primary { color: #6a21ae; }
.text-medium { font-weight: 500; }
.bg-white { background: #fff; }
.bg-primary { background-color: #6a21ae; }
.bg-grey { background-color: #a5a6a8; }

.nav { position: relative; height: 2.75rem; display: flex; align-items: center; justify-content: center; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.nav-title { font-size: 1rem; font-weight: 500; color: #1e1e1e; }

/* 藏品卡（原站 entrust-Bw8dLRba.css data-v-85eaffbd） */
.purchase-detail { padding: 0 0.90625rem; box-sizing: border-box; overflow-y: auto; }
.purchase-top { margin-top: 0.75rem; margin-bottom: 0.75rem; padding: 0.75rem; border-radius: 0.5rem; }
.purchase-top_image { width: 3.59375rem; height: 3.59375rem; border-radius: 0.53125rem; object-fit: cover; flex-shrink: 0; }
.purchase-top_rt { margin-left: 0.75rem; }
.purchase-top_name { font-size: 0.90625rem; line-height: 1.71875rem; margin-bottom: 0.3125rem; color: #1e1e1e; }
.purchase-top .text-primary { margin-left: 0.3125rem; }

/* 委托价格（原站 purchase-bot） */
.purchase-bot { margin-top: 0.75rem; padding: 0.90625rem; border-radius: 0.5rem; }
.purchase-title { font-size: 0.9375rem; color: #2e2e2e; margin-bottom: 0.46875rem; font-family: "HarmonyOS MEDIUM", "PingFang SC", sans-serif; font-weight: 500; }
.purchase-bot_input { width: 100%; height: 2.71875rem; background: #f5f5f5; padding: 0 0.90625rem; border-radius: 0.4375rem; box-sizing: border-box; }
.purchase-bot_unit { margin-right: 0.3125rem; font-size: 1.0625rem; color: #1d2129; font-weight: 500; }
.purchase-input { height: 100%; font-size: 0.875rem; min-width: 0; }
.price-mid { font-weight: 500; }

/* 委托数量（原站 purchase-step） */
.purchase-step { padding: 0.90625rem; margin-bottom: 0.53125rem; border-radius: 0.5rem; }
.step-title { margin-bottom: 0; }
.stepper-btn { width: 1.71875rem; height: 1.71875rem; border-radius: 50%; background: #f5f5f5; position: relative; cursor: pointer; }
.stepper-btn.minus { background-color: #fbfbfb; }
.stepper-btn.disabled .stepper-bar { background: #a4a6a9; }
.stepper-bar { width: 0.5625rem; height: 0.0625rem; background: #1d2129; border-radius: 0.0625rem; }
.stepper-bar.v { position: absolute; width: 0.0625rem; height: 0.5625rem; }
.stepper-input { width: 2.125rem; text-align: center; font-weight: 500; font-size: 0.9375rem; }

/* 购买须知（原站 entrust purchase-tip：#aaa 单段） */
.purchase-tip { padding: 0.90625rem; color: #aaa; line-height: 1.25rem; border-radius: 0.5rem; margin-bottom: 0.53125rem; }
.tip-body { font-size: 0.875rem; }

/* 底部（原站 foot justify-between + purchase-btn 12.03125rem） */
.foot { padding: 0.625rem 0.90625rem calc(0.625rem + env(safe-area-inset-bottom)); }
.purchase-sum { font-size: 1.0625rem; }
.purchase-sum .text-primary { margin-left: 0.15625rem; font-size: 0.96875rem; }
.foot-btn { height: 2.96875rem; line-height: 2.96875rem; text-align: center; border-radius: 2.96875rem; font-size: 1.0625rem; font-weight: 500; color: #fff; cursor: pointer; }
.purchase-btn { width: 12.03125rem; }
</style>

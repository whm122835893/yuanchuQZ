<template>
  <div class="cpage flex flex-direction">
    <div class="nav bg-white">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="nav-title">寄售</div>
    </div>

    <div class="cpage-scroll flex-sub overflow-scroll">
      <!-- 顶部：藏品 + 设置售价（原站 consign-top data-v-21272da7） -->
      <div class="consign-top bg-white">
        <div class="flex">
          <img class="consign-pic" :src="info.imageUrl || '/static/images/common/noData.png'" alt="" />
          <div class="flex-sub consign-top_rt">
            <div class="consign-name text-cut">{{ info.collectionName }}</div>
            <div v-if="info.collectionNo" class="text-grey consign-no">#{{ info.collectionNo }}/{{ info.publishCount }}</div>
          </div>
        </div>
        <div class="flex align-center consign-top_label">
          <div class="consign-title">设置售价</div>
        </div>
        <div class="flex align-center consign-top_input">
          <span class="consign-unit">￥</span>
          <input v-model="price" type="digit" placeholder="请输入售价" class="flex-sub consign-input" />
        </div>
      </div>

      <!-- 收款账户（原站 pay 组件） -->
      <PayAccounts v-model:selected="paySelected" class="cpage-mid" />

      <!-- 预计收益：服务费 = 售价 × 费率（/web/user/getFee = 0.06） -->
      <div class="consign-mid bg-white">
        <div class="consign-title">预计收益</div>
        <div class="flex justify-between consign-mid_cell">
          <span class="text-grey">综合服务费({{ Math.round(charge * 100) }}%)</span>
          <span class="text-primary weight-xm">￥{{ fmt(fee) }}</span>
        </div>
        <div class="flex justify-between consign-mid_cell">
          <span class="text-grey">预计收入</span>
          <span class="weight-xm">￥{{ fmt(income) }}</span>
        </div>
      </div>

      <!-- 寄售须知（原文四条，第二条 5% 为原站文案原样保留） -->
      <div class="consign-tip bg-white text-xs">
        <div class="consign-title">寄售须知</div>
        <div> 1. 商品未经购买前，可取消上架,取消挂单后三分钟禁止挂单。一经购买，无法取消上架。 </div>
        <div> 2. 您将获得除综合服务费(5%)之外的所有售卖收入。 </div>
        <div> 3. 商品出售成功后，售卖收入将默认进入钱包余额，钱包所有功能由第三方支付公司提供服务。如未开通钱包服务，售卖收入将会进入已绑定的银行卡。 </div>
        <div>4.商品出售的增值收入部分，请自行申报个人所得税。</div>
      </div>
    </div>

    <!-- 底部上架：有售价且选了收款账户 → 主色，否则灰（原站 bg-primary/bg-grey） -->
    <div class="cpage-foot">
      <div class="foot-btn full" :class="canSubmit ? 'bg-primary' : 'bg-grey'" @click="submit"> 上架</div>
    </div>

    <!-- 安全密码弹窗（原站 safe 组件，6 位自动提交 POST /web/collection/consignment） -->
    <SafePassword v-model:show="pwdShow" @confirm="onPwd" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { payApi } from '@/api/pay'
import PayAccounts from '@/components/PayAccounts.vue'
import SafePassword from '@/components/SafePassword.vue'

const route = useRoute()
const router = useRouter()

const info = ref({})
const price = ref('')
const charge = ref(0) // 综合服务费率 0.06
const paySelected = ref([])
const pwdShow = ref(false)
let backTimer = null

const fee = computed(() => Number(((Number(price.value) || 0) * (charge.value || 0)).toFixed(2)))
const income = computed(() => Number((((Number(price.value) || 0) - fee.value)).toFixed(2)))
const canSubmit = computed(() => Boolean(price.value && paySelected.value.length))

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
  try {
    const [feeVal, detail] = await Promise.all([payApi.getFee(), payApi.collectionDetail(route.query.id || 823)])
    charge.value = feeVal || 0
    if (detail) info.value = detail
  } catch (e) {
    // 原站：无权限查询（未登录/非持有藏品）时接口返回 1013/500，页面留空
  }
}

// 原站 H()：有售价且选了收款账户才弹安全密码（否则无反应）
function submit() {
  pwdShow.value = Boolean(price.value && paySelected.value.length)
}

// 原站 P(password)：POST /web/collection/consignment → 成功 toast「寄售成功」→ 2s 后返回
async function onPwd(password) {
  pwdShow.value = false
  try {
    await payApi.consignment({ price: Number(price.value), password, payType: paySelected.value[0], collectionItemId: route.query.id || 823 })
    showToast('寄售成功')
    backTimer = setTimeout(() => router.back(), 2000)
  } catch (e) {
    showToast(e.msg || '寄售失败')
  }
}

onMounted(load)
onUnmounted(() => backTimer && clearTimeout(backTimer))
</script>

<style scoped>
.cpage { height: 100vh; background: #f6f6f6; display: flex; flex-direction: column; }
.flex { display: flex; }
.flex-direction { flex-direction: column; }
.align-center { align-items: center; }
.justify-between { justify-content: space-between; }
.flex-sub { flex: 1; min-width: 0; }

.nav { position: relative; height: 2.75rem; display: flex; align-items: center; justify-content: center; margin-bottom: 0.625rem; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.nav-title { font-size: 1rem; font-weight: 500; color: #1e1e1e; }

.cpage-scroll { padding: 0 0.90625rem; }
.bg-white { background: #fff; }
.bg-primary { background-color: #6a21ae; }
.bg-grey { background-color: #a5a6a8; }
.text-grey { color: #969799; }
.text-primary { color: #6a21ae; }
.text-xs { font-size: 0.75rem; }
.text-cut { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.weight-xm { font-weight: 600; }
.flex-sub { flex: 1; min-width: 0; }

/* 顶部卡（原站 consign-top） */
.consign-top { padding: 0.90625rem; border-radius: 0.5rem; }
.consign-pic { width: 3.59375rem; height: 3.59375rem; border-radius: 0.625rem; object-fit: cover; }
.consign-top_rt { margin-left: 0.875rem; padding-top: 0.46875rem; }
.consign-name { font-size: 0.90625rem; font-weight: 500; color: #323233; }
.consign-no { font-size: 0.75rem; margin: 0.3125rem 0; }
.consign-top_label { margin-top: 1.09375rem; margin-bottom: 0.625rem; }
.consign-title { font-size: 1rem; color: #2e2e2e; font-family: "HarmonyOS MEDIUM", "PingFang SC", sans-serif; font-weight: 500; margin-bottom: 0.46875rem; }
.consign-top_input { height: 2.5rem; background: #f5f5f5; padding: 0 0.6875rem; border-radius: 0.3125rem; }
.consign-unit { font-size: 1.4375rem; margin-right: 0.3125rem; color: #1d2129; font-weight: 500; }
.consign-input { height: 100%; font-size: 0.875rem; }

.cpage-mid { margin-top: 0.53125rem; }

/* 预计收益（原站 consign-mid） */
.consign-mid { margin: 0.53125rem 0; padding: 0.90625rem; border-radius: 0.5rem; }
.consign-mid_cell { margin-top: 0.875rem; font-size: 0.875rem; }

/* 寄售须知（原站 consign-tip） */
.consign-tip { padding: 0.90625rem; border-radius: 0.5rem; color: #666; line-height: 1.09375rem; }
.consign-tip > div { margin-bottom: 0.3125rem; }

/* 底部按钮（原站 foot-btn full） */
.cpage-foot { padding: 0.625rem 0.90625rem calc(0.625rem + env(safe-area-inset-bottom)); }
.foot-btn { height: 2.96875rem; line-height: 2.96875rem; text-align: center; border-radius: 2.96875rem; font-size: 1.0625rem; font-weight: 500; color: #fff; cursor: pointer; }
.foot-btn.full { width: 100%; }
</style>

<template>
  <div class="odetail-page">
    <div class="nav">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="nav-title">订单详情</div>
    </div>

    <div class="odetail-scroll">
      <!-- 状态区（原站 .detail-status data-v-d87318c5）：字 1.59375rem，色 1待付款#999 / 2购买成功#1B52F8 / 其他#F23E38 -->
      <div class="detail-status">
        <div class="odetail-status_text" :style="{ color: statusColor }">{{ statusText }}</div>
        <div v-if="info.status < 3" class="detail-status_desc bg-white flex align-center text-grey">
          <template v-if="info.status === 1">
            <span>支付剩余</span>
            <span class="count-down">{{ countdown }}</span>
          </template>
          <template v-else>藏品预计1-10分钟转入</template>
        </div>
      </div>

      <!-- 藏品卡：图 136rpx radius 17rpx + 名称/#编号/￥ -->
      <div class="detail-top bg-white radius-xs flex align-center">
        <img class="odetail-pic" :src="info.imageUrl" alt="" />
        <div class="flex-sub height-full odetail-top_info">
          <div class="odetail-name text-cut">{{ info.collectionName }}</div>
          <div class="text-grey odetail-code">#{{ info.collectionNos || info.subCount }}</div>
          <div class="text-red text-lg weight-xs">￥{{ info.totalPrice || 0 }}</div>
        </div>
      </div>

      <!-- 交易信息：交易金额/创建时间/记录单号（带复制） -->
      <div class="detail-bot bg-white radius-xs">
        <div v-for="row in rows" :key="row.key" class="flex justify-between">
          <span>{{ row.label }}</span>
          <span class="flex align-center">
            <svg v-if="row.key === 'orderNo'" class="copy-icon" viewBox="0 0 20 20" width="12" height="12" @click="copy(info.orderNo)"><rect x="6" y="2" width="11" height="13" rx="1.5" fill="none" stroke="#bbb" stroke-width="1.6"/><path d="M4 6v10.5A1.5 1.5 0 0 0 5.5 18H14" fill="none" stroke="#bbb" stroke-width="1.6" stroke-linecap="round"/></svg>
            <span> {{ row.value }}</span>
          </span>
        </div>
      </div>

      <!-- 服务须知 -->
      <div class="detail-link bg-white radius-xs">
        <div class="text-df">服务须知</div>
        <div class="odetail-link_row"> 点击查看<span class="text-primary" @click="goAgreement">《服务协议》</span></div>
      </div>
    </div>

    <!-- 底部：提示条 + 按钮（status=1 → 取消+立即支付；否则 继续求购/购买） -->
    <div class="foot">
      <div class="odetail-tip flex align-center justify-center"> 请不要频繁锁单，否则会触发阶梯禁购规则</div>
      <template v-if="info.status === 1">
        <div class="foot-btn bg-grey odetail-cancel" @click="cancelShow = true">取消 </div>
        <div class="foot-btn bg-primary flex align-center justify-center flex-sub" @click="pay"> 立即支付 </div>
      </template>
      <div v-else class="foot-btn bg-primary full flex-sub" @click="router.push('/pages/market/index')">
        继续{{ typeParam === 0 ? '求购' : '购买' }}
      </div>
    </div>

    <!-- 取消订单弹窗（原站 dialog 组件 data-v-32f15664） -->
    <div v-if="cancelShow" class="dialog-mask" @click.self="cancelShow = false">
      <div class="popup bg-white flex flex-direction align-center">
        <div class="popup-title">取消订单</div>
        <div class="popup-content flex-sub flex align-center justify-center">订单取消无法恢复，确定取消吗？</div>
        <div class="popup-foot width-full flex align-center justify-center text-white">
          <div class="popup-foot_btn text-grey flex-sub flex align-center justify-center" @click="cancelShow = false">考虑一下</div>
          <div class="popup-foot_btn text-primary flex-sub confirm flex align-center justify-center" @click="confirmCancel">确定取消</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { orderApi } from '@/api/order'

const route = useRoute()
const router = useRouter()

const info = ref({})
const typeParam = ref(0) // 原站：B.value=+e.type||0，0=求购
const cancelShow = ref(false)

const statusText = computed(() => (info.value.status === 1 ? '待付款' : info.value.status === 2 ? '购买成功' : '订单已取消'))
const statusColor = computed(() => (info.value.status === 1 ? '#999' : info.value.status === 2 ? '#1B52F8' : '#F23E38'))

// 倒计时：paymentDueTime - systemTime（原站 z-count-down mm: ss）
const countdown = computed(() => {
  const ms = (info.value.paymentDueTime ? new Date(info.value.paymentDueTime).getTime() : 0) - (info.value.systemTime || Date.now())
  if (ms <= 0) return '00: 00'
  const m = Math.floor(ms / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  return String(m).padStart(2, '0') + ': ' + String(s).padStart(2, '0')
})

// 三行交易信息（原站 q=[{交易金额 totalPrice},{创建时间 createTime},{记录单号 orderNo}]）
const rows = computed(() => [
  { label: '交易金额', key: 'totalPrice', value: '￥' + (info.value.totalPrice || 0) },
  { label: '创建时间', key: 'createTime', value: info.value.createTime || '-' },
  { label: '记录单号', key: 'orderNo', value: ' ' + (info.value.orderNo || '-') },
])

async function load() {
  typeParam.value = Number(route.query.type) || 0
  const data = await orderApi.detail(route.query.id)
  if (data) info.value = data
}

function pay() {
  // 原站：payForOrder → 支付宝跳转 / payType=2 钱包；mock 下直接标记完成
  info.value.status = 2
}
async function confirmCancel() {
  await orderApi.cancel({ orderNo: info.value.orderNo })
  cancelShow.value = false
  info.value.status = 3
}
function copy(text) {
  navigator.clipboard?.writeText(text)
}
function goAgreement() {
  router.push('/pages/setting/agreement?type=3')
}

onMounted(load)
</script>

<style scoped>
.odetail-page {
  min-height: 100vh;
  background: #f6f6f6;
  display: flex;
  flex-direction: column;
}
.nav {
  position: relative;
  height: 2.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
}
.nav-title { font-size: 1rem; font-weight: 500; color: #000; }
.nav-back {
  position: absolute; left: 0.75rem; top: 0; bottom: 0;
  width: 2rem; display: flex; align-items: center;
  cursor: pointer;
}
.odetail-scroll { flex: 1; overflow-y: auto; }

/* 状态区：height 4.375rem padding .90625rem .90625rem 0 字 1.59375rem 行高 2.125rem */
.detail-status { box-sizing: content-box; height: 4.375rem; padding: 0.90625rem 0.90625rem 0; }
.odetail-status_text { font-size: 1.59375rem; line-height: 2.125rem; font-weight: 600; }
.detail-status_desc {
  height: 1.71875rem;
  border-radius: 1.71875rem;
  width: fit-content;
  margin-top: 0.4375rem;
  padding: 0.3125rem 0.625rem;
  font-size: 0.84375rem;
}
.count-down { color: #6a21ae; font-size: 0.84375rem; margin-left: 0.3125rem; }

/* 藏品卡：margin .90625rem padding .375rem；图 136rpx radius 17rpx 右距 21rpx */
.detail-top { margin: 0.90625rem; padding: 0.375rem; }
.odetail-pic { width: 4.25rem; height: 4.25rem; object-fit: cover; border-radius: 0.53125rem; margin-right: 0.65625rem; flex-shrink: 0; display: block; }
.odetail-top_info { height: 100%; }
.odetail-name { line-height: 1.25rem; font-size: 1rem; font-weight: 600; color: #000; }
.odetail-code { margin: 0.25rem 0 0.3125rem; font-size: 0.75rem; }
.text-red { color: #f23e38; }
.text-lg { font-size: 1rem; }

/* 交易信息：margin 0 .90625rem padding .4375rem .90625rem 行高 1.875rem */
.detail-bot { margin: 0 0.90625rem; padding: 0.4375rem 0.90625rem; line-height: 1.875rem; font-size: 0.8125rem; color: #666; }
.copy-icon { margin-right: 0.75rem; cursor: pointer; }

/* 服务须知：margin .90625rem padding .90625rem */
.detail-link { margin: 0.90625rem; padding: 0.90625rem; font-size: 0.8125rem; color: #333; }
.odetail-link_row { margin-top: 0.78125rem; }
.text-df { font-size: 0.875rem; }

/* 底部（原站 .foot + .detail-tip） */
.foot { display: flex; align-items: center; position: relative; padding: 0.625rem 1.0625rem calc(1.25rem + env(safe-area-inset-bottom)); background: #fff; }
.odetail-tip {
  position: absolute; top: -1.875rem; left: 0;
  width: 100%; height: 1.875rem;
  font-size: 0.6875rem;
  color: #ff7d00;
  background: #f6e9dd;
}
.odetail-tip::before { content: "@"; margin-right: 0.15625rem; display: inline-block; transform: scale(0.7); }
.foot-btn { height: 2.96875rem; line-height: 2.96875rem; text-align: center; border-radius: 2.96875rem; font-size: 1.0625rem; font-weight: 500; color: #fff; cursor: pointer; }
.foot-btn.full { width: 100%; }
.odetail-cancel { width: 6.59375rem; margin-right: 0.75rem; background: #f7f7f7; color: #000; }
.bg-primary { background: #6a21ae; }
.bg-grey { background: #f7f7f7; }

/* 取消订单弹窗（原站 dialog data-v-32f15664） */
.dialog-mask { position: fixed; inset: 0; background: rgb(0 0 0 / 50%); z-index: 200; display: flex; align-items: center; justify-content: center; }
.popup { width: 16.40625rem; padding-top: 1.3125rem; border-radius: 1.0625rem; }
.popup-title { font-size: 1.125rem; color: #000; font-weight: 500; }
.popup-content { width: 100%; color: #9e9e9e; line-height: 1.40625rem; padding: 1.0625rem; font-size: 0.875rem; text-align: center; }
.popup-foot { border-top: 1px solid #eee; margin-top: 0.3125rem; }
.popup-foot_btn { height: 2.78125rem; font-size: 0.9375rem; line-height: 2.84375rem; cursor: pointer; }
.popup-foot_btn + .popup-foot_btn { border-left: 1px solid #eee; }

/* 工具类 */
.text-grey { color: #999; }
.text-primary { color: #6a21ae; cursor: pointer; }
.text-cut { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.text-xs { font-size: 0.75rem; }
.text-number { font-variant-numeric: tabular-nums; }
.weight-xs { font-weight: 600; }
.bg-white { background: #fff; }
.radius-xs { border-radius: 0.375rem; }
.flex { display: flex; }
.flex-sub { flex: 1; min-width: 0; }
.align-center { align-items: center; }
.justify-center { justify-content: center; }
.justify-between { justify-content: space-between; }
.height-full { height: 100%; }
</style>

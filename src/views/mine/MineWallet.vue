<template>
  <div class="cpage flex flex-direction">
    <div class="nav">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="nav-title">钱包管理</div>
    </div>

    <!-- 钱包卡列表（原站 wallet data-v-d48df16a：payType + 末位易宝钱包(暂未开放)） -->
    <div v-for="p in list" :key="p.key" class="wallet flex align-center overflow-hidden" @click="onCard(p)">
      <div class="wallet-bg" :style="{ background: p.color }" />
      <div class="wallet-icon bg-white flex align-center justify-center">
        <img src="/static/images/mine/wallet_warn.png" alt="" />
      </div>
      <div class="flex-sub" :style="{ color: p.color }">
        <div class="wallet-name">{{ p.name }}</div>
        <div class="wallet-status">{{ p.open ? '钱包已开通' : p.type === 2 ? '暂未开放' : '钱包未开通' }}</div>
      </div>
      <div class="wallet-btn text-center text-white" :style="{ background: p.color }">{{ p.open ? '去查看' : p.type === 2 ? '暂未开放' : '未开通' }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { payApi } from '@/api/pay'

const router = useRouter()
const payTypes = ref([])

// 原站：payType.concat(末位易宝钱包 type2 暂未开放)——3 张卡（key 加序号防重）
const list = computed(() => [
  ...payTypes.value.map((p, i) => ({ ...p, key: i })),
  { type: 2, name: '易宝钱包', desc: '大额度更畅通 支持支付宝/微信', color: '#49B63D', open: false, key: 'extra' },
])

function showToast(text) {
  const el = document.createElement('div')
  el.textContent = text
  el.style.cssText = 'position:fixed;top:40%;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.7);color:#fff;font-size:.8125rem;padding:.5rem .75rem;border-radius:.5rem;z-index:999;white-space:nowrap;'
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 1800)
}

async function load() {
  await payApi.getPayType()
  payTypes.value = payApi.payTypes()
}

// 原站 P(type)：type==2 → toast 暂未开放；否则请求 walletManager 后跳第三方开户（此处 mock 标记开通）
async function onCard(p) {
  if (p.type === 2) return showToast('暂未开放')
  await payApi.walletManager('https://h5.yluc.cn/#/pages/mine/index')
  showToast('已进入易宝钱包开通页（演示：标记为已开通）')
  load()
}

onMounted(load)
</script>

<style scoped>
.cpage { min-height: 100vh; background: #f6f6f6; display: flex; flex-direction: column; }
.flex-direction { flex-direction: column; }
.justify-center { justify-content: center; }

.nav { position: relative; height: 2.75rem; display: flex; align-items: center; justify-content: center; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.nav-title { font-size: 1rem; font-weight: 500; color: #1e1e1e; }

/* 钱包卡（原站 wallet：margin 20px、高 110px、圆角 12px，底色 = 品牌色 12% 透明度） */
.wallet { position: relative; margin: 1.25rem; height: 6.875rem; padding: 1.6875rem 1.375rem; border-radius: 0.75rem; cursor: pointer; }
.wallet-bg { position: absolute; inset: 0; opacity: 0.12; z-index: -10; }
.wallet-icon { position: relative; z-index: 1; border-radius: 50%; width: 3.46875rem; height: 3.46875rem; margin-right: 0.6875rem; flex-shrink: 0; }
.wallet-icon img { width: 2.1875rem; height: 2.0625rem; }
.wallet-name { font-size: 1.25rem; margin-bottom: 0.625rem; font-weight: 600; }
.wallet-status { font-size: 0.8125rem; }
.wallet-btn { position: absolute; right: 0.6875rem; bottom: 0.6875rem; width: 4.375rem; line-height: 2.03125rem; border-radius: 2.03125rem; font-size: 0.8125rem; z-index: 1; }
.bg-white { background: #fff; }
.flex { display: flex; }
.align-center { align-items: center; }
.text-white { color: #fff; }
.flex-sub { flex: 1; min-width: 0; }
.overflow-hidden { overflow: hidden; }
</style>

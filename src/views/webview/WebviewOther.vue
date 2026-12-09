<template>
  <!-- 原站 pages/webview/orther：Navbar(白底标题) + web-view 内嵌（易宝支付/易宝钱包回调） -->
  <div class="cpage webview-other flex flex-direction">
    <div class="nav">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round" /></svg>
      </div>
      <div class="nav-title">{{ title }}</div>
    </div>
    <!-- H5 环境 web-view 组件无法直接复刻，用 iframe 承载同一 toUrl（原站 webview-styles：top = statusBarHeight+112rpx） -->
    <iframe v-if="toUrl" class="webview-frame flex-sub" :src="toUrl" allow="camera *; autoplay *; payment *" allowfullscreen></iframe>
    <div v-else class="webview-empty flex-sub flex align-center justify-center text-grey">暂无链接</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()
// 原站 onLoad：toUrl / title / style.height = windowHeight - (statusBarHeight + 112rpx)
const toUrl = ref(route.query.toUrl || '')
const title = ref(route.query.title || '')
</script>

<style scoped>
.cpage { height: 100vh; background: #fff; }
.flex { display: flex; }
.flex-direction { flex-direction: column; }
.flex-sub { flex: 1; min-height: 0; }
.align-center { align-items: center; }
.justify-center { justify-content: center; }
.text-grey { color: #969799; font-size: 0.875rem; }
.nav { position: relative; height: 2.75rem; display: flex; align-items: center; justify-content: center; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.nav-title { font-size: 1rem; font-weight: 500; color: #1e1e1e; }
.webview-frame { width: 100%; border: none; }
</style>

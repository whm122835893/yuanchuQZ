<template>
  <!-- 原站 pages/setting/agreement data-v-8fad33db：?type= 加载标题+富文本，图片点击预览 -->
  <div class="cpage agreement-page flex flex-direction">
    <div class="nav">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="nav-title">{{ title }}</div>
    </div>

    <div class="flex-sub overflow-scroll">
      <div class="agreement bg-white" v-html="html" @click="onContentClick"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { userApi } from '@/api/user'

const router = useRouter()
const route = useRoute()
const title = ref('')
const html = ref('')

// 原站：a.type 存在才请求 /web/content/{type}；watch 保证同页不同 type 复用时重载
watch(() => route.query.type, async (type) => {
  if (!type) {
    title.value = ''
    html.value = ''
    return
  }
  const d = await userApi.content(type).catch(() => null)
  if (d) {
    title.value = d.name || ''
    html.value = d.content || ''
  }
}, { immediate: true })

// 原站 rich-text onItemclick：点图片 uni.previewImage —— H5 简化为新窗口打开
function onContentClick(e) {
  if (e.target.tagName === 'IMG' && e.target.src) window.open(e.target.src, '_blank')
}
</script>

<style scoped>
.cpage { height: 100vh; background: #f6f6f6; display: flex; flex-direction: column; }
.flex { display: flex; }
.flex-direction { flex-direction: column; }
.align-center { align-items: center; }
.flex-sub { flex: 1; min-width: 0; }
.bg-root { background-color: #f6f6f6; }
.bg-white { background-color: #fff; }
.overflow-scroll { overflow-y: auto; }
.overflow-hidden { overflow: hidden; }
.text-center { text-align: center; }
.agreement-page { background: #f6f6f6; }
.nav { position: relative; height: 2.75rem; display: flex; align-items: center; justify-content: center; margin-bottom: 0.3125rem; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.nav-title { font-size: 1rem; font-weight: 500; color: #1e1e1e; }
.bg-white { background-color: #fff; }
.agreement { margin: 0 0.90625rem; padding: 0.75rem; border-radius: 0.6875rem; font-size: 0.875rem; line-height: 1.5; color: #1e1e1e; word-break: break-all; }
.agreement :deep(p) { margin: 0.375rem 0; }
.agreement :deep(img) { max-width: 100%; }
</style>

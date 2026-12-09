<template>
  <!-- 原站 pages/webview/index：render 返回 null 的空白载体页（toUrl/type/id 参数） -->
  <div class="webview-index"></div>
</template>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
// 原站 onLoad：toUrl=t.toUrl, type=+t.type||1, orderNo=t.id；H5 渲染为空白
void route.query
</script>

<style scoped>
.webview-index { width: 100%; height: 100vh; background: #fff; }
</style>

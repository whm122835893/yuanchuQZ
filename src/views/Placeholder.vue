<template>
  <div class="ph">
    <div class="ph__nav" v-if="title">{{ title }}</div>
    <div class="ph__body">
      <div class="ph__mark">{{ title }}</div>
      <p>该页面尚未开发——按验收顺序逐页复刻中。</p>
      <p class="ph__route">路由：{{ route.path }}</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
const route = useRoute()
const title = computed(() => route.meta.title || '')
</script>

<style scoped>
.ph { min-height: 100vh; background: #f7f8fa; }
.ph__nav {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
  background: #fff;
  border-bottom: 1px solid var(--c-border);
}
.ph__body { padding: 3rem 1.5rem; text-align: center; color: var(--c-text-3); font-size: 14px; }
.ph__mark { font-size: 20px; font-weight: 600; color: var(--c-text); margin-bottom: 1rem; }
.ph__route { margin-top: 0.5rem; font-size: 12px; }
</style>

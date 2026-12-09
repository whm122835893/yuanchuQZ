<template>
  <div class="page">
    <slot />
    <div class="tabbar" v-if="show">
      <div
        v-for="t in tabs"
        :key="t.path"
        class="tabbar__item"
        :class="{ 'tabbar__item--active': active === t.key }"
        @click="go(t)"
      >
        <img :src="active === t.key ? t.iconActive : t.icon" :alt="t.text" />
        <span>{{ t.text }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()
const router = useRouter()
const show = computed(() => !!route.meta.tab)
const active = computed(() => '/' + route.path.split('/').slice(1, 3).join('/'))

const tabs = [
  { key: '/pages/home', text: '首页', path: '/pages/home/index', icon: '/static/tabbar/home.png', iconActive: '/static/tabbar/home-active.png' },
  { key: '/pages/market', text: '鉴赏', path: '/pages/market/index', icon: '/static/tabbar/market.png', iconActive: '/static/tabbar/market-active.png' },
  { key: '/pages/notice', text: '活动', path: '/pages/notice/index', icon: '/static/tabbar/notice.png', iconActive: '/static/tabbar/notice-active.png' },
  { key: '/pages/mine', text: '我的', path: '/pages/mine/index', icon: '/static/tabbar/mine.png', iconActive: '/static/tabbar/mine-active.png' },
]

function go(t) {
  if (route.path !== t.path) router.replace(t.path)
}
</script>

<style scoped>
.page { min-height: 100vh; padding-bottom: calc(var(--tab-bar-height, 70px) + env(safe-area-inset-bottom)); }
.tabbar {
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  bottom: 0;
  width: 100%;
  max-width: 480px;
  height: calc(70px + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  background: #fff;
  border-top: 1px solid var(--c-border);
  display: flex;
  z-index: 100;
}
.tabbar__item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  font-size: 12px;
  color: #646566;
  cursor: pointer;
}
.tabbar__item img { width: 24px; height: 24px; object-fit: contain; }
.tabbar__item--active { color: var(--c-primary); }
</style>

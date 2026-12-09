<template>
  <!-- 收款账户/支付方式卡（原站 pay 组件 data-v-016485d0：GET /web/user/getPayType 决定开通状态） -->
  <div class="pay bg-white">
    <div class="pay-title text-medium">{{ title }}</div>
    <div v-for="p in list" :key="p.name" class="pay-item flex justify-between align-center" @click="onItem(p)">
      <img class="pay-icon" :src="p.icon" alt="" />
      <div class="pay-name">{{ p.name }}</div>
      <div v-if="p.desc" class="pay-desc flex-sub text-grey">({{ p.desc }})</div>
      <template v-if="p.open">
        <div class="pay-check flex align-center justify-center" :class="{ 'bg-primary': selected.indexOf(p.type) > -1 }">
          <svg v-if="selected.indexOf(p.type) > -1" viewBox="0 0 12 10" width="8" height="7"><path d="M1 5l3.5 3.5L11 1" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
      </template>
      <div v-else class="pay-open text-primary" @click.stop="goWallet">立即开通<svg viewBox="0 0 6 10" width="5" height="8" style="margin-left: 2px"><path d="M1 1l4 4-4 4" fill="none" stroke="#6a21ae" stroke-width="1.5" stroke-linecap="round"/></svg></div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { payApi } from '@/api/pay'

const props = defineProps({
  title: { type: String, default: '收款账户' },
  radio: { type: Boolean, default: false }, // 单选（求购/委托页传 true）
  selected: { type: Array, default: () => [] },
})
const emit = defineEmits(['update:selected'])

const router = useRouter()
const list = computed(() => payApi.payTypes())

function onItem(p) {
  if (!p.open) return
  const arr = props.radio ? [p.type] : props.selected.indexOf(p.type) > -1 ? props.selected.filter((t) => t !== p.type) : [...props.selected, p.type]
  emit('update:selected', arr)
}

function goWallet() {
  router.push('/pages/mine/wallet') // 原站 pay 组件：uni.navigateTo /pages/mine/wallet
}
</script>

<style scoped>
.pay { padding: 0.90625rem; border-radius: 0.5rem; }
.flex { display: flex; }
.flex-sub { flex: 1; min-width: 0; }
.align-center { align-items: center; }
.justify-between { justify-content: space-between; }
.justify-center { justify-content: center; }
.pay-title { font-size: 0.9375rem; line-height: 1rem; margin-bottom: 0.46875rem; color: #323233; }
.pay-item { height: 2.03125rem; margin-top: 0.375rem; }
.pay-icon { width: 1.25rem; height: 1.25rem; border-radius: 50%; margin-right: 0.46875rem; flex-shrink: 0; }
.pay-name { margin-right: auto; font-size: 0.875rem; color: #323233; white-space: nowrap; }
.pay-desc { font-size: 0.75rem; color: #969799; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pay-check { width: 0.8125rem; height: 0.8125rem; border-radius: 0.375rem; border: 2px solid #6a21ae; }
.pay-open { font-size: 0.75rem; color: #6a21ae; display: flex; align-items: center; }
.bg-primary { background-color: #6a21ae; }
.text-primary { color: #6a21ae; }
.text-grey { color: #969799; }
.text-medium { font-weight: 500; }
.bg-white { background: #fff; }
</style>

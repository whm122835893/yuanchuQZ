<template>
  <!-- 安全密码弹窗（原站 safe 组件 data-v-d812a371：dialog + z-password-input + z-number-keyboard，6位自动提交） -->
  <div v-if="show" class="safe-mask" @click.self="close">
    <div class="safe-dialog bg-white">
      <div class="safe-title">安全密码</div>
      <div class="safe-input flex align-center justify-center">
        <div v-for="i in 6" :key="i" class="safe-dot" :class="{ filled: pwd.length >= i }" />
      </div>
      <div class="safe-foot flex">
        <div class="safe-cancel flex-sub flex align-center justify-center text-grey" @click="close">考虑一下</div>
        <div class="safe-confirm flex-sub flex align-center justify-center text-primary" @click="emit('confirm', pwd)">确定</div>
      </div>
    </div>
    <!-- 数字键盘 -->
    <div class="safe-keyboard bg-white">
      <div class="safe-keys flex flex-wrap">
        <div v-for="k in keys" :key="k" class="safe-key flex align-center justify-center" :class="{ none: !k }" @click="tap(k)">
          <template v-if="k">{{ k }}</template>
          <svg v-else viewBox="0 0 20 14" width="20" height="14"><path d="M7 1L1 7l6 6M1 7h18" fill="none" stroke="#1d2129" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  show: { type: Boolean, default: false },
})
const emit = defineEmits(['confirm', 'close', 'update:show'])
const pwd = ref('')
const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del']

function tap(k) {
  if (k === 'del') pwd.value = pwd.value.slice(0, -1)
  else if (k && pwd.value.length < 6) pwd.value += k
}

// 原站：watch 6 位自动 confirm
watch(pwd, (v) => {
  if (v.length === 6) emit('confirm', v)
})

function close() {
  pwd.value = '' // 原站 onClose 清空
  emit('update:show', false)
  emit('close')
}
</script>

<style scoped>
.safe-mask { position: fixed; inset: 0; z-index: 999; background: rgba(0, 0, 0, 0.5); display: flex; flex-direction: column; justify-content: flex-end; }
.safe-dialog { width: 17.28125rem; margin: 0 auto; border-radius: 0.5rem; padding: 1.25rem 0 0; }
.safe-title { text-align: center; font-size: 1rem; font-weight: 500; color: #323233; }
.safe-input { margin: 1.25rem 0; gap: 0.46875rem; }
.safe-dot { width: 0.90625rem; height: 0.90625rem; border-radius: 50%; background: #f5f5f5; }
.safe-dot.filled { background: #323233; }
.safe-foot { border-top: 1px solid #ebedf0; }
.safe-cancel, .safe-confirm { height: 2.75rem; font-size: 0.9375rem; }
.safe-cancel { border-right: 1px solid #ebedf0; }
.safe-keyboard { width: 100%; padding-bottom: 0.5rem; }
.safe-keys { padding: 0.25rem 0.375rem 0; }
.safe-key { width: calc(100% / 3 - 0.25rem); height: 2.75rem; margin: 0.125rem; border-radius: 0.375rem; background: #fff; font-size: 1.25rem; color: #1d2129; }
.safe-key:active { background: #ebedf0; }
.safe-key.none { background: #f5f5f5; }
.bg-white { background: #fff; }
.text-grey { color: #969799; }
.justify-center { justify-content: center; }
.text-primary { color: #6a21ae; }
</style>

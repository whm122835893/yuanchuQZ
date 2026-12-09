<template>
  <!-- 原站 pages/setting/auth data-v-933a0da0：完成认证 banner + 姓名/身份证，已认证 disabled -->
  <div class="cpage auth flex flex-direction">
    <div class="nav">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="nav-title">实名认证</div>
    </div>

    <div class="flex-sub bg-root flex flex-direction overflow-scroll">
      <!-- 完成认证 banner（原站 auth-box：auth-top.png 背景 10.6875rem） -->
      <div class="auth-box"></div>

      <div class="bg-white auth-foot flex-sub">
        <div class="field flex align-center">
          <div class="field-label">真实姓名：</div>
          <div class="flex-sub">
            <input v-model="realName" type="text" placeholder="请输入真实姓名" :disabled="verified" class="field-input" />
          </div>
        </div>
        <div class="field flex align-center field-bt">
          <div class="field-label">身份证号：</div>
          <div class="flex-sub">
            <input v-model="idCard" type="text" placeholder="请输入身份证号" :disabled="verified" class="field-input" />
          </div>
        </div>
      </div>
    </div>

    <!-- 未认证才显示底部按钮；已认证按钮隐藏（原站 z.value ? 隐藏 : 显示，文案 认证完成/确定认证） -->
    <div v-if="!verified" class="foot">
      <div class="foot-btn bg-primary" @click="onSubmit">确定认证</div>
    </div>

    <div v-if="toast" class="auth-toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { userApi } from '@/api/user'

const router = useRouter()
const realName = ref('')
const idCard = ref('')
const verified = ref(false)
const toast = ref('')
let toastTimer = null
function showToast(msg) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 1800)
}

// 原站进页即拉 realnameInfo：有 idCard+realName 则置灰展示
userApi.realnameInfo().then((d) => {
  if (d && d.idCard && d.realName) {
    verified.value = true
    realName.value = d.realName
    idCard.value = d.idCard
  }
}).catch(() => {})

// 原站校验顺序：姓名不能为空 → 身份证号不能为空 → 提交 realname
async function onSubmit() {
  if (!realName.value) return showToast('姓名不能为空')
  if (!idCard.value) return showToast('身份证号不能为空')
  await userApi.realname({ realName: realName.value, idCard: idCard.value })
  showToast('实名成功')
  verified.value = true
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
.nav { position: relative; height: 2.75rem; display: flex; align-items: center; justify-content: center; background: linear-gradient(to bottom, #6a21ae, #9e59de 15%, #fff 27.31%, #fff) no-repeat top / 100% 49.375rem; margin-bottom: 0; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.nav-title { font-size: 1rem; font-weight: 500; color: #fff; }
.bg-root { background-color: #f6f6f6; }
.auth-box { height: 10.6875rem; margin: 1.09375rem 1.09375rem 0.375rem; background: url('/static/images/setting/auth-top.png') no-repeat center / 100% 100%; border-radius: 0.6875rem; flex-shrink: 0; }
.auth-foot { border-radius: 1.4375rem 1.4375rem 0 0; }
.auth-foot { padding: 1.25rem; border-radius: 1.4375rem 1.4375rem 0 0; }
.bg-white { background-color: #fff; }
.field { padding: 0.625rem 0; font-size: 0.875rem; }
.field-bt { border-top: 1px solid #efefef; }
.field-label { color: #9e9e9e !important; margin-right: 1.5625rem; font-size: 0.875rem; flex-shrink: 0; }
.field-input { width: 100%; font-size: 0.875rem; color: #1e1e1e; }
.field-input:disabled { color: #9e9e9e; -webkit-text-fill-color: #9e9e9e; opacity: 1; }
.foot { padding: 0.625rem 0.90625rem calc(0.625rem + env(safe-area-inset-bottom)); background: #fff; }
.foot-btn { height: 2.96875rem; line-height: 2.96875rem; text-align: center; border-radius: 2.96875rem; font-size: 1.0625rem; font-weight: 500; color: #fff; cursor: pointer; }
.bg-primary { background-color: #6a21ae; }
.auth-toast { position: fixed; left: 50%; bottom: 20%; transform: translateX(-50%); background: rgba(0, 0, 0, 0.75); color: #fff; font-size: 0.8125rem; padding: 0.5rem 0.9375rem; border-radius: 0.375rem; z-index: 1000; white-space: nowrap; }
</style>

<template>
  <!-- 原站 pages/setting/password data-v-03744510：手机号/验证码/新密码/确认密码 -->
  <div class="cpage pwd flex flex-direction">
    <div class="nav">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="nav-title">登录密码</div>
    </div>

    <div class="safePassword flex-sub bg-root overflow-scroll">
      <div class="bg-white">
        <div class="field flex align-center field-bb">
          <div class="field-label">手机号</div>
          <div class="flex-sub field-value">{{ mobile }}</div>
        </div>
        <div class="field flex align-center field-bb">
          <div class="field-label">验证码</div>
          <div class="flex-sub">
            <input v-model="form.verificationCode" type="number" placeholder="请输入验证码" class="field-input" />
          </div>
          <div class="safePassword-btn text-primary" @click="onSendCode">{{ countdown > 0 ? countdown + 's重新获取' : '发送验证码' }}</div>
        </div>
        <div class="field flex align-center field-bb">
          <div class="field-label">新密码</div>
          <div class="flex-sub">
            <input v-model="form.password" type="password" placeholder="请输入新密码" class="field-input" />
          </div>
        </div>
        <div class="field flex align-center">
          <div class="field-label">确认密码</div>
          <div class="flex-sub">
            <input v-model="form.confirmPassword" type="password" placeholder="请再次输入密码" class="field-input" />
          </div>
        </div>
      </div>
    </div>

    <div class="foot">
      <div class="foot-btn bg-primary" @click="onSubmit">修改密码</div>
    </div>

    <div v-if="toast" class="pwd-toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { userApi, getUser, clearAuth } from '@/api/user'

const router = useRouter()
const mobile = ref(getUser()?.mobileNumber || '')
const countdown = ref(0)
const form = reactive({ verificationCode: '', password: '', confirmPassword: '' })
const toast = ref('')
let toastTimer = null
function showToast(msg) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 1800)
}

// 原站：极验 captcha 通过后 selfSendSMSCode → 60s 倒计时
let timer = null
async function onSendCode() {
  if (countdown.value > 0) return
  await userApi.selfSendSMSCode({ mobileNumber: mobile.value })
  showToast('发送成功')
  countdown.value = 60
  timer = setInterval(() => {
    if (countdown.value <= 0) return clearInterval(timer)
    --countdown.value
  }, 1000)
}

// 原站校验：验证码 → 密码 → 两次一致；成功后 reLaunch 登录页
async function onSubmit() {
  if (!form.verificationCode) return showToast('请输入验证码')
  if (!form.password) return showToast('请输入密码')
  if (form.password !== form.confirmPassword) return showToast('两次密码输入不一样')
  await userApi.resetPassword(form)
  showToast('设置成功')
  setTimeout(() => {
    clearAuth()
    router.replace('/pages/login/index')
  }, 1500)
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
.bg-white { background-color: #fff; }
.safePassword { padding: 2.65625rem 0.90625rem 0; margin-bottom: auto; }
.safePassword > div { border-radius: 0.6875rem; }
.field { padding: 0 0.9375rem; height: 3.25rem; font-size: 0.875rem; }
.field-bb { border-bottom: 1px solid #f5f5f5; }
.field-label { color: #1e1e1e; font-weight: 500; width: 4.375rem; flex-shrink: 0; }
.field-value { text-align: right; color: #9e9e9e; }
.field-input { width: 100%; text-align: right; font-size: 0.875rem; color: #1e1e1e; }
.safePassword-btn { padding-left: 0.625rem; margin-left: 0.625rem; border-left: 2px solid #6a21ae; line-height: 0.9375rem; flex-shrink: 0; cursor: pointer; }
.text-primary { color: #6a21ae; }
.foot { padding: 0.625rem 0.90625rem calc(0.625rem + env(safe-area-inset-bottom)); background: #fff; }
.foot-btn { height: 2.96875rem; line-height: 2.96875rem; text-align: center; border-radius: 2.96875rem; font-size: 1.0625rem; font-weight: 500; color: #fff; cursor: pointer; }
.bg-primary { background-color: #6a21ae; }
.pwd-toast { position: fixed; left: 50%; bottom: 20%; transform: translateX(-50%); background: rgba(0, 0, 0, 0.75); color: #fff; font-size: 0.8125rem; padding: 0.5rem 0.9375rem; border-radius: 0.375rem; z-index: 1000; white-space: nowrap; }
</style>

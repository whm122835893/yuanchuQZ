<template>
  <!-- 注册页（原站 pages-login-register data-v-ee3efcf8） -->
  <div class="reg-page">
    <!-- 导航：紫色渐变 + 白字标题（原站 Navbar title 注册账号 color #fff） -->
    <div class="reg-nav flex align-center">
      <div class="reg-nav-back flex align-center justify-center" @click="router.back()">
        <svg viewBox="0 0 12 20" width="7" height="12"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="reg-nav_title text-center">注册账号</div>
      <div class="reg-nav_rt"></div>
    </div>

    <!-- 表单（原站 .register：padding 1.8125rem .90625rem，bg-root #F6F6F6） -->
    <div class="register">
      <!-- 手机号码 -->
      <div class="cell-input flex align-center justify-between">
        <span class="cell-input_label">手机号码</span>
        <input v-model.trim="form.mobileNumber" type="text" maxlength="11" placeholder="请输入手机号码" />
      </div>

      <!-- 验证码（右侧发送按钮：左边框 2px 紫色分隔） -->
      <div class="cell-input flex align-center justify-between">
        <span class="cell-input_label">验证码</span>
        <input v-model.trim="form.verificationCode" type="number" maxlength="6" placeholder="请输入短信验证码" />
        <span class="register-btn" @click="onSend">{{ countdown > 0 ? `${countdown}s重新获取` : '发送验证码' }}</span>
      </div>

      <!-- 密码 -->
      <div class="cell-input flex align-center justify-between">
        <span class="cell-input_label">密码</span>
        <input v-model="form.password" type="password" maxlength="140" placeholder="请输入密码" />
      </div>

      <!-- 邀请码（onLoad code 预填） -->
      <div class="cell-input flex align-center justify-between">
        <span class="cell-input_label">邀请码</span>
        <input v-model.trim="form.invitationCode" type="text" placeholder="请输入邀请码（选填）" />
      </div>
    </div>

    <!-- foot：白底 + 紫色胶囊按钮（原站 .foot margin-top .625rem） -->
    <div class="foot">
      <div class="foot-btn flex align-center justify-center" @click="onRegister">
        <span v-if="loading" class="reg-loading"></span>
        立即注册
      </div>
    </div>
    <div class="foot-safe"></div>

    <div v-if="toast.show" class="toast-mask">{{ toast.text }}</div>
  </div>
</template>

<script setup>
import { ref, reactive, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { userApi } from '@/api/user'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const countdown = ref(0)
let timer = null

const form = reactive({
  mobileNumber: '',
  password: '',
  verificationCode: '',
  invitationCode: '',
})

// 原站 onLoad：e.code 预填邀请码
if (route.query.code) form.invitationCode = route.query.code

function phoneValid(v) {
  return /^1(3[0-9]|4[01456879]|5[0-35-9]|6[2567]|7[0-8]|8[0-9]|9[035-9])\d{8}$/.test(v)
}

// 发送验证码（原站经极验 captcha 后调 GET /web/user/getSMSCode；mock 直接发送）
async function onSend() {
  if (countdown.value > 0) return
  if (!form.mobileNumber) return showToast('请输入手机号')
  if (!phoneValid(form.mobileNumber)) return showToast('手机号码格式不正确')
  try {
    await userApi.getSMSCode(form.mobileNumber)
  } catch (e) {
    return showToast(e.msg || '发送失败')
  }
  showToast('发送成功(mock验证码:123456)')
  countdown.value = 60
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) clearInterval(timer)
  }, 1000)
}

// 注册（原站校验顺序：手机号 → 格式 → 密码 → 验证码）
async function onRegister() {
  if (!form.mobileNumber) return showToast('请输入手机号')
  if (!phoneValid(form.mobileNumber)) return showToast('手机号码格式不正确')
  if (!form.password) return showToast('请输入密码')
  if (!form.verificationCode) return showToast('请输入验证码')
  loading.value = true
  try {
    await userApi.register(form)
    showToast('注册成功')
    setTimeout(() => router.replace('/pages/login/index'), 1200)
  } catch (e) {
    showToast(e.msg || '注册失败')
  } finally {
    loading.value = false
  }
}

/* 轻量 toast（原站 uni.showToast 顶部浮层） */
const toast = ref({ show: false, text: '' })
let toastTimer = null
function showToast(text) {
  toast.value = { show: true, text }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value.show = false), 2000)
}
onUnmounted(() => clearInterval(timer))
</script>

<script>
export default { name: 'LoginRegister' }
</script>

<style scoped>
.reg-page { position: fixed; inset: 0; width: 100%; max-width: 480px; margin: 0 auto; display: flex; flex-direction: column; background: #f3f5fa; }

/* 导航：#6A21AE → #8336C5 纵向渐变，高 56px */
.reg-nav {
  height: 3.5rem;
  flex-shrink: 0;
  padding: 0 0.9375rem;
  background: linear-gradient(180deg, #6a21ae 0%, #8336c5 100%);
}
.reg-nav-back { width: 1.59375rem; height: 1.59375rem; cursor: pointer; flex-shrink: 0; }
.reg-nav_title { flex: 1; font-size: 1.0625rem; font-weight: 500; color: #fff; }
.reg-nav_rt { width: 1.59375rem; }

/* 表单（原站 .register：padding 1.8125rem .90625rem） */
.register { flex: 1; background: #f6f6f6; padding: 1.8125rem 0.90625rem; }
.cell-input {
  padding: 0 0.9375rem;
  height: 3.25rem;
  font-size: 0.875rem;
  border-radius: 0.625rem;
  background: #ecedef;
}
.cell-input + .cell-input { margin-top: 0.625rem; }
.cell-input_label { font-weight: 500; color: #1e1e1e; flex-shrink: 0; }
.cell-input input { flex: 1; height: 100%; text-align: right; color: #1e1e1e; margin-left: 0.625rem; }
.cell-input input::placeholder { color: #b9b9b9; }

/* 发送验证码（原站 .register-btn：左边框 2px #6A21AE，line-height .9375rem） */
.register-btn {
  padding-left: 0.625rem;
  margin-left: 0.625rem;
  border-left: 2px solid #6a21ae;
  line-height: 0.9375rem;
  color: #6a21ae;
  flex-shrink: 0;
  cursor: pointer;
}

/* foot：白底胶囊按钮（原站按钮 47.5px / 圆角 47.5px / 17px 白字） */
.foot { flex-shrink: 0; margin-top: 0.625rem; background: #fff; padding: 0.625rem 0.90625rem 1.25rem; }
.foot-btn {
  height: 2.96875rem;
  border-radius: 2.96875rem;
  background: #6a21ae;
  color: #fff;
  font-size: 1.0625rem;
  cursor: pointer;
}
/* 注册中 loading 圈（原站 z-loading 30rpx，右距 20rpx） */
.reg-loading {
  width: 0.9375rem;
  height: 0.9375rem;
  border: 2px solid rgb(255 255 255 / 40%);
  border-top-color: #fff;
  border-radius: 50%;
  margin-right: 0.625rem;
  animation: regSpin 0.8s linear infinite;
}
@keyframes regSpin { to { transform: rotate(360deg); } }
.foot-safe { height: 0.9375rem; flex-shrink: 0; background: #f3f5fa; }

/* toast */
.toast-mask {
  position: fixed;
  top: 20%;
  left: 50%;
  transform: translateX(-50%);
  background: rgb(0 0 0 / 70%);
  color: #fff;
  font-size: 0.8125rem;
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  max-width: 70%;
  z-index: 999;
}
.flex { display: flex; }
.align-center { align-items: center; }
.justify-center { justify-content: center; }
.justify-between { justify-content: space-between; }
.text-center { text-align: center; }
</style>

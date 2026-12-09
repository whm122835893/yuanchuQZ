<template>
  <!-- 验证码登录页（原站 pages-login-sms data-v-3f6498c7） -->
  <div class="sms-page" @click="onPageClick">
    <!-- 导航：白底 + 黑色返回（原站 Navbar 无标题） -->
    <div class="sms-nav flex align-center">
      <div class="sms-nav-back flex align-center justify-center" @click.stop="router.back()">
        <svg viewBox="0 0 12 20" width="7" height="12"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
    </div>

    <!-- 标题区 -->
    <div class="flex flex-direction align-center">
      <div class="smsCode-title">输入短信验证码</div>
      <div class="smsCode-label">
        <span class="text-grey">验证码已发送至</span>
        <span class="sms-plus">+86</span>
        <span class="text-black">{{ maskPhone(phone) }}</span>
      </div>

      <!-- 6 格验证码（原站 z-password-input：46px 方格 #F7F7F7 圆角 11px，gutter 3.5px） -->
      <div class="pwd-input flex" @click.stop="focused = true">
        <div v-for="(d, i) in 6" :key="i" class="pwd-input_item flex align-center justify-center">
          <span v-if="code[i]" class="pwd-dot"></span>
          <span v-else-if="focused && i === code.length" class="pwd-cursor"></span>
        </div>
      </div>

      <!-- 重新发送（倒计时中灰 #9E9E9E，其余紫 #6a21ae） -->
      <div class="smsCode-btn" :style="{ color: countdown > 0 ? '#9E9E9E' : '' }" @click.stop="onResend">
        <span v-if="submitting" class="sms-loading"></span>
        <template v-else>
          重新发送<span v-if="countdown > 0">({{ countdown }})秒</span>
        </template>
      </div>
    </div>

    <!-- 自研数字键盘（原站 z-number-keyboard：1-9 / 空 / 0 / 删除，底部固定） -->
    <div v-if="focused" class="keyboard" @click.stop>
      <div class="keyboard-body flex">
        <div class="keyboard-keys flex flex-wrap">
          <div v-for="k in keys" :key="k" class="keyboard-key_wrapper" @click="onKey(k)">
            <div class="keyboard-key flex align-center justify-center">{{ k }}</div>
          </div>
          <div class="keyboard-key_wrapper"><div class="keyboard-key keyboard-key--blank"></div></div>
          <div class="keyboard-key_wrapper" @click="onKey('0')">
            <div class="keyboard-key flex align-center justify-center">0</div>
          </div>
          <div class="keyboard-key_wrapper" @click="onKey('del')">
            <div class="keyboard-key flex align-center justify-center">
              <svg viewBox="0 0 28 20" width="24" height="17"><path d="M9 1h17a1 1 0 011 1v16a1 1 0 01-1 1H9L1 10 9 1z" fill="none" stroke="#333" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 6.5l7 7M21 6.5l-7 7" stroke="#333" stroke-width="1.5" stroke-linecap="round"/></svg>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="toast.show" class="toast-mask">{{ toast.text }}</div>
  </div>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/store/user'
import { userApi } from '@/api/user'

const router = useRouter()
const route = useRoute()
const store = useUserStore()

const countdown = ref(60)
const submitting = ref(false)
const code = ref('')
const focused = ref(false)
let timer = null

const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

// 手机号（query.phone）与邀请码（query.code），进入即开启 60s 倒计时（原站 onLoad 行为）
const phone = ref('')
let invitationCode = ''
if (route.query.phone) phone.value = String(route.query.phone)
if (route.query.code) invitationCode = String(route.query.code)

// 原站脱敏：(\d{3})\d{4}(\d{4}) → $1****$2
function maskPhone(v) {
  return `${v}`.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

function startCountdown() {
  countdown.value = 60
  clearInterval(timer)
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) clearInterval(timer)
  }, 1000)
}
startCountdown()

// 重新发送（原站经极验 captcha 后调 GET /web/user/getSMSCode；mock 直接发送）
async function onResend() {
  if (countdown.value > 0) return
  try {
    await userApi.getSMSCode(phone.value)
  } catch (e) {
    return showToast(e.msg || '发送失败')
  }
  showToast('发送成功(mock验证码:123456)')
  startCountdown()
}

// 键盘输入：限 6 位；满 6 位自动登录（原站 watch code length===6）
function onKey(k) {
  if (submitting.value) return
  if (k === 'del') {
    code.value = code.value.slice(0, -1)
    return
  }
  if (code.value.length >= 6) return
  code.value += k
}

// 点击页面空白处收起键盘（原站键盘 blur）
function onPageClick() {
  focused.value = false
}

watch(code, (v) => {
  if (v.length > 6) code.value = v.slice(0, 6)
  if (v.length === 6) submit()
})

// 验证码登录（POST /web/user/loginByCode → token → reLaunch 首页）
async function submit() {
  if (submitting.value) return
  submitting.value = true
  try {
    await store.loginByCode({
      mobileNumber: phone.value,
      verificationCode: code.value,
      invitationCode,
    })
    router.replace('/pages/home/index')
  } catch (e) {
    showToast(e.msg || '验证码错误')
    code.value = ''
  } finally {
    submitting.value = false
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
export default { name: 'LoginSms' }
</script>

<style scoped>
.sms-page { position: fixed; inset: 0; width: 100%; max-width: 480px; margin: 0 auto; background: #fff; }

/* 导航：白底黑箭头 44px */
.sms-nav { height: 2.75rem; padding: 0 0.75rem; }
.sms-nav-back { width: 1.59375rem; height: 1.59375rem; cursor: pointer; }

/* 标题（原站 margin-top 2.65625rem，1.1875rem #222） */
.smsCode-title { margin-top: 2.65625rem; font-size: 1.1875rem; font-weight: 500; color: #222; }
/* 说明行（原站 margin-top .4375rem margin-bottom 1.5625rem text-xs） */
.smsCode-label { margin-top: 0.4375rem; margin-bottom: 1.5625rem; font-size: 0.75rem; }
.text-grey { color: #999; }
.text-black { color: #1e1e1e; }
.sms-plus { margin: 0 0.1875rem; color: #1e1e1e; }

/* 6 格验证码（原站覆写：46px / #F7F7F7 / 圆角 11px，gutter 3.5px） */
.pwd-input { gap: 0.21875rem; cursor: pointer; }
.pwd-input_item {
  width: 2.875rem;
  height: 2.875rem;
  background: #f7f7f7;
  border-radius: 0.6875rem;
  position: relative;
}
/* 密码点（原站 mask 默认：黑色圆点） */
.pwd-dot { width: 0.6875rem; height: 0.6875rem; border-radius: 50%; background: #1e1e1e; }
/* 光标（原站 z-password-input__cursor 闪烁竖条） */
.pwd-cursor {
  width: 1px;
  height: 1.25rem;
  background: #1e1e1e;
  animation: cursorFlicker 1s infinite;
}
@keyframes cursorFlicker { 0% { opacity: 0; } 50% { opacity: 1; } 100% { opacity: 0; } }

/* 重新发送（原站 .smsCode-btn：.90625rem / margin-top 1.5625rem / #6a21ae） */
.smsCode-btn { font-size: 0.90625rem; margin-top: 1.5625rem; color: #6a21ae; cursor: pointer; }
.sms-loading {
  display: inline-block;
  width: 0.78125rem;
  height: 0.78125rem;
  border: 2px solid rgb(106 33 174 / 30%);
  border-top-color: #6a21ae;
  border-radius: 50%;
  margin-right: 0.3125rem;
  vertical-align: -0.125rem;
  animation: smsSpin 0.8s linear infinite;
}
@keyframes smsSpin { to { transform: rotate(360deg); } }

/* 数字键盘（原站 z-number-keyboard：底部固定，#F2F3F5，按键白底圆角） */
.keyboard {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  background: #f2f3f5;
  padding-bottom: 1.375rem;
  user-select: none;
  z-index: 10;
}
.keyboard-body { padding: 0.375rem 0 0 0.375rem; }
.keyboard-keys { flex: 1; flex-wrap: wrap; display: flex; }
.keyboard-key_wrapper { box-sizing: border-box; flex: 1 0 33%; padding: 0 0.375rem 0.375rem 0; }
.keyboard-key {
  height: 3rem;
  font-size: 1.3125rem;
  line-height: 1.5;
  background: #fff;
  border-radius: 0.5rem;
  cursor: pointer;
}
.keyboard-key--blank { background: transparent; cursor: default; }
.keyboard-key:active { background: #e5e6eb; }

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
.flex-direction { flex-direction: column; }
.flex-wrap { flex-wrap: wrap; }
.align-center { align-items: center; }
.justify-center { justify-content: center; }
</style>

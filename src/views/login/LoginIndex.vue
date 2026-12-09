<template>
  <div class="login">
    <!-- 星点动画层（与原站一致：三层圆点向上滚动） -->
    <div class="login-bg">
      <div
        v-for="layer in starLayers"
        :key="layer.name"
        :id="layer.name"
        :style="{ boxShadow: layer.shadow, width: layer.size + 'px', height: layer.size + 'px', animation: layer.anim }"
      ></div>
    </div>
    <div class="login-con">
      <img class="login-logo" src="/static/logo.png" alt="logo" />

      <!-- 表单区：验证码登录 / 密码登录 两种模式 -->
      <div class="login-form">
        <!-- 手机号 -->
        <div class="login-form_input flex-row">
          <span class="login-form_label">+86</span>
          <input
            v-model.trim="form.mobileNumber"
            type="text"
            maxlength="11"
            placeholder="请输入手机号"
          />
        </div>

        <!-- 密码模式：密码 -->
        <div v-if="mode === 'password'" class="login-form_input flex-row">
          <span class="login-form_label">密码</span>
          <input
            v-model="form.password"
            type="password"
            maxlength="140"
            placeholder="请输入密码"
          />
        </div>

        <!-- 验证码模式：发送验证码后跳独立验证码登录页（原站 navigateTo /pages/login/sms），无内联验证码框 -->

        <!-- 邀请码 -->
        <div class="login-form_input flex-row">
          <span class="login-form_label">邀请码</span>
          <input v-model.trim="form.invitationCode" type="text" placeholder="请输入邀请码" />
        </div>

        <!-- 模式切换 -->
        <div class="login-form_type" @click="toggleMode">
          {{ mode === 'password' ? '验证码登录' : '密码登录' }}
        </div>

        <!-- 主按钮（与原站一致：验证码模式首步为“获取验证码”，填写有效后变实色） -->
        <button
          v-if="mode === 'password'"
          class="login-btn"
          :class="formValid ? 'bg-primary' : 'bg-primary_half'"
          @click="submit"
        >
          {{ mode === 'password' ? '立即登录' : '登录 / 注册' }}
        </button>
        <button
          v-else
          class="login-btn"
          :class="phoneValid ? 'bg-primary' : 'bg-primary_half'"
          @click="sendSms"
        >
          获取验证码
        </button>

        <div class="login-register">没帐号？<span @click="goRegister">去注册</span></div>
      </div>

      <!-- 协议 -->
      <div class="login-rule">
        <span class="login-rule_check" :class="{ active: agreed }" @click="agreed = !agreed"></span>
        <span>登录即同意</span>
        <span class="login-rule_link" @click="goAgreement(1)">《用户协议》</span>
        <span>和</span>
        <span class="login-rule_link" @click="goAgreement(2)">《隐私政策》</span>
      </div>
    </div>

    <div v-if="toast.show" class="toast-mask">{{ toast.text }}</div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { userApi } from '@/api/user'

const router = useRouter()
const store = useUserStore()

const mode = ref('sms') // sms | password（原站默认验证码登录）
const agreed = ref(false)

/* 星点层：与原站同参数（499@2px/25s、200@3px/50s、100@5px/75s，紫色 40% 透明，坐标 0~93.6rem） */
const starLayers = (() => {
  let seed = 20260510
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }
  const makeShadow = (count) => {
    const arr = []
    for (let i = 0; i < count; i++) {
      arr.push(`${(rand() * 93.4 + 0.2).toFixed(5)}rem ${(rand() * 93.3 + 0.03).toFixed(5)}rem rgba(106,33,174,.4)`)
    }
    return arr.join(',')
  }
  return [
    { name: 'start1', size: 2, shadow: makeShadow(499), anim: 'starScroll 25s linear infinite', delay: '-10s' },
    { name: 'start2', size: 3, shadow: makeShadow(200), anim: 'starScroll 50s linear infinite', delay: '-8s' },
    { name: 'start3', size: 5, shadow: makeShadow(100), anim: 'starScroll 75s linear infinite', delay: '-5s' },
  ].map(l => ({ ...l, anim: `${l.anim} ${l.delay} backwards` }))
})()

const form = reactive({
  mobileNumber: '',
  password: '',
  invitationCode: '',
})

const phoneValid = computed(() => /^1\d{10}$/.test(form.mobileNumber))
const formValid = computed(() => {
  if (!phoneValid.value) return false
  if (mode.value === 'password') return form.password.length > 0
  return false
})

function toggleMode() {
  mode.value = mode.value === 'password' ? 'sms' : 'password'
}

// 验证码模式：发送成功后跳独立验证码登录页（原站 navigateTo /pages/login/sms?phone=xx&code=xx）
async function sendSms() {
  if (!phoneValid.value) return showToast('请输入正确的手机号')
  await userApi.getSMSCode(form.mobileNumber)
  showToast('短信发送成功')
  router.push({
    path: '/pages/login/sms',
    query: { phone: form.mobileNumber, code: form.invitationCode || '' },
  })
}

async function submit() {
  if (!/^1\d{10}$/.test(form.mobileNumber)) return showToast('请输入正确的手机号')
  if (!agreed.value) return showToast('请先阅读并同意用户协议和隐私政策')
  if (mode.value === 'password' && !form.password) return showToast('请输入密码')

  if (mode.value === 'password') {
    if (!form.password) return showToast('请输入密码')
    try {
      await store.loginByPassword({
        mobileNumber: form.mobileNumber,
        password: form.password,
        invitationCode: form.invitationCode,
      })
      router.replace('/pages/home/index')
    } catch (e) {
      showToast(e.msg || '登录失败')
    }
  }
}

function goRegister() {
  // 原站：携带当前邀请码跳注册页
  router.push({ path: '/pages/login/register', query: { code: form.invitationCode || '' } })
}
function goAgreement(type) {
  router.push({ path: '/pages/setting/agreement', query: { type } })
}

/* 轻量 toast（原站 uni.showToast 顶部浮层） */
const toast = ref({ show: false, text: '' })
let toastTimer = null
function showToast(text) {
  toast.value = { show: true, text }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value.show = false), 2000)
}
</script>

<script>
export default { name: 'LoginIndex' }
</script>

<style scoped>
.login { position: fixed; inset: 0; width: 100%; max-width: 480px; margin: 0 auto; overflow: hidden; }
.login-bg { position: absolute; inset: 0; z-index: 0; }
.login-bg > div { position: relative; border-radius: 50%; background: transparent; }
.login-con {
  position: relative;
  min-height: 100%;
  z-index: 10;
  background: url('/static/images/common/grain.png') no-repeat top / 100%;
  padding: 9.375rem 2.71875rem 4.6875rem;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.login-logo { width: 6.25rem; height: 6.25rem; border-radius: 1.25rem; }
.login-form { width: 100%; margin-top: 3.75rem; }
.flex-row { display: flex; align-items: center; }
.login-form_input {
  height: 3.03125rem;
  background: #f7f7f7;
  border-radius: 0.59375rem;
  width: 100%;
  margin-bottom: 1.09375rem;
  padding: 0 0.9375rem;
  display: flex;
  align-items: center;
}
.login-form_label {
  font-family: "HarmonyOS MEDIUM", "PingFang SC", sans-serif;
  font-weight: 700;
  font-size: 0.875rem;
  color: #323233;
  width: 3.75rem;
  flex-shrink: 0;
}
.login-form_input input { flex: 1; height: 100%; font-size: 0.875rem; }.login-form_type {
  margin: 0.9375rem 0 0.9375rem auto;
  width: fit-content;
  font-size: 0.6875rem;
  color: #666;
  cursor: pointer;
}
.login-btn {
  width: 100%;
  height: 3.3125rem;
  line-height: 3.3125rem;
  border-radius: 0.59375rem;
  color: #fff;
  font-size: 1rem;
  text-align: center;
}
.bg-primary { background: var(--c-primary); }
.bg-primary_half { background: var(--c-primary-half); }
.login-register { text-align: center; margin-top: 1.25rem; font-size: 0.8125rem; color: var(--c-primary); }
.login-register span { cursor: pointer; }
.login-rule {
  position: absolute;
  bottom: 3.125rem;
  left: 0;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  color: #bdbdbd;
  font-size: 0.75rem;
}
.login-rule_check {
  width: 1.5625rem;
  height: 1.5625rem;
  transform: scale(0.55);
  border-radius: 50%;
  border: 1px solid #bdbdbd;
  position: relative;
  cursor: pointer;
}
.login-rule_check.active { border-color: var(--c-primary); }
.login-rule_check.active::before {
  content: "";
  position: absolute;
  inset: 0;
  margin: auto;
  width: 50%;
  height: 50%;
  border-radius: 50%;
  background: var(--c-primary);
}
.login-rule_link { color: #666; cursor: pointer; }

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
</style>

<style>
/* 星点滚动动画（keyframes 须全局作用域，scoped 会加 hash 导致内联 animation 引用不到） */
@keyframes starScroll {
  0% { transform: translateY(0); }
  to { transform: translateY(-100vh); }
}
</style>

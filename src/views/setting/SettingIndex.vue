<template>
  <!-- 原站 pages/setting/index data-v-969eb84b：bg-template 紫渐变 + 3 组 cell 卡 -->
  <div class="cpage setting flex flex-direction">
    <div class="nav">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="nav-title">设置中心</div>
    </div>

    <div class="flex-sub bg-root overflow-scroll">
      <!-- 第一组 -->
      <div class="setting-cells bg-white overflow-hidden">
        <div v-for="c in cells1" :key="c.icon" class="cell flex align-center" @click="onAction(c)">
          <img class="cell-pic" :src="'/static/images/setting/' + c.icon + '.png'" alt="" />
          <div class="flex-sub cell-lt">{{ c.label }}</div>
          <svg class="cell-arrow" viewBox="0 0 8 14" width="5" height="9"><path d="M1 1l6 6-6 6" fill="none" stroke="rgba(30,30,30,.2)" stroke-width="2" stroke-linecap="round"/></svg>
        </div>
      </div>

      <!-- 第二组：关于我们 / 隐私协议 -->
      <div class="setting-cells bg-white overflow-hidden">
        <div v-for="c in cells2" :key="c.icon" class="cell flex align-center" @click="onAction(c)">
          <img class="cell-pic" :src="'/static/images/setting/' + c.icon + '.png'" alt="" />
          <div class="flex-sub cell-lt">{{ c.label }}</div>
          <svg class="cell-arrow" viewBox="0 0 8 14" width="5" height="9"><path d="M1 1l6 6-6 6" fill="none" stroke="rgba(30,30,30,.2)" stroke-width="2" stroke-linecap="round"/></svg>
        </div>
      </div>

      <!-- 第三组：注销账号 / 退出登录（已登录时显示） -->
      <div v-if="getToken()" class="setting-cells bg-white overflow-hidden">
        <div class="cell flex align-center" @click="showLogoff = true">
          <img class="cell-pic" src="/static/images/setting/remove.png" alt="" />
          <div class="flex-sub cell-lt">注销账号</div>
          <svg class="cell-arrow" viewBox="0 0 8 14" width="5" height="9"><path d="M1 1l6 6-6 6" fill="none" stroke="rgba(30,30,30,.2)" stroke-width="2" stroke-linecap="round"/></svg>
        </div>
        <div class="cell flex align-center" @click="logout">
          <img class="cell-pic" src="/static/images/setting/logout.png" alt="" />
          <div class="flex-sub cell-lt">退出登录</div>
          <svg class="cell-arrow" viewBox="0 0 8 14" width="5" height="9"><path d="M1 1l6 6-6 6" fill="none" stroke="rgba(30,30,30,.2)" stroke-width="2" stroke-linecap="round"/></svg>
        </div>
      </div>
    </div>

    <!-- 注销账号确认弹窗（原站 popup data-v-32f15664） -->
    <div v-if="showLogoff" class="logoff-mask flex align-center justify-center" @click.self="showLogoff = false">
      <div class="popup bg-white">
        <div class="popup-title text-center">注销账号</div>
        <div class="popup-content">注销后您的账号数据将无法恢复，确定要注销吗？</div>
        <div class="popup-foot flex">
          <div class="flex-sub popup-foot_btn text-center" @click="showLogoff = false">取消</div>
          <div class="flex-sub popup-foot_btn text-center text-primary" @click="onLogoff">确定</div>
        </div>
      </div>
    </div>

    <div v-if="toast" class="setting-toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { userApi, getToken, clearAuth } from '@/api/user'

const router = useRouter()

// 原站 chunk 实测配置：公众号 → agreement?type=9，关于我们 → type=4，隐私协议 → type=2
const cells1 = [
  { icon: 'account', path: '/pages/setting/account', label: '个人信息' },
  { icon: 'auth', path: '/pages/setting/auth', label: '实名认证' },
  { icon: 'password', path: '/pages/setting/password', label: '登录密码' },
  { icon: 'safe', path: '/pages/setting/safe', label: '操作密码' },
  { icon: 'wechat', path: '/pages/setting/agreement?type=9', label: '公众号' },
  { icon: 'address', path: '', label: '收货地址' },
]
const cells2 = [
  { icon: 'about', path: '/pages/setting/agreement?type=4', label: '关于我们' },
  { icon: 'agreement', path: '/pages/setting/agreement?type=2', label: '隐私协议' },
]

const showLogoff = ref(false)
const toast = ref('')
let toastTimer = null
function showToast(msg) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 1800)
}

function onAction(c) {
  if (c.path) router.push(c.path)
  else showToast('暂未开放')
}

// 退出登录：原站清空全部 store 后 reLaunch 到登录页
function logout() {
  clearAuth()
  router.replace('/pages/login/index')
}

async function onLogoff() {
  await userApi.logOff()
  showLogoff.value = false
  showToast('注销成功')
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
.setting { background: linear-gradient(to bottom, #6a21ae, #9e59de 15%, #fff 27.31%, #fff) no-repeat top / 100% 49.375rem; }
.nav { position: relative; height: 2.75rem; display: flex; align-items: center; justify-content: center; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.nav-title { font-size: 1rem; font-weight: 500; color: #fff; }
.bg-root { background-color: #f6f6f6; }
.setting-cells { margin: 0.90625rem 0.90625rem 0; border-radius: 0.6875rem; }
.setting-cells:first-child { margin-top: 0.3125rem; }
.cell { height: 3.40625rem; margin: 0 0.90625rem; font-size: 0.84375rem; border-bottom: 1px solid #f5f5f5; cursor: pointer; }
.cell:last-of-type { border-bottom: 0; }
.cell-pic { width: 1.25rem; height: 1.25rem; margin-right: 0.53125rem; flex-shrink: 0; }
.cell-lt { font-weight: 500; color: #1e1e1e; }
.cell-arrow { flex-shrink: 0; }
.popup { width: 16.40625rem; padding-top: 1.3125rem; }
.popup-title { font-size: 1.125rem; font-weight: 500; color: #1e1e1e; }
.popup-content { width: 100%; color: #9e9e9e; line-height: 1.40625rem; padding: 1.0625rem; font-size: 0.875rem; }
.popup-foot { border-top: 1px solid #eee; margin-top: 0.3125rem; }
.popup-foot_btn { height: 2.78125rem; font-size: 0.9375rem; line-height: 2.78125rem; }
.popup-foot_btn + .popup-foot_btn { border-left: 1px solid #eee; }
.logoff-mask { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); z-index: 999; }
.setting-toast { position: fixed; left: 50%; bottom: 20%; transform: translateX(-50%); background: rgba(0, 0, 0, 0.75); color: #fff; font-size: 0.8125rem; padding: 0.5rem 0.9375rem; border-radius: 0.375rem; z-index: 1000; white-space: nowrap; }
</style>

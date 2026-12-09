<template>
  <!-- 原站 pages/setting/account data-v-2714ef0e：头像/昵称/手机号 + 底部提交 -->
  <div class="cpage account flex flex-direction">
    <div class="nav">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="nav-title">个人信息</div>
    </div>

    <div class="account-info flex-sub bg-root overflow-scroll">
      <div class="bg-white">
        <!-- 头像行（点击上传） -->
        <div class="field flex align-center field-bb">
          <div class="field-label">头像：</div>
          <div class="flex-sub"></div>
          <img class="avatar" :src="user.pictureUrl" alt="" @click="chooseAvatar" />
        </div>
        <!-- 昵称行（右侧输入 + 箭头） -->
        <div class="field flex align-center field-bb">
          <div class="field-label">昵称：</div>
          <div class="flex-sub field-input">
            <input v-model="nickName" type="text" :placeholder="user.userName || '请输入昵称'" class="input-right" />
          </div>
          <svg viewBox="0 0 8 14" width="7" height="12"><path d="M1 1l6 6-6 6" fill="none" stroke="#1e1e1e" stroke-width="1.5" stroke-linecap="round"/></svg>
        </div>
        <!-- 手机号行（只读） -->
        <div class="field flex align-center">
          <div class="field-label">手机号：</div>
          <div class="flex-sub field-value">{{ user.mobileNumber || '-' }}</div>
        </div>
      </div>
    </div>

    <div class="foot">
      <div class="foot-btn bg-primary" @click="onSubmit">提交</div>
    </div>

    <div v-if="toast" class="account-toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { userApi, getUser, setUser } from '@/api/user'

const router = useRouter()
const user = ref(getUser() || {})
const nickName = ref('')
const toast = ref('')
let toastTimer = null
function showToast(msg) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 1800)
}

// 原站：uni.chooseImage → uploadAvatar（<5M 校验），本地演示用文件直读
function chooseAvatar() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = () => {
    const f = input.files[0]
    if (!f) return
    if (f.size > 5 * 1024 * 1024) return showToast('请选择小于5M的图片')
    const url = URL.createObjectURL(f)
    user.value = { ...user.value, pictureUrl: url }
    setUser(user.value)
    showToast('上传成功')
  }
  input.click()
}

async function onSubmit() {
  if (!nickName.value) return showToast('昵称不能为空')
  await userApi.updateNickname({ nickName: nickName.value })
  user.value = getUser() || user.value
  showToast('修改成功')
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
.account-info { padding: 2.65625rem 0.90625rem 0; }
.account-info > div { border-radius: 0.6875rem; }

.field { padding: 0 0.9375rem; height: 3.40625rem; font-size: 0.84375rem; }
.field-bb { border-bottom: 1px solid #efefef; }
.field-label { color: #1e1e1e; font-weight: 500; }
.avatar { width: 3.125rem; height: 3.125rem; border-radius: 50%; object-fit: cover; cursor: pointer; }
.field-input { padding-left: 0.9375rem; }
.input-right { width: 100%; text-align: right; font-size: 0.84375rem; color: #1e1e1e; }
.field-value { text-align: right; color: #9e9e9e; }
.foot { padding: 0.625rem 0.90625rem calc(0.625rem + env(safe-area-inset-bottom)); background: #fff; }
.foot-btn { height: 2.96875rem; line-height: 2.96875rem; text-align: center; border-radius: 2.96875rem; font-size: 1.0625rem; font-weight: 500; color: #fff; cursor: pointer; }
.bg-primary { background-color: #6a21ae; }
.account-toast { position: fixed; left: 50%; bottom: 20%; transform: translateX(-50%); background: rgba(0, 0, 0, 0.75); color: #fff; font-size: 0.8125rem; padding: 0.5rem 0.9375rem; border-radius: 0.375rem; z-index: 1000; white-space: nowrap; }
</style>

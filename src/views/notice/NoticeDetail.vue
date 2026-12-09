<template>
  <div class="ndetail-page">
    <!-- 导航：官方公告 -->
    <div class="nav">
      <div class="nav-back" @click="goBack">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="nav-title">官方公告</div>
    </div>

    <div class="ndetail-scroll">
      <!-- 面包屑：公告 › 类型（点击回列表，原站 switchTab /pages/notice/index） -->
      <div class="ndetail-crumb flex text-xs align-center" @click="goBack">
        <span> 公告 </span>
        <svg class="crumb-arrow" viewBox="0 0 6 10" width="5" height="8"><path d="M1 1l4 4-4 4" fill="none" stroke="#333" stroke-width="1.5" stroke-linecap="round"/></svg>
        <span class="text-primary" :class="'notice-type_' + (info.type || '')" style="background: none"></span>
      </div>

      <!-- 正文（原站 notice 组件 data-v-9cc9de38） -->
      <div class="notice width-full">
        <div class="notice-title text-lg text-medium">{{ info.title }}</div>
        <div class="notice-time text-grey">{{ info.visibleTime }}</div>
        <img class="notice-img" :src="info.imageUrl" alt="" />
        <div class="ndetail-dear weight-xm text-df">
          <div>亲爱的元初数藏用户：</div>
          <div class="ndetail-hello">您好！</div>
        </div>
        <!-- 富文本正文（原站 rich-text nodes=content） -->
        <div class="notice-content" v-html="info.content"></div>

        <!-- 风险提示（原站固定文案，内联样式逐项还原） -->
        <div class="ndetail-risk">
          <div class="risk-title">【风险提示】:</div>
          <div class="risk-text"> 发售的数字藏品仅具备收藏欣赏价值，官方对藏品价格不构成任何指导意义，请谨慎购买，严防炒作。 </div>
          <div class="risk-title risk-gap">【郑重提醒广大用户】:</div>
          <div class="risk-text risk-mb"> 平台对于使用第三方工具锁单、抢单;以平台的名义进行承诺收益、承诺回购、非法集资、非法吸收公共存款;为了非法目的进行拉人头、要求缴纳入门费、团队计酬返利等涉嫌传销的行为或故意从事旨在对平台、平台用户或服务的履行造成不利影响的等行为秉持零容忍态度，一经发现将采取封号、冻结等措施。请大家规范抢购，不要轻信此类第三方工具或任何非官方的抢购信息，避免造成个人财产损失! </div>
          <div class="risk-text"> 根据国家反洗钱、反诈骗等法律法规规定，特提醒广大用户严格遵守国家法律法规，禁止在平台进行洗钱、诈骗、赌博、开设赌场、非法集资、非法融资、传销等违法行为，否则一经平台查实，将对您的账号作出封禁、冻结等处理，并移交国家司法机关追究其法律责任。 </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { noticeApi } from '@/api/notice'

const route = useRoute()
const router = useRouter()
const info = ref({})
const TYPE_TEXT = { 1: '活动公告', 2: '权益公告', 3: '合成公告', 4: '运营公告', 5: '空投公告', 6: '寄售公告' }

onMounted(async () => {
  const data = await noticeApi.detail(route.query.id)
  if (data) info.value = data
  // 面包屑类型文字由 CSS ::before 输出（同列表页标签），此处同步 title
  if (info.value.type) TYPE_TEXT[info.value.type] && (document.title = '官方公告')
})

function goBack() {
  router.push('/pages/notice/index')
}
</script>

<style>
/* 原站详情页 type span 为空（::before 文字是列表组件 scoped 样式，详情页不生效） */
</style>

<style scoped>
.ndetail-page {
  min-height: 100vh;
  background: #fff;
  display: flex;
  flex-direction: column;
}
.nav {
  position: relative;
  height: 2.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
}
.nav-title { font-size: 1rem; font-weight: 500; color: #000; }
.nav-back {
  position: absolute; left: 0.75rem; top: 0; bottom: 0;
  width: 2rem; display: flex; align-items: center;
  cursor: pointer;
}
.ndetail-scroll { flex: 1; overflow-y: auto; }

/* 面包屑：margin 0 30rpx，right-big 图标 16rpx */
.ndetail-crumb { margin: 0.375rem 0.9375rem; cursor: pointer; }
.crumb-arrow { margin: 0 0.1875rem; }

/* notice 容器：padding .3125rem .90625rem */
.notice { padding: 0.3125rem 0.90625rem; width: 100%; }
.notice-title { line-height: 1.5rem; margin-bottom: 1.25rem; font-size: 1rem; font-weight: 500; color: #000; }
.notice-time { margin-top: 0.625rem; font-size: 0.75rem; color: #999; }
.notice-img {
  width: 100%; height: 8.125rem; object-fit: cover;
  border-radius: 0.53125rem;
  margin: 0.9375rem 0 3.125rem;
  display: block; background: #f5f5f5;
}
.ndetail-dear { font-size: 0.875rem; color: #000; }
.ndetail-hello { margin: 1.25rem 0 1.25rem 1.875rem; }

/* 富文本：line-height 1.5rem / .8125rem / margin-bottom 5rem */
.notice-content { line-height: 1.5rem; font-size: 0.8125rem; margin-bottom: 5rem; color: #333; }
.notice-content :deep(p) { margin: 0; }
.notice-content :deep(img) { max-width: 100%; }

/* 风险提示（原站内联样式）：padding 30rpx 0 / 行高 40rpx / 字距 1px / 26rpx */
.ndetail-risk { padding: 0.9375rem 0; line-height: 1.25rem; letter-spacing: 1px; font-size: 0.8125rem; color: #444; }
.risk-title { margin-bottom: 0.9375rem; font-weight: 500; color: #000; }
.risk-gap { margin-top: 0.9375rem; }
.risk-text { color: #444; }
.risk-mb { margin-bottom: 0.9375rem; }

.text-lg { font-size: 1rem; }
.text-df { font-size: 0.875rem; }
.text-xs { font-size: 0.6875rem; color: #666; }
.text-grey { color: #999; }
.text-primary { color: #6a21ae; }
.text-medium { font-weight: 500; }
.weight-xm { font-weight: 600; }
</style>

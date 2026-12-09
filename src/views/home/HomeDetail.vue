<template>
  <div class="detail-page">
    <!-- 顶部导航：返回 + 收藏 -->
    <div class="detail-header">
      <div class="detail-header_btn detail-header_back" @click="goBack">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="detail-header_btn" @click="toggleFollow">
        <img :src="follow ? '/static/images/detail/star.png' : '/static/images/detail/star_primary.png'" class="detail-header_star" alt="收藏" />
      </div>
    </div>

    <!-- 主体滚动区 -->
    <div class="detail-scroll">
      <!-- 藏品展示区：背景=藏品图(cover) + 模糊渐暗遮罩 + 展台 -->
      <div class="detail-info" :style="{ backgroundImage: `url(${info.resourceUrl})` }">
        <!-- 藏品图（玻璃卡效果 + 3D 摇摆动画） -->
        <div class="detail-info_avatar">
          <img :src="info.resourceUrl" :alt="info.collectionName" />
        </div>
        <!-- 名称 -->
        <div class="detail-info_name text-center text-white">{{ info.collectionName }}</div>
        <!-- 发行/流通 标签 -->
        <div class="detail-tags flex justify-center">
          <div class="detail-info_tag">
            <span class="detail-info_tag_label">发行</span>
            <span class="text-white">{{ info.publishCount }}份</span>
          </div>
          <div class="detail-info_tag">
            <span class="detail-info_tag_label">流通</span>
            <span class="text-white">{{ info.circulationCount }}份</span>
          </div>
        </div>
        <!-- 区块链地址 -->
        <div class="detail-info_hash">
          <div class="hash flex align-center">
            <span class="hash-label">区块链地址</span>
            <span class="text-white hash-val">{{ maskHash }}</span>
            <img src="/static/images/detail/copy_white.png" class="hash-copy" alt="复制" @click="copyHash" />
          </div>
        </div>
      </div>

      <!-- 下方内容区（圆角顶） -->
      <div class="detail-bot">
        <!-- 藏品介绍 -->
        <div class="detail-grey">
          <div class="detail-title flex align-center">
            <span class="detail-title_en absolute">COLLECTION INTRODUCTION</span>
            <span class="detail-title_zh">藏品介绍</span>
          </div>
          <div class="detail-content" v-html="info.description"></div>
        </div>
        <!-- 藏品须知 -->
        <div class="detail-grey">
          <div class="detail-title flex align-center">
            <span class="detail-title_en absolute">COLLECTION NOTICE</span>
            <span class="detail-title_zh">藏品须知</span>
          </div>
          <div class="detail-content">{{ noticeText }}</div>
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="foot">
      <div class="foot-left">
        <div class="foot-price"><i>¥</i>{{ info.price }}</div>
        <div class="foot-market" @click="go('/pages/market/index')">
          市场列表
          <svg viewBox="0 0 8 12" width="5" height="8"><path d="M1.5 1L6.5 6L1.5 11" fill="none" stroke="#4d4d4d" stroke-width="1.5" stroke-linecap="round"/></svg>
        </div>
      </div>
      <!-- status=3 已结束 → 灰色"活动结束"；可购状态 → 紫色购买按钮 + 倒计时 -->
      <button class="foot-btn flex-sub" :class="canBuy ? 'bg-primary' : 'bg-grey'" @click="onBuy">
        {{ statusText }}
      </button>
    </div>

    <!-- toast -->
    <div v-if="toast" class="toast-mask">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { homeApi } from '@/api/home'

const route = useRoute()
const router = useRouter()

const info = ref({})
const follow = ref(false)
const toast = ref('')
let toastTimer = null

const noticeText =
  '数字藏品为虚拟数字商品，而非实物，仅限实名认证为年满18周岁，并小于60周岁的中国大陆用户购买。数字藏品的版权由发行方或原创者拥有，除另行取得版权拥有者书面同意外，用户不得将数字藏品用于任何商业用途。本商品一经售出，不支持退换。请勿对数字藏品进行炒作、场外交易、欺诈，或以任何其他非法方式进行使用。'

const maskHash = computed(() => {
  const h = info.value.contractAddress || ''
  if (h.length < 12) return h
  return `${h.slice(0, 5)}****${h.slice(-4)}`
})

// 原站状态：3=已结束（灰钮）；1=未开售(预约)；2=售卖中（紫钮 立即购买）
const canBuy = computed(() => info.value.status === 2)
const statusText = computed(() => {
  if (info.value.status === 3) return '活动结束'
  if (info.value.status === 1) return '预约'
  return '立即购买'
})

function showToast(msg) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 2000)
}

function goBack() {
  router.back()
}

function toggleFollow() {
  follow.value = !follow.value
  showToast(follow.value ? '收藏成功' : '已取消收藏')
}

function copyHash() {
  const h = info.value.contractAddress || ''
  if (navigator.clipboard) navigator.clipboard.writeText(h).catch(() => {})
  showToast('复制成功')
}

function go(path) {
  router.push(path)
}

function onBuy() {
  if (info.value.status === 3) return
  if (info.value.status === 1) {
    showToast('预约成功')
    return
  }
  showToast('购买流程建设中')
}

onMounted(async () => {
  const data = await homeApi.saleDetail(route.query.id || 68)
  if (data) {
    info.value = data
    follow.value = !!data.follow
  }
})
</script>

<script>
export default { name: 'HomeDetail' }
</script>

<style scoped>
.detail-page { display: flex; flex-direction: column; height: 100vh; background: #f6f6f6; }

/* 顶部导航 */
.detail-header {
  height: 3.625rem; flex-shrink: 0;
  padding: 0 0.9375rem;
  display: flex; align-items: center; justify-content: space-between;
  background: #fff;
}
.detail-header_btn { width: 1.59375rem; height: 1.59375rem; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.detail-header_back { background: transparent; }
.detail-header_star { width: 0.84375rem; height: 0.84375rem; }

/* 滚动区 */
.detail-scroll { flex: 1; overflow-y: auto; }

/* 藏品展示区：背景 cover + 模糊遮罩 + 展台图 */
.detail-info {
  position: relative;
  padding-top: 5.3125rem;
  background-repeat: no-repeat; background-position: top; background-size: cover;
}
.detail-info::after {
  content: ''; position: absolute; bottom: 0; left: 0; width: 100%; height: 100%;
  backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px);
  background:
    linear-gradient(to bottom, rgb(30 30 30 / 0%), #1e1e1e 15%, #1e1e1e) no-repeat bottom center / 100% 10.3125rem,
    url('/static/images/detail/stage.png') no-repeat center calc(100% - 6.875rem) / 21.25rem 7.1875rem;
  pointer-events: none;
}
.detail-info > * { position: relative; z-index: 1; }

/* 藏品图：玻璃卡 + 3D 摇摆 */
.detail-info_avatar {
  width: 12.875rem; height: 12.875rem; margin: auto;
  padding: 0.25rem;
  background: rgb(255 255 255 / 40%);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  animation: card 6s linear infinite alternate;
}
.detail-info_avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
@keyframes card {
  0% { transform: perspective(1000px) rotateY(0); }
  33% { transform: perspective(1000px) rotateY(-20deg); }
  66% { transform: perspective(1000px) rotateY(0); }
  to { transform: perspective(1000px) rotateY(20deg); }
}

/* 名称 / 标签 */
.detail-info_name { font-size: 1.40625rem; line-height: 1.5rem; margin-top: 7.8125rem; margin-bottom: 0.625rem; text-align: center; color: #fff; }
.detail-tags { display: flex; justify-content: center; }
.detail-info_tag {
  height: 0.9375rem; border-radius: 0.25rem; overflow: hidden;
  background: rgb(66 66 79 / 50%);
  font-size: 0.5625rem; display: flex; align-items: center;
  padding-right: 0.3125rem; width: fit-content; margin-top: 0.625rem;
}
.detail-info_tag + .detail-info_tag { margin-left: 0.625rem; }
.detail-info_tag_label { padding: 0 0.46875rem; line-height: 0.9375rem; color: #fff; background: #6a21ae; margin-right: 0.3125rem; }
.detail-info_tag .text-white { font-size: 0.625rem; line-height: 0.625rem; color: #fff; }

/* 区块链地址 */
.detail-info_hash { padding: 1.09375rem 1.25rem 1.5625rem; }
.detail-info_hash .hash { background: #151515; padding: 1.15625rem 1.71875rem; border-radius: 1.21875rem; display: flex; align-items: center; }
.hash-label { color: #999; font-size: 0.875rem; line-height: 0.975rem; margin-right: 0.9375rem; }
.hash-val { font-size: 0.875rem; line-height: 0.975rem; letter-spacing: 0.02em; color: #fff; }
.hash-copy { width: 0.9375rem; height: 0.9375rem; margin-left: 0.46875rem; cursor: pointer; }

/* 内容区 */
.detail-bot { overflow: hidden; transform: translateY(-0.625rem); border-radius: 0.53125rem 0.53125rem 0 0; background: #f6f6f6; padding-bottom: 0.375rem; }
.detail-grey { width: 100%; background: #fff; padding: 0.6875rem 0.9375rem 0.9375rem; margin-bottom: 0.375rem; color: #4d4d4d; }
.detail-title { margin-bottom: 0.9375rem; line-height: 1.5625rem; display: flex; align-items: center; position: relative; }
.detail-title_en { position: absolute; z-index: 0; font-size: 1.1875rem; font-weight: 700; color: #f2e5ff; bottom: -0.375rem; left: 0; }
.detail-title_zh { position: relative; z-index: 1; font-size: 1.03125rem; font-weight: 700; color: #1e1e1e; }
.detail-content { position: relative; z-index: 1; font-size: 0.84375rem; line-height: 1.375rem; word-break: break-all; }
.detail-content :deep(p) { margin: 0 0 0.375rem; }

/* 底部操作栏 */
.foot {
  flex-shrink: 0; display: flex; align-items: center;
  min-height: 5.625rem;
  padding: 0.625rem 1.0625rem calc(1.25rem + env(safe-area-inset-bottom));
  background: #fff;
}
.foot-left { margin-right: 2.1875rem; }
.foot-price { font-size: 1.25rem; font-weight: 700; color: #1e1e1e; line-height: 0.975rem; }
.foot-price i { font-style: normal; font-size: 70%; margin-right: 0.09375rem; }
.foot-market { font-size: 0.71875rem; color: #4d4d4d; display: flex; align-items: center; gap: 0.1875rem; margin-top: 0.1875rem; cursor: pointer; }
.foot-btn {
  height: 2.96875rem; line-height: 2.96875rem; text-align: center;
  border-radius: 2.96875rem; font-size: 1.0625rem; font-weight: 500; color: #fff;
  flex: 1; border: none; cursor: pointer;
}
.bg-grey { background: #a5a6a8; }

.toast-mask {
  position: fixed; top: 20%; left: 50%; transform: translateX(-50%);
  background: rgb(0 0 0 / 70%); color: #fff; font-size: 0.8125rem;
  padding: 0.5rem 0.75rem; border-radius: 0.5rem; max-width: 70%; z-index: 999;
}
</style>

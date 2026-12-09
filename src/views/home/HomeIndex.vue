<template>
  <div class="page">
    <InvitePoster v-model:show="inviteShow" />
    <TabBar>
      <!-- banner 轮播 -->
      <div class="home-banner">
        <div class="banner-track" :style="{ transform: `translateX(-${bannerIdx * 100}%)` }">
          <div v-for="(b, i) in banners" :key="i" class="banner-slide">
            <img :src="b.pictureUrl" :alt="b.title || 'banner'" />
          </div>
        </div>
        <div class="home-banner_indicator">
          <span
            v-for="(b, i) in banners"
            :key="i"
            class="home-banner_indicator_item"
            :class="{ active: bannerIdx === i }"
          ></span>
        </div>
      </div>

      <!-- 公告栏 -->
      <div class="home-notice-row" @click="go('/pages/notice/index')">
        <span class="home-notice_label">公告</span>
        <span class="home-notice_title uniline">{{ firstNotice }}</span>
        <img class="home-notice_more" src="/static/images/home/more.png" alt="更多" />
      </div>

      <!-- 金刚区 -->
      <div class="home-btns">
        <div
          v-for="btn in btns"
          :key="btn.text"
          class="home-btns_item"
          @click="btn.invite ? (inviteShow = true) : go(btn.path)"
        >
          <img :src="btn.icon" :alt="btn.text" />
          <span>{{ btn.text }}</span>
        </div>
      </div>

      <!-- 发售记录 -->
      <div class="home-cell">
        <div class="home-title">发售记录</div>
        <div class="home-title_row">
          <div class="tabs">
            <div class="tabs-block" :style="{ transform: `translateX(${tabIdx * 100}%)` }"></div>
            <div
              v-for="(t, i) in ['展映', '陈列']"
              :key="t"
              class="tabs-item"
              :class="{ active: tabIdx === i }"
              @click="tabIdx = i"
            >{{ t }}</div>
          </div>
          <div class="home-sort">
            <span :class="{ on: sortKey === 'price' }" @click="sortBy('price')">
              价格排序
              <svg class="arr" viewBox="0 0 10 12"><path d="M5 1L8 4.5H2L5 1Z"/><path d="M5 11L2 7.5H8L5 11Z"/></svg>
            </span>
            <span :class="{ on: sortKey === 'time' }" @click="sortBy('time')">
              时间排序
              <svg class="arr" viewBox="0 0 10 12"><path d="M5 1L8 4.5H2L5 1Z"/><path d="M5 11L2 7.5H8L5 11Z"/></svg>
            </span>
          </div>
        </div>

        <!-- 展映：藏品卡片 2 列网格 -->
        <div v-if="tabIdx === 0 && saleItems.length" class="sale-grid">
          <div v-for="c in saleItems" :key="c.id" class="item" @click="go('/pages/home/detail', { id: c.id })">
            <div class="collection">
              <div class="collection-top">
                <img class="collection-top_img" :src="c.resourceUrl" :alt="c.collectionName" />
                <div class="collection-top_mark">
                  <div class="mark_state" v-if="c.status === 3">已售罄</div>
                </div>
              </div>
              <div class="collection-bot">
                <div class="collection-name">{{ c.collectionName }}</div>
                <div class="mark_tag">发行{{ c.publishCount }}</div>
                <div class="collection-price"><i>¥</i>{{ c.price }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 陈列 / 无数据：空状态 -->
        <div v-if="tabIdx === 1 || !saleItems.length" class="nodata">
          <div class="nodata_img"></div>
          <div class="nodata_text">暂无数据</div>
        </div>
      </div>

      <!-- 实名提示条（固定于 tabbar 上方） -->
      <div class="auth">
        <span class="flex-sub">实名认证后才能购买藏品</span>
        <button class="auth-btn" @click="go('/pages/setting/auth')">去实名</button>
      </div>
    </TabBar>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import TabBar from '@/components/TabBar.vue'
import InvitePoster from '@/components/InvitePoster.vue'
import { homeApi } from '@/api/home'

const router = useRouter()
const inviteShow = ref(false)

const banners = ref([])
const notices = ref([])
const saleItems = ref([])
const bannerIdx = ref(0)
const tabIdx = ref(0)
const sortKey = ref('')
let bannerTimer = null

const firstNotice = computed(() => notices.value[0]?.title || '暂无公告')

/* 金刚区：文案与图标顺序 = 原站一致；路由映射已知页面 */
const btns = [
  { text: '活动中心', icon: '/static/images/home/1.png', path: '/pages/activity/index' },
  { text: '抽奖活动', icon: '/static/images/home/2.png', path: '/pages/home/lottery' },
  { text: '签到中心', icon: '/static/images/home/3.png', path: '/pages/home/sign' },
  { text: '加入社群', icon: '/static/images/home/4.png', path: '/pages/setting/agreement?type=6' },
  { text: '邀请好友', icon: '/static/images/home/5.png', path: '', invite: true },
  { text: '英雄世界', icon: '/static/images/home/6.png', path: '' },
  { text: '元初宇宙', icon: '/static/images/home/7.png', path: '/pages/home/earth' },
  { text: '虚拟地块', icon: '/static/images/home/8.png', path: '/pages/home/land' },
  { text: '超级节点', icon: '/static/images/home/9.png', path: '' },
  { text: '发售记录', icon: '/static/images/home/10.png', path: '/pages/home/sale' },
]

async function loadData() {
  banners.value = await homeApi.listBanners()
  notices.value = (await homeApi.noticeList()).list || []
  saleItems.value = (await homeApi.saleList({ drawSale: 0 })).list || []
  // banner 自动轮播
  bannerTimer = setInterval(() => {
    if (banners.value.length) bannerIdx.value = (bannerIdx.value + 1) % banners.value.length
  }, 4000)
}

function sortBy(key) {
  sortKey.value = key
  if (key === 'price') saleItems.value.sort((a, b) => a.price - b.price)
  if (key === 'time') saleItems.value.sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
}

function go(path, query) {
  if (!path) return
  // path 可能自带 ?type=6 查询串（如加入社群），router.push({path}) 会把它当路径字面量
  if (path.includes('?')) {
    const [p, qs] = path.split('?')
    const q = Object.fromEntries(new URLSearchParams(qs))
    return router.push({ path: p, query: q })
  }
  router.push({ path, query })
}

onMounted(loadData)
onUnmounted(() => clearInterval(bannerTimer))
</script>

<script>
export default { name: 'HomeIndex' }
</script>

<style scoped>
/* ── banner ── */
.home-banner { position: relative; height: 15.625rem; overflow: hidden; background: #1a1030; }
.banner-track { display: flex; height: 100%; transition: transform 0.4s ease; }
.banner-slide { flex: 0 0 100%; height: 100%; }
.banner-slide img { width: 100%; height: 100%; object-fit: cover; }
.home-banner_indicator { position: absolute; bottom: 0.3125rem; width: 100%; height: 0.9375rem; display: flex; justify-content: center; align-items: center; }
.home-banner_indicator_item { width: 0.3125rem; height: 0.3125rem; background: #222; border-radius: 50%; }
.home-banner_indicator_item + .home-banner_indicator_item { margin-left: 0.3125rem; }
.home-banner_indicator_item.active { width: 0.625rem; border-radius: 0.3125rem; background: #6a21ae; }

/* ── 公告 ── */
.home-notice-row { display: flex; align-items: center; background: #fff; padding: 0.8125rem 0.75rem 0.8125rem 0.8125rem; }
.home-notice_label {
  font-size: 0.625rem; line-height: 1.125rem; padding: 0 0.5rem; margin-right: 0.46875rem;
  border-radius: 0.3125rem; color: #ccb7ff;
  background: linear-gradient(to left, #4d10c5, #824dfe); flex-shrink: 0;
}
.home-notice_title { flex: 1; font-size: 0.8125rem; color: #323233; }
.home-notice_more { width: 1rem; height: 1rem; flex-shrink: 0; }

/* ── 金刚区 ── */
.home-btns {
  display: flex; flex-wrap: wrap; justify-content: space-between;
  padding: 0.78125rem 1.09375rem; gap: 0.9375rem 0.9375rem;
  border-top: 0.4375rem solid #f7f8fa; border-bottom: 0.4375rem solid #f7f8fa;
  background: #fff;
}
.home-btns_item { display: flex; flex-direction: column; align-items: center; width: 3rem; cursor: pointer; }
.home-btns_item img { width: 2.5rem; height: 2.5rem; }
.home-btns_item span { font-size: 0.75rem; color: #000; line-height: 1rem; }

/* ── 发售记录 ── */
.home-cell { background: #fff; padding: 0.8125rem; }
.home-title { font-size: 0.9375rem; line-height: 1rem; margin-bottom: 0.75rem; }
.home-title_row { display: flex; align-items: center; justify-content: space-between; }
.tabs {
  position: relative; height: 1.75rem; width: 6.25rem; padding: 2px;
  background: #f5f5f5; border-radius: 0.4375rem; display: flex;
}
.tabs-block {
  position: absolute; left: 2px; top: 2px; width: 3rem; height: calc(1.75rem - 5px);
  border-radius: 0.28125rem; background: #fff; transition: all 0.3s; z-index: 0;
}
.tabs-item {
  position: relative; z-index: 1; flex: 1; line-height: calc(1.75rem - 3px);
  text-align: center; font-size: 0.75rem; color: #999; transition: all 0.3s; cursor: pointer;
}
.tabs-item.active { color: #6a21ae; }
.home-sort { font-size: 0.75rem; color: #999; display: flex; gap: 0.75rem; }
.home-sort span { cursor: pointer; display: inline-flex; align-items: center; gap: 0.1875rem; }
.home-sort span.on { color: #6a21ae; }
.arr { width: 0.5rem; height: 0.625rem; fill: currentColor; }

/* ── 卡片列表（2 列网格） ── */
.sale-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.75rem 0.9375rem; margin-top: 0.625rem; }
.item { position: relative; cursor: pointer; }
.collection-top { position: relative; width: 10.125rem; height: 10.125rem; border-radius: 0.53125rem; overflow: hidden; }
.collection-top_img { width: 100%; height: 100%; object-fit: cover; display: block; }
.mark_state {
  position: absolute; top: 0; left: 0;
  width: 3.46875rem; height: 1.28125rem; font-size: 0.625rem; line-height: 1.28125rem;
  text-align: center; color: #fff; background: rgb(0 0 0 / 70%); border-radius: 0.625rem;
}
.collection-bot { margin-top: 0.4375rem; }
.collection-name { font-size: 0.75rem; font-weight: 500; color: #000; }
.mark_tag {
  margin: 0.3125rem 0; width: fit-content; height: 0.875rem; line-height: 0.8125rem;
  border: 1px solid #f2f2f2; color: #999; font-size: 0.5rem; border-radius: 0.875rem; padding: 0 0.3125rem;
}
.collection-price { font-size: 1rem; font-weight: 900; color: #000; }
.collection-price i { font-style: normal; font-size: 70%; margin-right: 0.09375rem; }

/* ── 空状态 ── */
.nodata { padding: 1rem 0; }
.nodata_img {
  height: 10.8125rem; background: url('/static/images/common/noData.png') no-repeat center / contain;
}
.nodata_text { text-align: center; font-size: 0.75rem; color: #999; margin-top: 0.5rem; }

/* ── 实名提示条 ── */
.auth {
  position: fixed; left: 50%; transform: translateX(-50%);
  bottom: calc(70px + env(safe-area-inset-bottom)); width: 100%; max-width: 480px;
  height: 3.125rem; padding: 0 0.625rem;
  background: rgb(0 0 0 / 80%); display: flex; align-items: center; color: #fff;
  font-size: 0.8125rem; z-index: 99;
}
.flex-sub { flex: 1; }
.auth-btn {
  width: 5rem; height: 1.71875rem; border-radius: 1.71875rem;
  background: #6a21ae; color: #fff; font-size: 0.8125rem; text-align: center; line-height: 1.71875rem;
}
</style>

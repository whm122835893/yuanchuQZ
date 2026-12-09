<template>
  <div class="mlist-page" @scroll="onScroll">
    <!-- 滚动后出现的吸顶导航（原站：opacity=scrollTop/460upx，68rpx 缩略图+名称） -->
    <div class="mlist-navbar bg-white" :style="{ opacity: navbarOpacity }">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="flex align-center mlist-navbar_title">
        <img class="mlist-navbar_pic" :src="info.resourceUrl || info.imageUrl" alt="" />
        <span>{{ info.collectionName || info.name }}</span>
      </div>
    </div>

    <div class="mlist-scroll">
      <!-- 头部：藏品大图背景 + 返回/收藏圆钮 + 白色信息卡（原站 market-header data-v-d2ce6217） -->
      <div class="market-header" :style="{ backgroundImage: `url(${info.resourceUrl || info.imageUrl})` }">
        <div class="flex align-center justify-between">
          <div class="market-header_btn" @click="router.back()">
            <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
          </div>
          <div class="market-header_btn" @click="toggleFollow">
            <img :src="info.follow ? '/static/images/market/star.png' : '/static/images/market/star_white.png'" style="width: 0.84375rem; height: 0.84375rem" alt="收藏" />
          </div>
        </div>
        <div class="market-header_info flex align-center bg-white">
          <img class="mlist-header_pic" :src="info.resourceUrl || info.imageUrl" alt="" />
          <div>
            <div class="text-lx">{{ info.collectionName || info.name }}</div>
            <div class="flex">
              <div class="market-header_info_tag flex align-center">
                <div class="market-header_info_tag_label">发行</div>
                <span class="weight-xm">{{ info.publishCount }}份 </span>
              </div>
              <div class="market-header_info_tag flex align-center">
                <div class="market-header_info_tag_label">流通</div>
                <span class="weight-xm">{{ info.circulationCount }}份 </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 市场价格 / 相关公告 tab（原站 line：色 #999 active #000 线宽 70rpx 字 26rpx 行高 65rpx） -->
      <div class="market-top">
        <div class="market-top_type">
          <span
            v-for="(t, i) in topTabs"
            :key="t"
            class="mlist-type_tab text-center text-medium"
            :class="{ active: topIdx === i }"
            @click="topIdx = i"
          >{{ t }}</span>
        </div>

        <!-- 寄售/求购/委托 分段 tab + 排序三角（仅市场价格 tab 显示） -->
        <div v-if="topIdx === 0" class="flex align-center market-top_tab">
          <div class="flex align-center market-top_tab_lt">
            <div class="tabs flex">
              <span
                v-for="(t, i) in subTabs"
                :key="t.label"
                class="tabs-item text-center text-medium flex-sub flex align-center justify-center"
                :style="{ color: subIdx === i ? '#6A21AE' : '' }"
                @click="switchSub(i)"
              >{{ t.label }}<img v-if="t.lock" src="/static/images/market/lock_grey.png" class="mlist-lock" alt="" /></span>
              <span class="tabs-block absolute" :style="blockStyle"></span>
            </div>
          </div>
          <div
            v-for="(s, si) in subTabs[subIdx].sort || []"
            :key="si"
            class="triangle"
            @click="toggleSort(s.values)"
          >
            <span>{{ s.label }}</span>
            <span class="triangle-con">
              <i class="triangle-con_top" :class="{ active: subTabs[subIdx].orderByType === s.values[0] }"></i>
              <i class="triangle-con_bot" :class="{ active: subTabs[subIdx].orderByType === s.values[1] }"></i>
            </span>
          </div>
        </div>
      </div>

      <!-- 列表区 -->
      <div class="mlist-list">
        <!-- 市场价格：寄售/求购/委托 -->
        <template v-if="topIdx === 0">
          <div
            v-for="it in marketItems"
            :key="it.id"
            class="market-item flex align-center justify-between"
            @click="goItem(it)"
          >
            <div>
              <div class="flex align-center mlist-item_title">
                <span style="margin-right: 1.25rem">{{ subIdx === 1 ? `委托数量:${it.count || ''}` : info.collectionName || info.name }}</span>
                <img v-if="it.collectionNo && it.status === 2" src="/static/images/market/lock_new.png" class="mlist-badge" alt="" />
                <img v-if="it.self" src="/static/images/market/mine.png" class="mlist-badge" alt="" />
              </div>
              <div v-if="it.collectionNo" class="text-medium weight-xm mlist-item_no"><span style="margin-right: 0.1875rem">#</span>{{ it.collectionNo || '-' }}</div>
              <div v-else class="mlist-item_empty"></div>
            </div>
            <div class="flex align-end flex-direction justify-center mlist-item_right">
              <div class="text-price text-medium weight-xm">{{ it.price || 0 }}</div>
              <div v-if="subIdx !== 2" class="market-item_pay flex align-center">支付钱包： <span class="market-item_pay_type">易</span></div>
            </div>
            <svg class="mlist-arrow" viewBox="0 0 6 10" width="6" height="9"><path d="M1 1l4 4-4 4" fill="none" stroke="#C1C1C1" stroke-width="1.5" stroke-linecap="round"/></svg>
          </div>
        </template>

        <!-- 相关公告（原站复用 notice 列表项组件 data-v-1d44bdcf） -->
        <template v-else>
          <div v-for="n in noticeItems" :key="n.id" class="notice flex" @click="router.push(`/pages/notice/detail?id=${n.id}`)">
            <div class="flex-sub flex flex-direction">
              <div class="notice-title">{{ n.title }}</div>
              <div class="notice-bottom flex justify-between align-end">
                <span class="notice-time">{{ n.visibleTime }}</span>
                <span class="notice-type text-center" :class="'notice-type_' + n.type"></span>
              </div>
            </div>
            <img class="notice-img" :src="`/static/images/notice/${n.type}.png`" alt="" />
          </div>
        </template>

        <div v-if="!list.length" class="nodata flex align-center justify-center"></div>
      </div>
    </div>

    <!-- 底部操作条（权限由 detailByCollectionId 控制） -->
    <div v-if="topIdx === 0 && showFoot" class="foot">
      <div v-if="footPrimary" class="foot-btn bg-primary flex-sub flex align-center justify-center" @click="onAction">
        {{ footPrimary }}
      </div>
      <div v-if="perm.quickBuy && subIdx === 0" class="foot-btn bg-grey flex-sub flex align-center justify-center mlist-foot_grey"> 快捷下单 </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { marketApi } from '@/api/market'
import { noticeApi } from '@/api/notice'
import { NOTICE_DETAILS } from '@/api/noticeData'
import { MARKET_ITEMS } from '@/api/marketData'

const route = useRoute()
const router = useRouter()

// 顶部 tab（原站 line：#999 / active #000 / 70rpx 线 / 26rpx 字 / 65rpx 行高）
const topTabs = ['市场价格', '相关公告']
const topIdx = ref(0)

// 分段 tab（原站 TTab：56rpx 高、bg #f5f5f5、active #6A21AE、lock 锁图标）
const subTabs = ref([
  { label: '寄售', api: 'listByCollectionId', lock: false, orderByType: 1, sort: [{ label: '价格', values: [1, 2] }, { label: '编号', values: [3, 4] }] },
  { label: '求购', api: 'wantToBuylist', lock: false, orderByType: 1, sort: [{ label: '单价', values: [1, 2] }] },
  { label: '委托', api: 'commissionedList', lock: false, sort: [] },
])
const subIdx = ref(0)
const marketItems = ref([])
const noticeItems = ref([])
const scrollTop = ref(0)

// 头部信息（原站从 store 取上一个页面传入的 collection，此处按 id 从市场列表 mock 取）
const info = ref({})
const perm = ref({})
const list = computed(() => (topIdx.value === 0 ? marketItems.value : noticeItems.value))

const navbarOpacity = computed(() => Math.min(1, scrollTop.value / 230))
const showFoot = computed(() => perm.value.batchBuy || perm.value.quickBuy || perm.value.wantToBuy || perm.value.commissionedBuy)
const footPrimary = computed(() => (subIdx.value === 1 ? (perm.value.wantToBuy ? '我要求购' : '') : subIdx.value === 2 ? (perm.value.commissionedBuy ? '我要委托' : '') : perm.value.batchBuy ? '批量下单' : ''))

// 分段 tab 白色滑块（原站：width/margin = calc((100%-5px)/n) * idx）
const blockStyle = computed(() => ({
  width: `calc((100% - 5px) / ${subTabs.value.length})`,
  marginLeft: `calc(${subIdx.value} * (100% - 5px) / ${subTabs.value.length})`,
}))

async function loadList() {
  const t = subTabs.value[subIdx.value]
  const collectionId = route.query.id
  const apiNames = { listByCollectionId: 'listByCollectionId', wantToBuylist: 'wantToBuylist', commissionedList: 'commissionedList' }
  const data = await marketApi[apiNames[t.api]]({ pageNo: 1, pageSize: 14, collectionId, orderByType: t.orderByType })
  marketItems.value = data.list || []
}

function switchSub(i) {
  if (subTabs.value[i].lock) {
    showToast(subTabs.value[i].label + '暂未开放') // 原站 TTab：lock 项点击 toast
    return
  }
  subIdx.value = i
  loadList()
}

function showToast(text) {
  const el = document.createElement('div')
  el.textContent = text
  el.style.cssText = 'position:fixed;top:40%;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.7);color:#fff;font-size:.8125rem;padding:.5rem .75rem;border-radius:.5rem;z-index:999;white-space:nowrap;'
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 1800)
}

// 排序三角：点当前档切另一档，否则切到升序档
function toggleSort(values) {
  const t = subTabs.value[subIdx.value]
  t.orderByType = t.orderByType === values[0] ? values[1] : values[0]
  loadList()
}

function goItem(it) {
  if (subIdx.value === 2) return // 委托项不可点
  if (subIdx.value === 1) {
    router.push(`/pages/market/sell?id=${it.id}`)
    return
  }
  if (it.self) return
  router.push(`/pages/market/detail?id=${it.id}`)
}

function toggleFollow() {
  info.value.follow = !info.value.follow
}
function onScroll(e) {
  scrollTop.value = e.target.scrollTop
}
function onAction() {
  // 原站 _e()：subIdx 1→market/purchase、2→market/entrust、0→batch（占位路由）
  if (subIdx.value === 1) return router.push(`/pages/market/purchase?id=${route.query.id}`)
  if (subIdx.value === 2) return router.push(`/pages/market/entrust?id=${route.query.id}`)
  router.push(`/pages/market/batch?id=${route.query.id}`)
}

onMounted(async () => {
  // 头部藏品信息：优先取市场列表 mock 里同 id 的条目
  const id = Number(route.query.id)
  const item = MARKET_ITEMS.find((i) => i.id === id)
  info.value = item || { collectionName: '定海神针', publishCount: 432700, circulationCount: 105500, resourceUrl: '/static/images/market/covers/823.jpg' }
  const [p, notices] = await Promise.all([
    marketApi.collectionDetail(id),
    noticeApi.list({ pageNo: 1, pageSize: 14, collectionId: id }),
  ])
  perm.value = p || {}
  // 原站：wantToBuy/commissionedBuy 为 false 时对应 tab 加锁
  subTabs.value[1].lock = !perm.value.wantToBuy
  subTabs.value[2].lock = !perm.value.commissionedBuy
  noticeItems.value = (notices.list || []).map((n) => {
    const d = NOTICE_DETAILS.find((x) => x.id === n.id)
    return d || n
  })
  loadList()
})
</script>

<style scoped>
.mlist-page { position: relative; min-height: 100vh; background: #fff; }

/* 吸顶导航 */
.mlist-navbar {
  position: fixed; top: 0; left: 0; right: 0; z-index: 20;
  height: 2.75rem; padding-bottom: 0.3125rem;
  display: flex; align-items: center;
  pointer-events: none;
}
.mlist-navbar_title { margin-left: 3.75rem; transform: translateY(-0.3125rem); font-size: 0.9375rem; font-weight: 500; color: #000; }
.mlist-navbar_pic { width: 2.125rem; height: 2.125rem; object-fit: cover; border-radius: 0.3125rem; margin-right: 0.625rem; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }

.mlist-scroll { padding-bottom: 1rem; }

/* 头部（原站 .market-header data-v-d2ce6217） */
.market-header {
  position: relative;
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100%;
  padding-top: 1.25rem;
}
.market-header::after {
  content: ""; position: absolute;
  width: calc(100% + 1px); left: 0; height: 80%; bottom: 0;
  background: linear-gradient(to top, #fff 15%, rgb(255 255 255 / 0%) 86%);
  pointer-events: none;
}
.market-header_btn {
  width: 1.59375rem; margin: 0 0.9375rem;
  border-radius: 50%; height: 1.59375rem;
  display: flex; justify-content: center; align-items: center;
  background: rgb(0 0 0 / 60%);
  cursor: pointer; z-index: 1;
}
.market-header_info {
  margin-top: 3.75rem;
  width: 100%; padding: 1.09375rem;
  transform: translateY(4.0625rem);
  border-radius: 1.125rem 1.125rem 0 0;
  z-index: 1;
}
.mlist-header_pic { width: 5.3125rem; height: 5.3125rem; object-fit: cover; border-radius: 1rem; margin-right: 1.09375rem; flex-shrink: 0; display: block; }
.text-lx { font-size: 1.0625rem; font-weight: 600; color: #000; }
.market-header_info_tag {
  border-radius: 0.1875rem; line-height: 0.4375rem;
  background: #f5f5f5; font-size: 0.625rem;
  height: 1.1875rem; width: fit-content;
  margin-top: 0.9375rem; overflow: hidden;
  padding-right: 0.3125rem; color: #333;
}
.market-header_info_tag + .market-header_info_tag { margin-left: 0.25rem; }
.market-header_info_tag_label { padding: 0 0.3125rem; line-height: 1.1875rem; background: #6a21ae; color: #fff; }
.market-header_info_tag > span { font-size: 0.625rem; margin-left: 0.25rem; line-height: 0.625rem; }

/* 市场价格/相关公告 tab */
.market-top { padding-top: 3.75rem; }
.market-top_type { margin-bottom: 0.75rem; padding: 0 1.09375rem; border-bottom: 1.5px solid #f5f5f5; display: flex; }
.mlist-type_tab {
  font-size: 0.8125rem; color: #999;
  line-height: 2.03125rem;
  margin-right: 1.5rem;
  cursor: pointer;
  position: relative;
}
.mlist-type_tab.active { color: #000; }
.mlist-type_tab.active::after {
  content: ""; position: absolute; left: 50%; transform: translateX(-50%); bottom: 0;
  width: 2.1875rem; height: 0.1875rem; border-radius: 0.1875rem; background: #000;
}

/* 分段 tab（原站 TTab data-v-e63582e8） */
.market-top_tab { padding: 0 1rem 0.4375rem; }
.market-top_tab_lt { margin-right: auto; background-color: #f5f5f5; border-radius: 1.75rem; }
.tabs { height: 1.75rem; width: 8.75rem; padding: 2px; background: #f5f5f5; border-radius: 0.4375rem; position: relative; }
.tabs-item {
  display: inline-block;
  line-height: 1.65625rem;
  transition: all 0.3s;
  color: #999;
  font-size: 0.75rem;
  z-index: 1;
  cursor: pointer;
}
.tabs-block { position: absolute; left: 2.5px; right: 0; top: 2.5px; transition: all 0.6s; height: calc(1.75rem - 5px); z-index: 0; border-radius: 0.28125rem; background-color: #fff; }
.mlist-lock { width: 0.5rem; height: 0.5rem; margin-left: 0.125rem; }

/* 排序三角（原站 .triangle） */
.triangle { font-size: 0.6875rem; color: #999; margin-left: 0.625rem; display: flex; align-items: center; cursor: pointer; }
.triangle-con { display: flex; flex-direction: column; }
.triangle-con_top, .triangle-con_bot { margin-left: 0.3125rem; height: 0.25rem; aspect-ratio: 2; transform: scale(0.8); background-color: #d9d9d9; }
.triangle-con_top { clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.triangle-con_top.active { background: #000; }
.triangle-con_bot { margin-top: 1px; clip-path: polygon(50% 100%, 100% 0, 0 0); }
.triangle-con_bot.active { background: #000; }

/* 列表（原站 .market-item data-v-d2ce6217） */
.mlist-list { padding: 0 1.09375rem; }
.market-item { padding-top: 0.96875rem; padding-bottom: 0.8125rem; height: 4.09375rem; font-size: 0.84375rem; border-bottom: 1px solid #eee; cursor: pointer; }
.mlist-item_title { margin-bottom: 0.5rem; color: #333; }
.mlist-badge { height: 1.1875rem; width: auto; margin-right: 0.53125rem; }
.mlist-item_no { color: #2e2e2e; font-size: 0.875rem; }
.mlist-item_empty { height: 1.375rem; }
.mlist-item_right { margin-left: auto; margin-right: 0.46875rem; text-align: right; }
.text-price { font-size: 1.1875rem; color: #6a21ae; }
.market-item_pay { color: #6d6d6d; font-size: 0.5625rem; margin-top: 0.1875rem; }
.market-item_pay_type { font-size: 0.4375rem; width: 0.6875rem; line-height: 0.75rem; height: 0.6875rem; background: #d8d8d8; color: #9e9e9e; text-align: center; border-radius: 0.125rem; margin-left: 0.15625rem; }
.mlist-arrow { flex-shrink: 0; }

/* 相关公告列表项（与 NoticeIndex 一致） */
.notice { padding: 0.8125rem 0; border-bottom: 1px solid rgb(238 238 238 / 60%); cursor: pointer; }
.notice-title { font-size: 0.8125rem; font-weight: 500; color: #333; line-height: 1.25rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.notice-bottom { margin-top: auto; padding-top: 0.375rem; }
.notice-time { font-size: 0.6875rem; color: #a5a6a8; }
.notice-type { width: 3.40625rem; height: 1.4375rem; line-height: 1.4375rem; border-radius: 0.28125rem; color: #fff; font-size: 0.65625rem; font-weight: 500; }
.notice-type::before { display: block; font-size: 0.65625rem; }
.notice-img { width: 6.25rem; height: 3.875rem; object-fit: cover; border-radius: 0.375rem; margin-left: 1.3125rem; flex-shrink: 0; display: block; }
.notice-type_1 { background: #ff81d7; } .notice-type_1::before { content: "活动公告"; color: #ffdef5; }
.notice-type_2 { background: #0b0b0b; } .notice-type_2::before { content: "权益公告"; color: #cdcdcd; }
.notice-type_3 { background: #6a21ae; } .notice-type_3::before { content: "合成公告"; color: #ddb8ff; }
.notice-type_4 { background: #0c0e5b; } .notice-type_4::before { content: "运营公告"; color: #9ea0ff; }
.notice-type_5 { background: #1ad1d1; } .notice-type_5::before { content: "空投公告"; color: #bfffff; }
.notice-type_6 { background: #227cff; } .notice-type_6::before { content: "寄售公告"; color: #c2dbff; }

/* 空状态 */
.nodata {
  width: 100%; min-height: 8.4375rem; padding-bottom: 1.5625rem;
  background: url('/static/images/common/noData.png') no-repeat center / 7.8125rem 7.8125rem;
}
.nodata::after { content: "暂无数据"; margin-top: 8.28125rem; color: #9e9e9e; font-size: 0.75rem; }

/* 底部操作条 */
.foot { display: flex; align-items: center; padding: 0.625rem 1.0625rem calc(1.25rem + env(safe-area-inset-bottom)); background: #fff; }
.foot-btn { height: 2.96875rem; line-height: 2.96875rem; text-align: center; border-radius: 2.96875rem; font-size: 1.0625rem; font-weight: 500; color: #fff; cursor: pointer; }
.bg-primary { background: #6a21ae; }
.bg-grey { background: #f7f7f7; color: #000; }
.mlist-foot_grey { margin-left: 0.53125rem; width: 6.25rem; flex: none; }

/* 工具类 */
.text-medium { font-weight: 500; }
.text-grey { color: #999; }
.flex { display: flex; }
.flex-sub { flex: 1; min-width: 0; }
.align-center { align-items: center; }
.align-end { align-items: flex-end; }
.justify-center { justify-content: center; }
.justify-between { justify-content: space-between; }
.flex-direction { flex-direction: column; }
.text-center { text-align: center; }
.bg-white { background: #fff; }
.weight-xm { font-weight: 600; }
.absolute { position: absolute; }
</style>

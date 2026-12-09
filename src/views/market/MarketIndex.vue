<template>
  <div class="market-page">
    <!-- 顶部：标题 + 我的资产（原站 market-top[data-v-83c24eb9]） -->
    <div class="market-top">
      <div class="flex align-center justify-between">
        <div class="market-title">藏品市场</div>
        <div class="market-top_btn flex align-center" @click="router.push('/pages/mine/index')">
          <img src="/static/images/market/icon.png" alt="" />
          <span>我的资产</span>
        </div>
      </div>

      <!-- 搜索框 -->
      <div class="market-search flex align-center">
        <img class="search-icon" src="/static/images/mine/search_grey.png" alt="" />
        <input v-model.trim="keyword" type="text" placeholder="搜索藏品" confirm-type="search" @keyup.enter="reload" />
      </div>

      <!-- 分类 tab（原站 line 组件：26rpx→active 32rpx，行高 50rpx，gap 60rpx，线 6rpx） -->
      <div class="market-tabs">
        <span
          v-for="(t, i) in tabs"
          :key="t.id"
          class="tab-item"
          :class="{ active: tabIdx === i }"
          @click="switchTab(i)"
        >{{ t.name }}</span>
      </div>

      <!-- 顶部 banner（原站 z-image 692×154rpx 圆角 23rpx，图 market/top.gif） -->
      <img class="market-banner" src="/static/images/market/top.gif" alt="" />
    </div>

    <!-- 表头：藏品名称 | 地板价 | 成交量 | 布局切换 -->
    <div class="market-list_th flex align-center justify-between">
      <div class="th_head">藏品名称</div>
      <div class="th_price triangle" @click="toggleSort('price')">
        <span>地板价</span>
        <div class="triangle-con">
          <div class="triangle-con_top" :class="{ active: orderByType === 1 }"></div>
          <div class="triangle-con_bot" :class="{ active: orderByType === 2 }"></div>
        </div>
      </div>
      <div class="th_count triangle" @click="toggleSort('count')">
        <span>成交量</span>
        <div class="triangle-con">
          <div class="triangle-con_top" :class="{ active: orderByType === 3 }"></div>
          <div class="triangle-con_bot" :class="{ active: orderByType === 3 }"></div>
        </div>
      </div>
      <img class="th_toggle" :src="gridMode ? '/static/images/market/layout_row.png' : '/static/images/market/layout_column.png'" alt="切换布局" @click="gridMode = !gridMode" />
    </div>

    <!-- 列表 -->
    <div v-if="gridMode" class="market-grid">
      <div v-for="i in list" :key="i.id" class="grid-card" @click="goDetail(i)">
        <div class="grid-card_imgbox">
          <img class="grid-card_img" :src="i.resourceUrl" :alt="i.name" />
          <div class="market-list_collect" @click.stop="toggleFollow(i)">
            <img :src="i.follow ? '/static/images/market/star.png' : '/static/images/market/star_white.png'" alt="" />
          </div>
        </div>
        <div class="grid-card_body">
          <div class="grid-card_name">{{ i.name }}</div>
          <div class="grid-card_pub">发行{{ i.publishCount || 0 }} / 流通{{ i.circulationCount || 0 }}</div>
          <div class="flex" style="margin-top: 0.3125rem;">
            <div class="flex-sub"><span class="text-grey" style="margin-right: 0.3125rem;">地板价</span>{{ i.limitUp ? '--' : '￥' + fmt(i.marketMinPrice) }}</div>
            <div class="flex-sub"><span class="text-grey" style="margin-right: 0.3125rem;">成交量</span>{{ fmt(i.dealCount) }}</div>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="market-rows">
      <div v-for="i in list" :key="i.id" class="row-card flex align-center" @click="goDetail(i)">
        <img class="row-card_img" :src="i.resourceUrl" :alt="i.name" />
        <div class="flex-sub" style="min-width: 0;">
          <div class="row-card_name">{{ i.name }}</div>
          <div class="row-card_pub">发行{{ i.publishCount || 0 }}/流通{{ i.circulationCount || 0 }}</div>
        </div>
        <img class="row-card_star" :src="i.follow ? '/static/images/market/star.png' : '/static/images/market/star_grey.png'" alt="关注" @click.stop="toggleFollow(i)" />
        <div class="row-card_price">{{ i.limitUp ? '--' : fmt(i.marketMinPrice) }}</div>
        <div class="row-card_count">{{ fmt(i.dealCount) }}</div>
      </div>
    </div>
    <div v-if="!list.length" class="nodata">
      <img src="/static/images/common/noData.png" alt="" />
      <div>暂无数据</div>
    </div>

    <TabBar />
  </div>
</template>

<script>
export default { name: 'MarketIndex' }
</script>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import TabBar from '@/components/TabBar.vue'
import { marketApi } from '@/api/market'

const router = useRouter()

const tabs = [
  { id: 98, name: '元初' },
  { id: 102, name: '再生' },
  { id: 97, name: '期待' },
  { id: 0, name: '我的关注' },
]

const keyword = ref('')
const tabIdx = ref(0)
const orderByType = ref(0)
const gridMode = ref(false) // 默认列表模式（原站截图 toggle 显示 layout_column 图标）
const list = ref([])

function fmt(n) {
  const v = Number(n || 0)
  return v % 1 === 0 ? String(v) : String(v)
}

async function reload() {
  const t = tabs[tabIdx.value]
  const data = await marketApi.marketList({
    pageNo: 1,
    pageSize: 14,
    collectionSeriousId: t.id || null,
    name: keyword.value,
    orderByType: orderByType.value,
    follow: t.id === 0 ? 1 : 0,
  })
  list.value = data.list || []
}

function switchTab(i) {
  tabIdx.value = i
  reload()
}

function toggleSort(kind) {
  if (kind === 'price') orderByType.value = orderByType.value === 1 ? 2 : 1
  else orderByType.value = orderByType.value === 3 ? 0 : 3
  reload()
}

async function toggleFollow(item) {
  if (item.follow) {
    await marketApi.unfollow(item.id)
    item.follow = false
  } else {
    await marketApi.follow(item.id)
    item.follow = true
  }
}

function goDetail(item) {
  // 原站：detail=true → 展台详情页；否则 → 藏品市场（流转记录）页
  if (item.detail) router.push(`/pages/market/detail?id=${item.id}`)
  else router.push(`/pages/market/list?id=${item.id}`)
}

onMounted(reload)
</script>

<style scoped>
.flex { display: flex; }
.align-center { align-items: center; }
.justify-between { justify-content: space-between; }
.flex-sub { flex: 1; min-width: 0; }
.text-grey { color: #a5a6a8; }

.market-page { min-height: 100vh; background: #fcfafc; padding-bottom: calc(70px + env(safe-area-inset-bottom)); }

/* 原站 market-top：padding(status+.9375rem) .90625rem 0 */
.market-top { padding: 2rem 0.90625rem 0; }
.market-title { font-size: 1rem; font-weight: 500; color: #000; }
.market-top_btn { background: #f0ecf9; font-size: 0.6875rem; padding: 0.25rem 0.625rem 0.25rem 0.25rem; height: 1.59375rem; border-radius: 1.59375rem; cursor: pointer; }
.market-top_btn img { width: 1.09375rem; height: 1.09375rem; display: block; }
.market-top_btn span { color: #6a21ae; margin-left: 0.3125rem; line-height: 1.09375rem; }

.market-search { height: 1.75rem; background: #f5f5f5; border-radius: 1.75rem; padding: 0 0.625rem; margin-top: 0.75rem; }
.search-icon { width: 0.875rem; height: 0.875rem; margin-right: 0.3125rem; }
.market-search input { flex: 1; font-size: 0.75rem; height: 100%; }

/* 分类 tab */
.market-tabs { display: flex; align-items: flex-end; margin-top: 0.625rem; }
.tab-item { position: relative; font-size: 0.8125rem; line-height: 1.5625rem; color: #2c2c38; margin-right: 1.875rem; cursor: pointer; transition: font-size 0.3s; }
.tab-item:last-child { margin-right: 0; }
.tab-item.active { font-size: 1rem; color: #6a21ae; }
.tab-item.active::after { content: ""; position: absolute; left: 50%; transform: translateX(-50%); bottom: 0; width: 1.0625rem; height: 0.1875rem; border-radius: 0.1875rem; background: #6a21ae; }

.market-banner { display: block; width: 21.625rem; height: 4.8125rem; border-radius: 0.71875rem; object-fit: cover; margin-top: 0.625rem; }

/* 表头（原站 market-list_th：padding .625rem .90625rem .75rem；th_head .6875rem flex1；th_price 3.75rem；th_count 4.6875rem） */
.market-list_th { padding: 0.625rem 0.90625rem 0.75rem; }
.th_head { font-size: 0.6875rem; color: #a5a6a8; flex: 1; margin-right: 0.53125rem; }
.triangle { font-size: 0.6875rem; color: #a5a6a8; display: flex; align-items: center; cursor: pointer; }
.th_price { width: 3.75rem; justify-content: flex-end; }
.th_count { width: 4.6875rem; justify-content: flex-end; }
.triangle-con { display: flex; flex-direction: column; }
.triangle-con_top, .triangle-con_bot { margin-left: 0.3125rem; height: 0.25rem; aspect-ratio: 2; transform: scale(0.8); background-color: #d9d9d9; }
.triangle-con_top { clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.triangle-con_top.active { background: #000; }
.triangle-con_bot { margin-top: 1px; clip-path: polygon(50% 100%, 100% 0, 0 0); }
.triangle-con_bot.active { background: #000; }
.th_toggle { margin-left: 0.625rem; width: 1.375rem; height: 1.375rem; border-radius: 0.3125rem; cursor: pointer; flex-shrink: 0; }

/* 列表行卡片（原站 row 模式 data-v-65efbb79：缩略图 99rpx 圆角 17rpx，名称 26rpx #333，发行/流通 18rpx 灰） */
.market-rows { padding: 0 0.90625rem; }
.row-card { padding: 0.4375rem 0; cursor: pointer; }
.row-card_img { width: 3.09375rem; height: 3.09375rem; border-radius: 0.53125rem; object-fit: cover; margin-right: 0.8125rem; flex-shrink: 0; display: block; }
.row-card_name { font-size: 0.8125rem; font-weight: 500; color: #333; margin-bottom: 0.46875rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.row-card_pub { font-size: 0.5625rem; color: #a5a6a8; }
.row-card_star { width: 0.84375rem; height: 0.84375rem; margin-left: 0.3125rem; cursor: pointer; flex-shrink: 0; }
.row-card_price { font-size: 0.8125rem; font-weight: 500; padding-right: 0.46875rem; width: 3.28125rem; text-align: right; color: #000; flex-shrink: 0; }
.row-card_count { font-size: 0.84375rem; font-weight: 700; padding-right: 0.46875rem; width: 4.21875rem; text-align: right; color: #000; flex-shrink: 0; }

/* 网格卡片（原站 column 模式：图上信息下，bg-root #f6f6f6，圆角 25rpx；收藏圆钮 rgba(0,0,0,.6)） */
.market-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.625rem; padding: 0 0.90625rem; }
.grid-card { border-radius: 0.78125rem; overflow: hidden; background: #fff; cursor: pointer; }
.grid-card_imgbox { position: relative; }
.grid-card_img { width: 100%; aspect-ratio: 1; object-fit: cover; display: block; }
.market-list_collect { position: absolute; top: 0.46875rem; right: 0.53125rem; width: 1.5625rem; height: 1.5625rem; border-radius: 50%; display: flex; justify-content: center; align-items: center; background: rgb(0 0 0 / 60%); cursor: pointer; }
.market-list_collect img { width: 0.84375rem; height: 0.84375rem; }
.grid-card_body { background: #f6f6f6; padding: 0.3125rem 0.625rem 0.625rem; }
.grid-card_name { font-size: 0.8125rem; font-weight: 500; color: #000; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.grid-card_pub { font-size: 0.625rem; color: #a5a6a8; margin-top: 0.15625rem; }
.grid-card_body .flex { font-size: 0.625rem; color: #000; }

.nodata { padding: 2rem 0 3rem; text-align: center; color: #999; font-size: 0.75rem; }
.nodata img { width: 5rem; height: 5rem; margin: 0 auto 0.5rem; opacity: 0.9; }
</style>

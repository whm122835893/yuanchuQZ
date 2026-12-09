<template>
  <!-- 发售记录（原站 pages-home-sale data-v-6da8f714：展映/陈列双 tab + z-paging-swiper） -->
  <div class="sale">
    <div class="sale-nav bg-white">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="sale-nav_title text-center text-medium">发售记录</div>
    </div>

    <!-- tabs（原站 z-tabs：展映/陈列，active 紫色胶囊） -->
    <div class="sale-tabs bg-white flex">
      <div v-for="(t, i) in tabs" :key="t" class="sale-tab" :class="{ active: tab === i }" @click="switchTab(i)">{{ t }}</div>
    </div>

    <div class="sale-body flex-sub">
      <!-- 展映（drawSale=0）：2 列网格，卡片点击 → home/detail?id -->
      <div v-if="tab === 0" class="sale-grid">
        <div v-for="c in items" :key="c.id" class="item" @click="go('/pages/home/detail', { id: c.id })">
          <div class="sale_mark">
            <div class="sale_mark-imgwrap">
              <img class="sale_mark-img" :src="c.resourceUrl" :alt="c.collectionName" />
              <div class="sale_mark_state text-white" v-if="c.status === 3">已售罄</div>
            </div>
          </div>
          <div class="collection-name">{{ c.collectionName }}</div>
          <div class="sale_mark_tag">发行{{ c.publishCount }}</div>
          <div class="collection-price"><i>¥</i>{{ c.price }}</div>
        </div>
      </div>

      <!-- 陈列（drawSale=1）：大圆角卡片，点击 → home/draw?id -->
      <div v-else class="sale-ylist">
        <div v-for="c in items" :key="c.id" class="sale-big bg-root overflow-hidden" @click="go('/pages/home/draw', { id: c.id })">
          <img class="sale-big-img" :src="c.resourceUrl" :alt="c.collectionName" />
          <div class="sale-big-body">
            <div class="flex align-center justify-between width-full">
              <div class="sale-big-name text-medium">{{ c.collectionName }}</div>
              <div class="sale-big-price text-price text-medium"><i>¥</i>{{ c.price }}</div>
            </div>
            <div class="flex align-center justify-between">
              <div class="flex">
                <div class="sale-big_tag">申购</div>
                <div class="sale-big_tag">发行{{ c.publishCount }}</div>
              </div>
              <div class="sale-big-grey">公共发售{{ c.publishCount }}份</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="!items.length" class="nodata">
        <div class="nodata_img"></div>
        <div class="nodata_text">暂无数据</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { homeApi } from '@/api/home'

const router = useRouter()
const tabs = ['展映', '陈列']
const tab = ref(0)
const items = ref([])

async function switchTab(i) {
  tab.value = i
  // 原站：展映 query drawSale=0，陈列 query drawSale=1
  const res = await homeApi.saleList({ drawSale: i === 0 ? 0 : 1 })
  items.value = res.list || []
}
switchTab(0)

function go(path, query) {
  router.push({ path, query })
}
</script>

<script>
export default { name: 'HomeSale' }
</script>

<style scoped>
.sale { height: 100vh; display: flex; flex-direction: column; background: #fff; }
.flex { display: flex; }
.flex-sub { flex: 1; min-width: 0; }
.align-center { align-items: center; }
.justify-between { justify-content: space-between; }
.width-full { width: 100%; }
.text-center { text-align: center; }
.text-white { color: #fff; }
.text-medium { font-weight: 500; }
.bg-white { background: #fff; }
.bg-root { background: #f7f8fa; }
.overflow-hidden { overflow: hidden; }

/* 导航（原站 Navbar 默认白底） */
.sale-nav { position: relative; height: 2.75rem; flex-shrink: 0; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.sale-nav_title { line-height: 2.75rem; font-size: 1.0625rem; color: #1e1e1e; }

/* tabs（原站 z-tabs 胶囊样式） */
.sale-tabs { padding: 0.4375rem 0.75rem 0.625rem; gap: 0.5rem; flex-shrink: 0; }
.sale-tab { height: 1.5rem; padding: 0 0.9375rem; border-radius: 1.5rem; font-size: 0.8125rem; line-height: 1.5rem; background: #f5f5f5; color: #999; cursor: pointer; }
.sale-tab.active { background: #6a21ae; color: #fff; }

.sale-body { overflow-y: auto; }

/* 展映：2 列网格（原站 z-paging columns=2，offset 10rpx 29rpx gap 29rpx） */
.sale-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.90625rem; padding: 0.3125rem 0.90625rem; }
.sale-grid .item { position: relative; cursor: pointer; }
.sale_mark { padding: 0.375rem; }
.sale_mark-imgwrap { position: relative; width: 9.375rem; height: 9.375rem; border-radius: 0.53125rem; overflow: hidden; }
.sale_mark-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sale_mark_state { position: absolute; top: 0; left: 0; width: 3.46875rem; height: 1.28125rem; font-size: 0.625rem; line-height: 1.28125rem; text-align: center; background: rgba(0, 0, 0, 0.7); border-radius: 0.625rem; }
.collection-name { font-size: 0.75rem; font-weight: 500; color: #000; }
.sale_mark_tag { margin: 0.3125rem 0; width: fit-content; height: 0.875rem; line-height: 0.8125rem; border: 1px solid #f2f2f2; color: #999; font-size: 0.5rem; border-radius: 0.875rem; padding: 0 0.3125rem; }
.collection-price { font-size: 1rem; font-weight: 900; color: #000; }
.collection-price i { font-style: normal; font-size: 70%; margin-right: 0.09375rem; }

/* 陈列：大圆角卡片（原站 radius 50rpx，图 692rpx） */
.sale-ylist { padding: 0.3125rem 0.90625rem; }
.sale-big { border-radius: 1.5625rem; cursor: pointer; }
.sale-big-img { width: 100%; aspect-ratio: 1 / 1; object-fit: cover; border-radius: 1.5625rem; display: block; }
.sale-big-body { padding: 0.75rem 0.90625rem 0.46875rem; }
.sale-big-name { font-size: 0.9375rem; color: #1e1e1e; }
.sale-big-price { font-size: 1.28125rem; color: #1e1e1e; }
.sale-big-price i { font-style: normal; font-size: 70%; margin-right: 0.09375rem; }
.sale-big_tag { font-size: 0.6875rem; padding: 0 0.625rem; line-height: 1.09375rem; height: 1.09375rem; border-radius: 1.09375rem; border: 1px solid #9c9c9c; color: #999; margin-right: 0.625rem; }
.sale-big-grey { font-size: 0.6875rem; color: #999; }

/* 空状态 */
.nodata { padding: 1rem 0; }
.nodata_img { height: 10.8125rem; background: url('/static/images/common/noData.png') no-repeat center / contain; }
.nodata_text { text-align: center; font-size: 0.75rem; color: #999; margin-top: 0.5rem; }
</style>

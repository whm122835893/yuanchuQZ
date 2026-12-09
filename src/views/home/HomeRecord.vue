<template>
  <!-- 抽奖记录（原站 pages-home-record data-v-8eb40e55：?id={lotteryId}，紫渐变底表格） -->
  <div class="record">
    <div class="record-nav flex align-center justify-between">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="record-nav_title text-center text-medium">抽奖记录</div>
      <div class="nav-rt"></div>
    </div>

    <div class="record-list flex flex-direction">
      <!-- 表头（原站 bg-primary 白字） -->
      <div class="record-item record-item_head flex align-center text-white text-df justify-between">
        <div>编号</div>
        <div class="flex-sub text-center">抽奖时间</div>
        <div class="record-item_result text-right">抽奖结果</div>
      </div>
      <!-- 数据行 -->
      <div v-for="(e, i) in list" :key="i" class="record-item flex align-center text-primary text-df justify-between">
        <div class="record-item_no text-lg weight-xm">{{ `${i + 1 < 9 ? '0' : ''}${i + 1}` }}</div>
        <div class="flex-sub text-right">{{ e.createTime }}</div>
        <div class="record-item_result text-right text-cut">{{ e.rewardName || '未中奖' }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { homeApi } from '@/api/home'

const route = useRoute()
const router = useRouter()
const list = ref([])

// 原站 onLoad：query.id → GET /api/lottery/record1?lotteryId={id}
async function load() {
  if (!route.query.id) return
  const data = await homeApi.lotteryRecord({ lotteryId: route.query.id })
  list.value = data || []
}
load()
</script>

<script>
export default { name: 'HomeRecord' }
</script>

<style scoped>
.record { height: 100vh; background: linear-gradient(to bottom, rgba(106, 33, 174, 0.95), rgba(106, 33, 174, 0.5)); }
.flex { display: flex; }
.flex-sub { flex: 1; min-width: 0; }
.flex-direction { flex-direction: column; }
.align-center { align-items: center; }
.justify-between { justify-content: space-between; }
.text-center { text-align: center; }
.text-right { text-align: right; }
.text-white { color: #fff; }
.text-primary { color: #6a21ae; }
.text-medium { font-weight: 500; }
.text-df { font-size: 0.9375rem; }
.text-lg { font-size: 1.0625rem; }
.weight-xm { font-weight: 700; }
.text-cut { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* 导航（原站 Navbar transparent + 白字标题） */
.record-nav { height: 2.75rem; padding: 0 0.75rem; flex-shrink: 0; }
.nav-back { width: 2rem; display: flex; align-items: center; cursor: pointer; }
.record-nav_title { flex: 1; font-size: 1.0625rem; color: #fff; }
.nav-rt { width: 2rem; }

.record-list { width: 90%; margin: 0 auto 0.6875rem; border-radius: 0.5625rem; overflow: hidden; }
.record-item { line-height: 3.5rem; padding: 0 1.1875rem; background: #fff; }
.record-item:last-child { border-radius: 0 0 0.5625rem 0.5625rem; }
.record-item_head { background: #6a21ae; }
.record-item_no { width: 2.5rem; }
.record-item_result { width: 6.25rem; }
</style>

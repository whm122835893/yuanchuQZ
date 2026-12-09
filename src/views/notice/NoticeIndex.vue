<template>
  <div class="notice-page">
    <!-- 导航：标题居中，无返回（原站 Navbar showBack=false） -->
    <div class="nav">
      <div class="nav-title">公告</div>
    </div>

    <!-- 分类 tab：横向滚动（原站 line 组件：字 13px / 行高 27px / 间距 20px / 下划线 17×3px） -->
    <div class="notice-tab">
      <div class="notice-tab_line">
        <span
          v-for="t in tabs"
          :key="t.key"
          class="tab-item"
          :class="{ active: tabIdx === t.key }"
          @click="switchTab(t.key)"
        >{{ t.label }}</span>
      </div>
    </div>

    <!-- 列表（原站 notice 组件 data-v-1d44bdcf） -->
    <div class="notice-list">
      <div v-for="n in list" :key="n.id" class="notice flex" @click="goDetail(n.id)">
        <div class="flex-sub flex flex-direction">
          <div class="notice-title">{{ n.title }}</div>
          <div class="notice-bottom flex justify-between align-end">
            <span class="notice-time">{{ n.visibleTime }}</span>
            <span class="notice-type text-center" :class="'notice-type_' + n.type"></span>
          </div>
        </div>
        <img class="notice-img" :src="`/static/images/notice/${n.type}.png`" alt="" />
      </div>
      <div v-if="!list.length" class="nodata">
        <img src="/static/images/common/noData.png" alt="" />
        <div>暂无数据</div>
      </div>
    </div>

    <TabBar />
  </div>
</template>

<script>
export default { name: 'NoticeIndex' }
</script>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import TabBar from '@/components/TabBar.vue'
import { noticeApi } from '@/api/notice'

const router = useRouter()

// 原站类型映射（js_notice_index.js 实录）
const TYPE_MAP = { 1: '活动公告', 2: '权益公告', 3: '合成公告', 4: '运营公告', 5: '空投公告', 6: '寄售公告' }
const tabs = [{ key: 0, label: '全部' }, ...Object.entries(TYPE_MAP).map(([k, v]) => ({ key: Number(k), label: v }))]

const tabIdx = ref(0)
const list = ref([])

async function loadData() {
  const key = tabs[tabIdx.value].key
  const data = await noticeApi.list({ pageNo: 1, pageSize: 14, type: key === 0 ? '' : key })
  list.value = data.list || []
}

function switchTab(i) {
  tabIdx.value = i
  loadData()
}

function goDetail(id) {
  router.push(`/pages/notice/detail?id=${id}`)
}

onMounted(loadData)
</script>

<style scoped>
.flex { display: flex; }
.flex-direction { flex-direction: column; }
.flex-sub { flex: 1; }
.justify-between { justify-content: space-between; }
.align-end { align-items: flex-end; }
.text-center { text-align: center; }

.notice-page { min-height: 100vh; background: #fff; padding-bottom: calc(70px + env(safe-area-inset-bottom)); }

/* 原站 nav[data-v-439a9411]：padding(status+1.0625rem) .90625rem .9375rem，标题绝对居中 1.0625rem */
.nav { position: relative; padding: 2rem 0.90625rem 0.9375rem; }
.nav-title { position: absolute; left: 0; bottom: 0.78125rem; width: 100%; text-align: center; height: 1.1875rem; line-height: 1.1875rem; font-size: 1.0625rem; font-weight: 500; }

/* tab 行（原站 line 组件：font-size 26rpx，font-height 54rpx，gap 40rpx，线 34×6rpx 居中 #6a21ae） */
.notice-tab { padding: 0 0.625rem; overflow-x: auto; scrollbar-width: none; }
.notice-tab::-webkit-scrollbar { display: none; }
.notice-tab_line { display: flex; white-space: nowrap; width: max-content; min-width: 100%; }
.tab-item { display: inline-block; position: relative; font-size: 0.8125rem; line-height: 1.6875rem; color: #333; margin-right: 1.25rem; cursor: pointer; }
.tab-item:last-child { margin-right: 0; }
.tab-item.active { color: #6a21ae; }
.tab-item.active::after {
  content: ""; position: absolute; left: 50%; transform: translateX(-50%); bottom: 0;
  width: 1.0625rem; height: 0.1875rem; border-radius: 0.1875rem; background: #6a21ae;
}

/* 列表项（原站 .notice[data-v-1d44bdcf]） */
.notice-list { padding: 0 0.90625rem; }
.notice { padding: 0.8125rem 0; border-bottom: 1px solid rgb(238 238 238 / 60%); cursor: pointer; }
.notice-title { font-size: 0.8125rem; font-weight: 500; color: #333; line-height: 1.25rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.notice-bottom { margin-top: auto; padding-top: 0.375rem; }
.notice-time { font-size: 0.6875rem; color: #a5a6a8; }
/* 原站标签：文字用 ::before content，颜色随类型 */
.notice-type { width: 3.40625rem; height: 1.4375rem; line-height: 1.4375rem; border-radius: 0.28125rem; color: #fff; font-size: 0.65625rem; font-weight: 500; }
.notice-type::before { display: block; font-size: 0.65625rem; }
.notice-type_1 { background: #ff81d7; } .notice-type_1::before { content: "活动公告"; color: #ffdef5; }
.notice-type_2 { background: #0b0b0b; } .notice-type_2::before { content: "权益公告"; color: #cdcdcd; }
.notice-type_3 { background: #6a21ae; } .notice-type_3::before { content: "合成公告"; color: #ddb8ff; }
.notice-type_4 { background: #0c0e5b; } .notice-type_4::before { content: "运营公告"; color: #9ea0ff; }
.notice-type_5 { background: #1ad1d1; } .notice-type_5::before { content: "空投公告"; color: #bfffff; }
.notice-type_6 { background: #227cff; } .notice-type_6::before { content: "寄售公告"; color: #c2dbff; }

.notice-img { width: 6.25rem; height: 3.875rem; object-fit: cover; border-radius: 0.375rem; margin-left: 1.3125rem; flex-shrink: 0; display: block; }

.nodata { padding: 2rem 0 3rem; text-align: center; color: #999; font-size: 0.75rem; }
.nodata img { width: 5rem; height: 5rem; margin: 0 auto 0.5rem; opacity: 0.9; }
</style>

<template>
  <!-- 活动中心（原站 pages-activity-index data-v-f3d383ff + 卡片 data-v-4db6ec0f） -->
  <div class="activity bg-white height-full flex flex-direction">
    <div class="act-nav">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round" /></svg>
      </div>
      <div class="act-nav-title">活动中心</div>
    </div>

    <div class="flex-sub overflow-hidden flex flex-direction">
      <!-- 顶部轮播（前 3 个活动，居中缩放） -->
      <div class="act-swipe overflow-hidden" @scroll.passive="onSwipeScroll" ref="swipeEl">
        <div
          v-for="(e, i) in topList"
          :key="e.id"
          class="act-swipe-item"
          :style="{ transform: `scale(${swipeIdx === i ? 1 : 0.95})` }"
        >
          <img class="act-swipe_banner" :src="e.activityBanner" alt="" />
          <div class="activity-desc absolute flex align-center">
            <img class="act-desc_thumb" :src="e.activityBanner" alt="" />
            <div class="text-white act-desc_text">
              <div class="text-cut">{{ e.name }}</div>
              <div>活动时间：{{ e.beginTime }}</div>
            </div>
            <div
              class="text-white activity-btn flex flex-direction align-center justify-center"
              :class="btnClass(e)"
              @click="goDetail(e)"
            >
              <template v-if="e.time > 0">
                <div>即将开始</div>
                <div class="act-count flex align-center">
                  <span>{{ hours(e.time) }}h</span>
                  <span>{{ minutes(e.time) }}m</span>
                  <span>{{ seconds(e.time) }}s</span>
                </div>
              </template>
              <template v-else>
                <div>{{ e.status > 1 || e.finish ? '已结束' : '查看' }}</div>
              </template>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页圆点 -->
      <div class="flex justify-center">
        <span v-for="i in topList.length" :key="i" class="pagination-item" :class="{ active: swipeIdx === i - 1 }" />
      </div>

      <!-- 历史活动记录 -->
      <div class="activity-list flex flex-direction">
        <div class="text-medium text-df">历史活动记录</div>
        <div class="flex-sub overflow-scroll" style="margin-top: 0.3125rem">
          <div
            v-for="e in list"
            :key="e.id"
            class="activity-item flex justify-between align-center"
            @click="goDetail(e)"
          >
            <img class="act-item_banner" :src="e.activityBanner" alt="" />
            <div class="activity-item_lt flex-sub">
              <div class="activity-lt_name text-cut-2">{{ e.name || e.content }}</div>
              <div class="activity-lt_time text-grey">{{ e.releaseTime || e.beginTime }} - {{ e.endTime }}</div>
            </div>
            <div class="text-white activity-item_btn flex flex-direction align-center justify-center" :class="btnClass(e)">
              <template v-if="e.time > 0">
                <div>即将开始</div>
                <div class="act-count flex align-center">
                  <span>{{ hours(e.time) }}h</span>
                  <span>{{ minutes(e.time) }}m</span>
                  <span>{{ seconds(e.time) }}s</span>
                </div>
              </template>
              <template v-else>
                <div>{{ e.status > 1 || e.finish ? '已结束' : '参与活动' }}</div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { combineApi } from '@/api/combine'

const router = useRouter()
const list = ref([])
const swipeIdx = ref(0)
const swipeEl = ref(null)
const now = ref(Date.now())
let timer = null

const topList = computed(() => list.value.slice(0, 3))

function fmt(iso) {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return ''
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

// 原站 formatter：status=1 时算倒计时与是否结束（先格式化再合并，避免原始字段覆盖）
function decorate(e) {
  let time = 0
  let finish = false
  if (e.status === 1) {
    time = new Date(e.beginTime).getTime() - now.value
    finish = new Date(e.endTime).getTime() - now.value < 0
  }
  e.beginTime = fmt(e.beginTime)
  e.endTime = fmt(e.endTime)
  e.releaseTime = fmt(e.releaseTime)
  return Object.assign({ time, finish }, e)
}

function btnClass(e) {
  return 'bg-' + (e.status > 1 || e.finish ? 'grey' : e.time > 0 ? 'black' : 'primary')
}

function hours(t) { return Math.floor(t / 3600000) }
function minutes(t) { return Math.floor(t / 60000) % 60 }
function seconds(t) { return Math.floor(t / 1000) % 60 }

function goDetail(e) {
  if (e.status > 1 || e.finish) return
  router.push(`/pages/activity/detail?id=${e.id}&type=${e.type || 0}`)
}

function onSwipeScroll() {
  const el = swipeEl.value
  if (!el || !topList.value.length) return
  const item = el.querySelector('.act-swipe-item')
  if (!item) return
  const w = item.offsetWidth + parseFloat(getComputedStyle(item).marginRight || 0)
  swipeIdx.value = Math.min(topList.value.length - 1, Math.max(0, Math.round(el.scrollLeft / w)))
}

onMounted(async () => {
  timer = setInterval(() => (now.value = Date.now()), 1000)
  const data = await combineApi.combineList()
  list.value = (data.list || []).map(decorate)
})

onUnmounted(() => clearInterval(timer))
</script>

<style scoped>
/* 工具类（页面各自定义） */
.height-full { height: 100vh; }
.flex { display: flex; }
.flex-direction { flex-direction: column; }
.flex-sub { flex: 1; min-width: 0; }
.align-center { align-items: center; }
.justify-center { justify-content: center; }
.justify-between { justify-content: space-between; }
.bg-white { background: #fff; }
.text-white { color: #fff; }
.text-grey { color: #969799; }
.text-df { font-size: 0.875rem; }
.text-medium { font-weight: 500; }
.overflow-hidden { overflow: hidden; }
.overflow-scroll { overflow-y: auto; }
.absolute { position: absolute; }

.bg-grey { background: #9e9e9e !important; }
.bg-primary { background: #6a21ae; }
.bg-black { background: #1e1e1e; }

.act-nav { position: relative; height: 2.75rem; display: flex; align-items: center; justify-content: center; margin: 0.625rem 0; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.act-nav-title { font-size: 1rem; font-weight: 500; color: #1e1e1e; }

/* 顶部轮播：slidesPerView auto + centeredSlides（原站 z-swiper） */
.act-swipe {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  padding: 0 calc((100% - 20.78125rem) / 2);
  scroll-behavior: smooth;
}
.act-swipe-item {
  flex-shrink: 0;
  width: 20.78125rem;
  margin-right: 0.625rem;
  position: relative;
  transition: all 0.3s;
  scroll-snap-align: center;
}
.act-swipe_banner { width: 20.78125rem; height: 26.3125rem; border-radius: 1.25rem; object-fit: cover; display: block; }
.act-desc_thumb { width: 3.125rem; height: 3.125rem; border-radius: 0.6875rem; object-fit: cover; margin-right: 0.75rem; flex-shrink: 0; }
.act-desc_text { flex: 1; min-width: 0; font-size: 0.75rem; }

/* 原站 activity-desc：bottom 黑遮罩 */
.activity-desc { width: 100%; height: 4.78125rem; bottom: 0; left: 0; padding: 0.84375rem; line-height: 1.25rem; background: rgba(0, 0, 0, 0.8); border-radius: 0 0 1.21875rem 1.21875rem; box-sizing: border-box; font-size: 0.75rem; }
.activity-desc > div:last-child { font-size: 0.75rem; }

/* 状态按钮（原站 activity-btn / activity-item_btn 同规格） */
.activity-btn, .activity-item_btn { margin-left: auto; height: 2.125rem; line-height: 0.90625rem; border-radius: 2.125rem; width: 4.40625rem; font-size: 0.6875rem; cursor: pointer; flex-shrink: 0; }
.act-count { font-family: Ali; gap: 0.125rem; }

.pagination-item { width: 0.375rem; height: 0.375rem; border-radius: 50%; background: #909090; margin: 0.9375rem 0.15625rem; display: inline-block; }
.pagination-item.active { background: #6a21ae; }

/* 历史活动记录（原站 activity-list） */
.activity-list { margin: 0 1.5625rem 1.5625rem; height: 14.53125rem; background: #f3f3f3; padding: 1.25rem 1.25rem 0; border-radius: 1.21875rem; box-sizing: border-box; }
.activity-item { padding: 0.46875rem 0; cursor: pointer; }
.act-item_banner { width: 3.125rem; height: 3.125rem; border-radius: 0.625rem; object-fit: cover; flex-shrink: 0; }
.activity-item_lt { margin-left: 0.625rem; min-width: 0; }
.activity-lt_name { font-size: 0.8125rem; color: #1e1e1e; line-height: 1.1rem; }
.activity-lt_time { font-size: 0.6875rem; margin-top: 0.1875rem; }
.activity-item_btn { margin-top: 0.4375rem; }
.text-cut-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
</style>

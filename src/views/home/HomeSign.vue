<template>
  <!-- 签到中心（原站 pages-home-sign data-v-b7f5e192：signDetail 生成日历 + signRecord + sign 弹窗） -->
  <div class="sign">
    <!-- 导航（原站 Navbar title 签到中心，左黑色圆形返回钮） -->
    <div class="sign-nav flex align-center justify-between">
      <div class="sign-nav-back flex align-center justify-center" @click="router.back()">
        <svg viewBox="0 0 12 20" width="7" height="12"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="sign-nav_title text-center text-medium">签到中心</div>
      <div class="sign-nav_rt"></div>
    </div>

    <!-- 标题区（宇航员背景图由 .sign 背景 url 提供） -->
    <div class="sign-top">
      <div class="sign-top_title flex align-center text-medium">每日签到</div>
      <div class="sign-top_sub text-medium">领积分奖励</div>
      <div class="sign-top_desc text-medium">连续签到5天可得额外奖励</div>
    </div>

    <!-- 签到卡 -->
    <div class="sign-box">
      <div class="flex justify-between text-medium align-center">
        <div>签到获得奖励</div>
        <div class="sign-sub-grey">已连续签到<span class="text-primary sign-days-count">{{ signCount }}</span>天</div>
      </div>
      <div class="sign-days">
        <div v-for="(d, i) in days" :key="d" class="sign-days_item flex flex-direction justify-between text-center text-primary" :class="{ active: records.indexOf(d) > -1 }">
          <div class="text-center sign-days_label">{{ `第${i + 1}天` }}</div>
          <img class="sign-days_coin" src="/static/images/home/coin.png" alt="积分" />
          <div class="text-primary text-medium sign-days_plus">+1</div>
        </div>
      </div>
      <div class="sign-box_btn full flex align-center justify-center" @click="onSign">
        <span v-if="signing" class="sign-loading"></span>
        立即签到
      </div>
      <div class="text-center text-grey text-medium sign-note">签到奖励将发放至积分账户</div>
    </div>

    <!-- 每日任务卡 -->
    <div class="sign-box">
      <div class="text-grey text-medium sign-task_title">每日任务</div>
      <div v-for="t in tasks" :key="t.label" class="flex align-center text-medium sign-task">
        <img class="sign-task_icon" :src="t.icon" :alt="t.label" />
        <div class="sign-task_mid">
          <div class="sign-task_label">{{ t.label }}</div>
          <div class="sign-task_desc">{{ t.desc }}</div>
        </div>
        <div class="flex-sub text-right">
          <span class="text-primary">+{{ t.count }}</span><span class="text-grey">积分</span>
        </div>
        <div class="text-right sign-task_btn" @click="onTask(t)">去完成</div>
      </div>
    </div>

    <!-- 我的积分卡 -->
    <div class="sign-box flex align-center text-medium">
      <div>我的积分</div>
      <div class="text-primary flex-sub sign-point">0</div>
      <div class="sign-point_rt">
        <div>积分明细</div>
        <div class="text-grey sign-point_desc">查看积分收支记录</div>
      </div>
    </div>

    <!-- 签到成功弹窗 -->
    <div v-if="showDialog" class="sign-mask" @click.self="showDialog = false">
      <div class="sign-dialog flex flex-direction justify-between">
        <img class="sign-dialog_icon" src="/static/images/home/coin.png" alt="积分" />
        <div class="flex flex-sub flex-direction align-center justify-center">
          <div class="text-primary sign-dialog_label text-center width-full"> 签到成功! </div>
        </div>
        <div class="sign-dialog_btn text-white" @click="showDialog = false">确定</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { homeApi } from '@/api/home'

const router = useRouter()

// 每日任务（原站常量数组，无 url → 点「去完成」toast 暂未开放）
const tasks = [
  { label: '浏览数字藏品', desc: '浏览任意数字藏品 10秒', count: 10, icon: '/static/images/home/task_browse.png' },
  { label: '参与活动', desc: '参与任意活动', count: 10, icon: '/static/images/home/task_join.png' },
  { label: '邀请好友', desc: '成功邀请1位好友注册', count: 10, icon: '/static/images/home/task_invite.png' },
]

const days = ref([])      // 活动日历（signStart~signEnd 每天）
const records = ref([])   // 已签到日期
const signing = ref(false)
const showDialog = ref(false)

const signCount = computed(() => {
  // 原站逻辑：以今天为端点向前的连续签到天数
  if (!records.value.length) return 0
  const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const set = new Set(records.value)
  let count = 0
  const cur = new Date()
  // 今天未签则从昨天起算
  if (!set.has(fmt(cur))) cur.setDate(cur.getDate() - 1)
  while (set.has(fmt(cur))) {
    count++
    cur.setDate(cur.getDate() - 1)
  }
  return count
})

function pad(n) { return String(n).padStart(2, '0') }
function fmtDay(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }

async function load() {
  const detail = await homeApi.signDetail()
  if (detail.status !== '1') return // 原站：活动未开始 toast
  // 生成 signStart ~ signEnd 区间的日期列表
  const list = []
  const start = new Date(detail.signStart.replace(/-/g, '/'))
  const end = new Date(detail.signEnd.replace(/-/g, '/'))
  for (let d = start; d <= end; d.setDate(d.getDate() + 1)) list.push(fmtDay(d))
  days.value = list
  records.value = (await homeApi.signRecord()) || []
}
load()

async function onSign() {
  if (signing.value) return
  signing.value = true
  const ok = await homeApi.sign()
  signing.value = false
  if (ok) {
    showDialog.value = true
    records.value = (await homeApi.signRecord()) || []
  }
}

// 原站：无 url 的任务 toast「暂未开放」
function onTask(t) {
  if (!t.url) {
    // uni.showToast({ title: '暂未开放' })
    showDialog.value = false
    const el = document.createElement('div')
    el.textContent = '暂未开放'
    el.className = 'sign-toast'
    document.body.appendChild(el)
    setTimeout(() => el.remove(), 2000)
  } else {
    router.push(`/pages${t.url}`)
  }
}
</script>

<script>
export default { name: 'HomeSign' }
</script>

<style scoped>
.sign { min-height: 100vh; padding-bottom: 0.9375rem; background: url('/static/images/home/sign-bg.png') no-repeat 9.6875rem 0.3125rem / 14.6875rem 13.4375rem, linear-gradient(to bottom, #f4f0fe, #fdfdfe); }
.flex { display: flex; }
.flex-sub { flex: 1; min-width: 0; }
.align-center { align-items: center; }
.justify-between { justify-content: space-between; }
.justify-center { justify-content: center; }
.flex-direction { flex-direction: column; }
.width-full { width: 100%; }
.text-center { text-align: center; }
.text-right { text-align: right; }
.text-white { color: #fff; }
.text-grey { color: #999; }
.text-primary { color: #6a21ae; }
.text-medium { font-weight: 500; }
.full { width: 100%; }

/* 导航 */
.sign-nav { height: 2.75rem; padding: 0 0.75rem; }
.sign-nav-back { width: 1.59375rem; height: 1.59375rem; border-radius: 50%; background: rgba(0, 0, 0, 0.6); cursor: pointer; flex-shrink: 0; }
.sign-nav_title { flex: 1; font-size: 1.0625rem; color: #1e1e1e; }
.sign-nav_rt { width: 1.59375rem; }

/* 标题区 */
.sign-top { padding: 1.875rem 0.84375rem 0.8125rem; }
.sign-top_title { font-size: 2rem; line-height: 2.34375rem; background: linear-gradient(45deg, #6245fe, #9723fa); -webkit-background-clip: text; background-clip: text; color: transparent; }
.sign-top_sub { font-size: 2rem; line-height: 2.34375rem; color: #1e1e1e; }
.sign-top_desc { color: #2d2b44; font-size: 0.6875rem; margin-top: 0.1875rem; }

/* 白卡 */
.sign-box { margin: 0.84375rem; padding: 0.875rem; border-radius: 0.75rem; background: #fdfcfe; box-shadow: 0 0 0.9375rem #eeeafd; }
.sign-sub-grey { color: #757592; font-size: 0.8125rem; }
.sign-days-count { margin: 0 0.1875rem; }
.sign-days { margin-top: 0.625rem; width: 100%; display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.3125rem; }
.sign-days_item { width: 2.5rem; height: 5.1875rem; border-radius: 0.5rem; line-height: 0.6875rem; background: #f5f4fe; font-size: 0.5625rem; box-sizing: border-box; }
.sign-days_item.active { background: transparent; border: 1px solid #6a21ae; }
.sign-days_label { margin-top: 1.25rem; }
.sign-days_coin { width: 2.40625rem; height: 1.875rem; align-self: center; }
.sign-days_plus { font-size: 0.625rem; margin-bottom: 0.375rem; }
.sign-box_btn { margin-top: 1.25rem; color: #fff; font-size: 0.875rem; height: 2.5rem; border-radius: 0.46875rem; background: linear-gradient(45deg, #7048fb, #8d47fc, #8f47fc); cursor: pointer; }
.sign-loading { width: 1rem; height: 1rem; border: 2px solid rgba(255, 255, 255, 0.4); border-top-color: #fff; border-radius: 50%; animation: spin 0.8s linear infinite; margin-right: 0.3125rem; }
@keyframes spin { to { transform: rotate(360deg); } }
.sign-note { margin-top: 0.625rem; font-size: 0.625rem; }

/* 每日任务 */
.sign-task_title { margin-bottom: 0.625rem; }
.sign-task + .sign-task { margin-top: 0.46875rem; padding-top: 0.46875rem; border-top: 1px solid rgba(237, 237, 245, 0.6); }
.sign-task_icon { width: 2.09375rem; height: 2.09375rem; border-radius: 50%; flex-shrink: 0; }
.sign-task_mid { line-height: 1.125rem; margin-left: 0.625rem; }
.sign-task_label { color: #2d2b44; font-size: 0.8125rem; }
.sign-task_desc { color: #757592; font-size: 0.6875rem; }
.sign-task_btn { border: 1px solid #7b48fb; width: 3.28125rem; height: 1.3125rem; line-height: calc(1.3125rem - 2px); color: #7b48fb; text-align: center; border-radius: 1.3125rem; font-size: 0.625rem; margin-left: 0.625rem; cursor: pointer; flex-shrink: 0; }

/* 我的积分 */
.sign-point { margin-left: 0.78125rem; font-size: 1.1875rem; }
.sign-point_rt { width: 8.75rem; line-height: 1.09375rem; font-size: 0.8125rem; }
.sign-point_desc { font-size: 0.625rem; }

/* 签到成功弹窗 */
.sign-mask { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); z-index: 99; display: flex; align-items: center; justify-content: center; }
.sign-dialog { position: relative; width: 16.875rem; height: 12.5rem; padding: 1.25rem; border-radius: 1.0625rem; background: #fff; }
.sign-dialog_icon { position: absolute; left: 0; right: 0; margin: auto; top: -3.125rem; width: 8rem; height: 6.25rem; }
.sign-dialog_label { width: 100%; height: 1.5625rem; line-height: 1.5625rem; font-size: 1.5rem; }
.sign-dialog_btn { width: 14.375rem; height: 2.5rem; text-align: center; font-size: 1rem; line-height: 2.5rem; border-radius: 2.5rem; background: linear-gradient(to left, #6a21ae, rgba(106, 33, 174, 0.6)); cursor: pointer; align-self: center; }

/* toast */
.sign-toast { position: fixed; left: 50%; top: 45%; transform: translateX(-50%); background: rgba(0, 0, 0, 0.75); color: #fff; font-size: 0.8125rem; padding: 0.5rem 1rem; border-radius: 0.375rem; z-index: 100; }
</style>

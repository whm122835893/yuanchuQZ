<template>
  <!-- 我的等级（原站 pages-mine-level data-v-aeaede39：纯静态权益展示） -->
  <div class="level">
    <!-- 导航：黑底 + 白返回 + 渐变字标题（原站 title slot 用 gradient clip text） -->
    <div class="level-nav flex align-center">
      <div class="level-nav-back flex align-center justify-center" @click="router.back()">
        <svg viewBox="0 0 12 20" width="7" height="12"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="flex-sub text-center">
        <span class="level-title">我的等级</span>
      </div>
      <div class="level-nav_rt"></div>
    </div>

    <!-- 内容（原站 .level-con：padding .625rem 1.5rem） -->
    <div class="level-con">
      <!-- 顶部等级卡大图（原站 level/top 100%×268rpx） -->
      <img class="level-top" src="/static/images/level/top.png" alt="等级卡" />
      <!-- 弧线分隔图（原站 level/line 100%×42rpx，margin 30rpx 0） -->
      <img class="level-line" src="/static/images/level/line.png" alt="" />

      <!-- 权益标题（原站 .level-label：#e6e6e6，数字 #00f7f8） -->
      <div class="level-label">元勋Vip专属<span class="level-label_num">8</span>项权益</div>

      <!-- 8 项权益（原站 .level-role：gap 1.5625rem 2.8125rem，flex wrap，每行 4 个） -->
      <div class="level-role">
        <div v-for="(item, i) in rights" :key="i" class="flex flex-direction align-center">
          <img class="level-role_icon" :src="`/static/images/level/${i + 1}.png`" :alt="item" />
          <div class="level-role_name">{{ item }}</div>
          <div class="level-role_desc">{{ item }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

// 原站写死的 8 项权益
const rights = ['藏品空投', '优先购买', '优先合成', '藏品退款', '京东E卡', '策划通话', '专属群聊', '专属客服']
</script>

<script>
export default { name: 'MineLevel' }
</script>

<style scoped>
.level { position: fixed; inset: 0; width: 100%; max-width: 480px; margin: 0 auto; background: #010101; overflow: hidden; }

/* 导航 */
.level-nav { height: 2.75rem; padding: 0 0.75rem; flex-shrink: 0; }
.level-nav-back { width: 1.59375rem; height: 1.59375rem; cursor: pointer; flex-shrink: 0; }
.level-nav_rt { width: 1.59375rem; }
.flex-sub { flex: 1; }

/* 渐变字标题（原站 linear-gradient(50deg,#98feff,#75b0ff) clip text） */
.level-title {
  font-weight: 700;
  font-size: 1.0625rem;
  line-height: 1.1875rem;
  display: inline-block;
  background: linear-gradient(50deg, #98feff, #75b0ff);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}

/* 内容（原站 .level-con padding .625rem 1.5rem） */
.level-con { padding: 0.625rem 1.5rem; }
.level-top { width: 100%; height: 8.375rem; }
.level-line { width: 100%; height: 1.3125rem; margin: 0.9375rem 0; }

/* 权益标题（原站 .level-label：padding 1.5625rem 0，#e6e6e6，数字 #00f7f8） */
.level-label { color: #e6e6e6; padding: 1.5625rem 0; }
.level-label_num { color: #00f7f8; }

/* 8 项权益（原站 .level-role：line-height .9375rem，gap 1.5625rem 2.8125rem） */
.level-role { display: flex; flex-wrap: wrap; gap: 1.5625rem 2.8125rem; line-height: 0.9375rem; }
.level-role_icon { width: 2.65625rem; height: 2.65625rem; }
.level-role_name { color: #d3f1f1; font-weight: 500; margin-top: 0.3125rem; font-size: 0.875rem; }
.level-role_desc { color: #83969c; font-size: 0.6875rem; margin-top: 0.25rem; }

.flex { display: flex; }
.flex-direction { flex-direction: column; }
.align-center { align-items: center; }
.text-center { text-align: center; }
</style>

<template>
  <!-- 抽奖活动（原站 pages-home-lottery data-v-a1661323 逐项还原） -->
  <div class="lottery height-full flex flex-direction">
    <div class="lottery-nav flex justify-between align-center width-full">
      <div class="lottery-nav_btn flex justify-center align-center" @click="goBack">
        <svg viewBox="0 0 24 24" width="16" height="16"><path d="M15 5l-7 7 7 7" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </div>
    </div>

    <div class="lottery-top">
      <div class="lottery-top_btn text-center weight-xm text-white" @click="draw(1)">立即抽奖</div>
    </div>

    <div class="lottery-bot bg-white">
      <div class="lottery-bot_material">
        <div class="text-primary lottery-bot_title text-medium">消耗</div>
        <div v-if="materialList.length" class="flex flex-wrap" style="gap: 0.625rem">
          <div v-for="(t, i) in materialList" :key="i">
            <img class="lottery-pic" :src="t.collectionPic" alt="" />
            <div class="text-center text-primary text-xs text-medium" style="margin-top: 0.3125rem">
              <div>{{ t.collectionName || '测试藏品' }}</div>
              <div class="lottery-cost">消耗1份</div>
            </div>
          </div>
        </div>
        <div v-else class="lottery-empty flex flex-direction align-center justify-center">
          <img src="/static/images/common/noData.png" alt="" />
          <div class="text-grey">暂无数据</div>
        </div>
      </div>

      <div class="lottery-bot_award">
        <div class="text-primary lottery-bot_title text-medium">奖品预览</div>
        <div v-if="resultList.length" class="flex flex-wrap" style="gap: 0.625rem">
          <div v-for="(t, i) in resultList" :key="i" class="result-item">
            <img class="lottery-pic" :src="t.collectionPic" alt="" />
            <div class="text-center text-primary text-xs text-medium" style="margin-top: 0.3125rem">
              <div>{{ t.collectionName || '测试藏品' }}</div>
            </div>
          </div>
        </div>
        <div v-else class="lottery-empty flex flex-direction align-center justify-center">
          <img src="/static/images/common/noData.png" alt="" />
          <div class="text-grey">暂无数据</div>
        </div>
      </div>
    </div>

    <!-- 成功获取弹窗（原站 Dialog：title=成功获取，cancel=知道了） -->
    <div v-if="showResult" class="lottery-mask" @click.self="showResult = false">
      <div class="lottery-dialog flex flex-direction align-center bg-white">
        <div class="lottery-dialog_title text-medium">成功获取</div>
        <div class="flex flex-wrap justify-center" style="gap: 0.46875rem">
          <div v-for="(t, i) in drawResult" :key="i" class="text-center flex flex-direction align-center" style="margin: 0.3125rem 0">
            <img class="lottery-dialog_pic" :src="t.resultPic" alt="" />
            <div class="text-sm text-medium">{{ t.resultName }}</div>
          </div>
        </div>
        <div class="lottery-dialog_btn text-white" @click="showResult = false">知道了</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { homeApi } from '@/api/home'

const router = useRouter()
const lotteryId = ref('')
const materialList = ref([])
const resultList = ref([])
const showResult = ref(false)
const drawResult = ref([])

async function loadDetail() {
  const data = await homeApi.currentLotteryDetail()
  if (data) {
    lotteryId.value = data.lotteryId || ''
    resultList.value = data.result || []
    materialList.value = data.materialList || []
  }
}

async function draw(count) {
  const data = await homeApi.lotteryDraw({ lotteryId: lotteryId.value, count })
  if (data) {
    drawResult.value = data || []
    showResult.value = true
    loadDetail()
  }
}

function goBack() {
  router.back()
}

onMounted(loadDetail)
</script>

<style scoped>
/* 原站：背景图 center calc(-9.375rem - var(--status-bar-height))/100%（H5 状态栏高度为 0） */
.lottery {
  background: url('/static/images/lottery-bg.png') no-repeat center -9.375rem / 100%, linear-gradient(#fff, #fff);
}
/* 工具类 */
.height-full { height: 100vh; }
.flex { display: flex; }
.flex-direction { flex-direction: column; }
.align-center { align-items: center; }
.justify-center { justify-content: center; }
.justify-between { justify-content: space-between; }
.flex-wrap { flex-wrap: wrap; }
.width-full { width: 100%; }
.bg-white { background: #fff; }
.text-center { text-align: center; }
.text-white { color: #fff; }
.text-primary { color: #6a21ae; }
.text-grey { color: #969799; }
.text-xs { font-size: 0.6875rem; }
.text-sm { font-size: 0.8125rem; }
.text-medium { font-weight: 500; }
.weight-xm { font-weight: 600; }

.lottery-nav { padding: 0.78125rem 0.9375rem 21.875rem; }
.lottery-nav_btn { width: 1.59375rem; height: 1.59375rem; border-radius: 50%; background: rgba(0, 0, 0, 0.6); cursor: pointer; }
.lottery-top { padding: 0.9375rem 0; position: relative; }
.lottery-top_btn {
  position: relative;
  z-index: 1;
  border: 0.3125rem solid #c3a0f9;
  height: 3.59375rem;
  line-height: 2.96875rem;
  border-radius: 3.28125rem;
  width: 15.625rem;
  font-size: 1.25rem;
  margin: 0 auto;
  letter-spacing: 0.125rem;
  text-indent: 0.125rem;
  background: linear-gradient(to left, #650ff3, #8745f1);
  cursor: pointer;
}
/* 原站：白色 3D 上翻卡（perspective rotateX） */
.lottery-top::after {
  content: '';
  background: #fff;
  height: 105%;
  width: 85%;
  border-radius: 0.3125rem 0.3125rem 0 0;
  transform: perspective(9.375rem) rotateX(30deg) scaleX(1.06) translateY(-0.625rem);
  bottom: 0;
  left: 0;
  right: 0;
  margin: auto;
  position: absolute;
  pointer-events: none;
}
.lottery-bot { transform: translateY(-0.9375rem); padding: 1.25rem 1rem; position: relative; }
.lottery-bot_title { margin-bottom: 0.625rem; }
.lottery-bot_material,
.lottery-bot_award { background-color: #f4f2f7; padding: 0.6875rem; border-radius: 0.625rem; margin-bottom: 0.6875rem; }
.lottery-pic { width: 3.875rem; height: 3.875rem; border-radius: 0.5625rem; object-fit: cover; display: block; }
.lottery-cost { color: #6949ce; font-size: 0.5625rem; }
.lottery-empty { height: 6.25rem; transform: scale(0.82); }
.lottery-empty img { width: 3.125rem; height: 3.125rem; object-fit: contain; opacity: 0.6; }

.lottery-mask { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); z-index: 99; display: flex; align-items: center; justify-content: center; }
.lottery-dialog { width: 17.5rem; border-radius: 1.0625rem; padding: 1.25rem; }
.lottery-dialog_title { font-size: 1.0625rem; margin-bottom: 0.9375rem; }
.lottery-dialog_pic { width: 4.4375rem; height: 4.4375rem; border-radius: 0.8125rem; object-fit: cover; display: block; }
.lottery-dialog_btn {
  width: 14.375rem;
  height: 2.5rem;
  line-height: 2.5rem;
  text-align: center;
  border-radius: 2.5rem;
  background: linear-gradient(to left, #6a21ae, rgba(106, 33, 174, 0.6));
  margin-top: 1.25rem;
  cursor: pointer;
}
</style>

<template>
  <!-- 活动详情（原站 pages-activity-detail data-v-e5e4bbcc：合成/分解/置换） -->
  <div class="detail height-full flex flex-direction bg-white">
    <div class="act-nav">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#1e1e1e" stroke-width="2" stroke-linecap="round" /></svg>
      </div>
      <div class="act-nav-title">活动详情</div>
    </div>

    <div class="flex-sub overflow-hidden flex flex-direction">
      <div class="detail-top flex width-full">
        <!-- 左：成品轮播（点击切换主图） -->
        <div class="detail-top_swipe flex align-center justify-center">
          <img
            v-for="(e, i) in resultList"
            :key="i"
            v-show="swipeIdx === i"
            class="detail-main"
            :src="e.resourceUrl"
            alt=""
          />
        </div>
        <!-- 右：藏品概述 -->
        <div class="flex-sub detail-top_info overflow-hidden">
          <div class="text-ls">藏品概述</div>
          <div class="text-grey" style="margin: 0.625rem 0">{{ resultList[swipeIdx]?.collectionName }}</div>
          <div class="text-grey">铸造数量：{{ info.maxCombineCount }}份</div>
          <div class="text-grey" style="margin: 0.625rem 0">合约地址：</div>
          <div class="text-grey">藏品介绍：</div>
        </div>
      </div>

      <div class="detail-bot">
        <div class="text-ls weight-xm" style="padding: 0.9375rem">活动日程/材料</div>
        <!-- 材料横滑列表 -->
        <div class="detail-bot_list width-full">
          <div v-for="(e, i) in materialList" :key="i" class="detail-bot_item">
            <img class="detail-mat_pic" :src="e.resourceUrl" alt="" />
            <div class="detail-bot_item_name text-cut">{{ e.collectionName }}</div>
            <div class="text-grey text-xs">材料数量:{{ e.count || 1 }}</div>
            <div
              class="text-xs detail-bot_item_btn text-white flex align-center justify-center"
              :class="(e.itemList?.length) ? 'bg-primary' : 'bg-grey'"
              @click="openPicker(e)"
            >
              <span class="detail-btn_label">{{ (e.itemList?.length) !== e.count ? '已添加' : '选择藏品' }}</span>
              <img class="detail-btn_icon" :src="`/static/images/home/${(e.itemList?.length) ? 'check' : 'add'}.png`" alt="" />
            </div>
          </div>
        </div>

        <!-- 活动日程（step 时间线） -->
        <div class="detail-bot_step">
          <div>
            <div>活动开始</div>
            <div class="text-grey">
              {{ fmtDate(info.beginTime) }}
              <span class="text-primary" style="margin-left: 0.15625rem">{{ fmtTime(info.beginTime) }}</span>
            </div>
          </div>
          <div style="margin-top: 1.5625rem">
            <div>活动结束</div>
            <div class="text-grey">
              {{ fmtDate(info.endTime) }}
              <span class="text-primary" style="margin-left: 0.15625rem">{{ fmtTime(info.endTime) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <div class="foot flex" style="margin-top: auto">
      <template v-if="!info.hasQualification">
        <div class="bg-grey foot-btn full flex align-center justify-center">未获得活动资格</div>
      </template>
      <template v-else>
        <div class="foot-btn full flex-twice flex align-center justify-center bg-primary" @click="doCombine()">
          立即{{ typeLabel }}
        </div>
        <div class="foot-btn full flex align-center justify-center" @click="showBatch = true">批量{{ typeLabel }}</div>
      </template>
    </div>

    <!-- 成功弹窗（原站 Dialog：title=XX成功，cancel=知道了） -->
    <div v-if="showSuccess" class="dlg-mask" @click.self="showSuccess = false">
      <div class="dlg flex flex-direction align-center bg-white">
        <div class="dlg-title text-medium">{{ typeLabel }}成功</div>
        <div class="flex flex-wrap justify-center" style="gap: 0.53125rem">
          <div v-for="(e, i) in successList" :key="i" class="text-center detail-result flex flex-direction align-center">
            <img class="dlg_pic" :src="e.resourceUrl || e.resultPic" alt="" />
            <div class="text-sm text-medium">{{ e.collectionName || e.resultName }}</div>
            <div class="text-xs">#{{ e.collectionNo }}</div>
          </div>
        </div>
        <div class="dlg-btn text-white" @click="showSuccess = false">知道了</div>
      </div>
    </div>

    <!-- 藏品选择（复用 ProductPicker） -->
    <ProductPicker
      v-model:show="showPicker"
      :product-id="curItem?.collectionId"
      :product-name="curItem?.collectionName"
      :product-image="curItem?.resourceUrl"
      :selected="curSelIds"
      @item-click="toggleItem"
    >
      <template #footer>
        <div class="pick-foot flex justify-between align-center bg-white">
          <div class="flex align-center">已选择 <span class="text-primary" style="margin: 0 0.125rem">{{ selList.length }}</span>个</div>
          <div class="pick-foot_btn bg-primary text-white flex align-center justify-center" @click="confirmPick">确定</div>
        </div>
      </template>
    </ProductPicker>

    <!-- 批量份数弹窗 -->
    <div v-if="showBatch" class="dlg-mask" @click.self="closeBatch">
      <div class="count bg-white flex flex-direction align-center">
        <div class="count-title text-lg flex align-center justify-between width-full">
          <span>批量{{ typeLabel }}</span>
          <img src="/static/images/common/close.png" style="width: 0.75rem; height: 0.75rem; cursor: pointer" alt="" @click="closeBatch" />
        </div>
        <div class="count-content flex align-center justify-between">
          <div>
            <div class="text-lg" style="margin-bottom: 0.1875rem">{{ typeLabel }}份数</div>
            <div class="text-primary text-sm">您最多{{ typeLabel }}{{ info.maxCombineCount || 0 }}份</div>
          </div>
          <div class="stepper flex align-center">
            <div class="stepper-btn" @click="batchCount = Math.max(0, batchCount - 1)">−</div>
            <input v-model.number="batchCount" class="stepper-input" type="text" />
            <div class="stepper-btn" @click="batchCount = Math.min(info.maxCombineCount || 99, batchCount + 1)">＋</div>
          </div>
        </div>
        <div class="foot width-full">
          <div class="foot-btn full bg-primary text-white flex align-center justify-center" @click="doCombine(batchCount)">确定</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { combineApi } from '@/api/combine'
import ProductPicker from '@/components/ProductPicker.vue'

const router = useRouter()
const route = useRoute()

const info = ref({})          // 活动信息（hasQualification/maxCombineCount/beginTime/endTime）
const resultMap = ref({})     // collectionMap
const resultList = ref([])    // 成品列表（顶部轮播）
const materialList = ref([])  // 材料列表（含 itemList 已选明细）
const swipeIdx = ref(0)
const type = ref(0)           // 0=合成 2=分解 3=置换

const showSuccess = ref(false)
const successList = ref([])
const showPicker = ref(false)
const showBatch = ref(false)
const batchCount = ref(0)
const curItem = ref(null)     // 当前选材料的材料项
const selList = ref([])       // 当前材料已选明细

const typeLabel = computed(() => (type.value === 3 ? '置换' : type.value === 2 ? '分解' : '合成'))
const curSelIds = computed(() => selList.value.map((e) => e.collectionItemId))

function pad(n) { return String(n).padStart(2, '0') }
function fmtDate(t) {
  const d = new Date(t || 0)
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`
}
function fmtTime(t) {
  const d = new Date(t || 0)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function openPicker(e) {
  curItem.value = e
  selList.value = [...(e.itemList || [])]
  showPicker.value = true
}

function toggleItem(it) {
  const i = selList.value.findIndex((e) => e.collectionItemId === it.collectionItemId)
  if (i > -1) selList.value.splice(i, 1)
  else if (curItem.value.count > selList.value.length) selList.value.push(it)
}

function confirmPick() {
  curItem.value.itemList = [...selList.value]
  showPicker.value = false
}

function closeBatch() {
  showBatch.value = false
  batchCount.value = 0
}

async function doCombine(count) {
  // 未选满材料先提示（原站：请先选择材料!）
  if (!count) {
    const ready = materialList.value.every((e) => (e.itemList?.length || 0) === e.count)
    if (!ready) return toast('请先选择材料!')
  }
  let data
  if (count) {
    data = await combineApi.batchCombine({ count, combineId: info.value.id })
  } else {
    const ids = materialList.value.reduce((acc, e) => acc.concat((e.itemList || []).map((i) => i.collectionItemId)), [])
    data = await combineApi.combine({ ids, combineId: info.value.id })
  }
  if (data) {
    successList.value = data || []
    showSuccess.value = true
    closeBatch()
  }
}

function toast(text) {
  // 轻提示（页面内联实现）
  const d = document.createElement('div')
  d.textContent = text
  d.style.cssText = 'position:fixed;top:45%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.75);color:#fff;padding:.625rem .9375rem;border-radius:.5rem;font-size:.8125rem;z-index:999;'
  document.body.appendChild(d)
  setTimeout(() => d.remove(), 1800)
}

onMounted(async () => {
  const id = route.query.id
  type.value = Number(route.query.type || 0)
  if (!id) return
  const data = await combineApi.combineDetail({ combineId: id })
  if (!data) return
  info.value = data
  resultMap.value = data.collectionMap || {}
  const result = JSON.parse(data.result || '[]')
  const material = JSON.parse(data.material || '[]')
  const hold = data.holdCount || {}
  resultList.value = result.map((e) => Object.assign({}, resultMap.value[e.collectionId], e))
  materialList.value = material.map((m) => {
    const ids = m.collectionIds || []
    if (ids.length > 1) {
      // 多藏品材料（count 为组合份数）取首个展示，保留全部 id
      const first = Object.assign({}, resultMap.value[ids[0]], { count: m.count, hold: hold[ids[0]] || 0, collectionIds: ids })
      return { ...first, itemList: [] }
    }
    const [cid] = ids
    return { ...resultMap.value[cid], count: m.count, hold: hold[cid] || 0, itemList: [] }
  })
})
</script>

<style scoped>
/* 工具类（页面各自定义） */
.height-full { height: 100vh; }
.flex { display: flex; }
.flex-direction { flex-direction: column; }
.flex-sub { flex: 1; min-width: 0; }
.flex-twice { flex: 2; }
.align-center { align-items: center; }
.justify-center { justify-content: center; }
.justify-between { justify-content: space-between; }
.bg-white { background: #fff; }
.text-white { color: #fff; }
.text-primary { color: #6a21ae; }
.text-grey { color: #969799; }
.text-xs { font-size: 0.6875rem; }
.text-sm { font-size: 0.8125rem; }
.text-lg { font-size: 1.0625rem; }
.text-ls { font-size: 0.875rem; }
.text-medium { font-weight: 500; }
.text-cut { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.width-full { width: 100%; }
.full { flex: 1; }
.overflow-hidden { overflow: hidden; }
.bg-primary { background: #6a21ae; }
.bg-grey { background: #9e9e9e; }

.act-nav { position: relative; height: 2.75rem; display: flex; align-items: center; justify-content: center; margin: 0.625rem 0; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.act-nav-title { font-size: 1rem; font-weight: 500; color: #1e1e1e; }

/* 原站 detail-top：左轮播 10.9375rem × 右概述灰卡 */
.detail-top { padding: 0.625rem 1.25rem; }
.detail-top_swipe { width: 10.9375rem; height: 10.9375rem; margin-right: 0.6875rem; flex-shrink: 0; }
.detail-main { width: 10.9375rem; height: 10.9375rem; border-radius: 1.1875rem; object-fit: cover; }
.detail-top_info { background: #f6f6f6; padding: 0.78125rem; border-radius: 1.0625rem; font-size: 0.75rem; }

/* 原站 detail-bot：日程/材料灰卡 */
.detail-bot { border-radius: 1.0625rem; margin: 0.3125rem 1.25rem; background: #f6f6f6; height: 20.25rem; box-sizing: border-box; }
.detail-bot_list { padding: 0 0 0.9375rem; white-space: nowrap; overflow-x: auto; }
.detail-bot_item { display: inline-block; margin-right: 0.90625rem; border-radius: 0.75rem; line-height: 1.1875rem; vertical-align: top; }
.detail-bot_item:first-of-type { margin-left: 1.375rem; }
.detail-mat_pic { width: 4.6875rem; height: 4.6875rem; border-radius: 1.1875rem; object-fit: cover; display: block; }
.detail-bot_item_name { max-width: 4.25rem; font-size: 0.75rem; margin-top: 0.3125rem; }
.detail-bot_item_btn { width: 4.375rem; height: 1.5rem; border-radius: 0.3125rem; margin-top: 0.3125rem; cursor: pointer; }
.detail-btn_label { width: 2.5rem; margin-right: 0.1875rem; text-align: center; }
.detail-btn_icon { width: 0.84375rem; height: 0.84375rem; }

/* 时间线（原站 step.png 1.09375rem × 4.875rem 左侧背景） */
.detail-bot_step { padding-left: 2.5rem; background: url('/static/images/step.png') no-repeat 0.9375rem top / 1.09375rem 4.875rem; font-size: 0.75rem; color: #1e1e1e; }

/* 底部 foot（原站 foot-btn） */
.foot { padding: 0.46875rem 0.9375rem calc(0.46875rem + env(safe-area-inset-bottom)); background: #fff; gap: 0.46875rem; }
.foot-btn { height: 2.5rem; border-radius: 2.5rem; font-size: 0.875rem; cursor: pointer; }

/* 弹窗（原站 Dialog） */
.dlg-mask { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); z-index: 100; display: flex; align-items: center; justify-content: center; }
.dlg { width: 17.5rem; border-radius: 1.0625rem; padding: 1.25rem; }
.dlg-title { font-size: 1.0625rem; margin-bottom: 0.9375rem; }
.dlg_pic { width: 4.6875rem; height: 4.6875rem; border-radius: 0.8125rem; object-fit: cover; display: block; }
.dlg-btn { width: 14.375rem; height: 2.5rem; line-height: 2.5rem; text-align: center; border-radius: 2.5rem; background: linear-gradient(to left, #6a21ae, rgba(106, 33, 174, 0.6)); margin-top: 1.25rem; cursor: pointer; }

/* 选择藏品底部条（原站 product 弹窗 slot bottom） */
.pick-foot { padding: 0.625rem 0 0; border-top: 1px solid #f5f5f5; margin-top: 0.46875rem; font-size: 0.8125rem; }
.pick-foot_btn { width: 10.6875rem; height: 2.5rem; border-radius: 2.5rem; cursor: pointer; }

/* 批量份数弹窗（原站 count data-v-e5e4bbcc） */
.count { width: 23.4375rem; max-width: 92vw; border-radius: 1.0625rem; padding-bottom: 1.25rem; }
.count-title { padding: 0.875rem; font-size: 1.0625rem; box-sizing: border-box; }
.count-content { width: 21.6875rem; max-width: 85vw; height: 4.6875rem; padding: 0 1rem; background: #f7f7f7; border-radius: 1rem; box-sizing: border-box; }
.stepper-btn { width: 1.375rem; height: 1.875rem; display: flex; align-items: center; justify-content: center; font-size: 1.125rem; cursor: pointer; user-select: none; }
.stepper-input { width: 4.125rem; height: 2.25rem; margin: 0 0.1875rem; background: rgba(0, 0, 0, 0.067); border: none; border-radius: 0.375rem; font-weight: 500; font-size: 1.625rem; text-align: center; }
.text-primary { color: #6a21ae; }
</style>

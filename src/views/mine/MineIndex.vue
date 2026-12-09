<template>
  <div class="mine-page">
    <!-- 顶部用户区 -->
    <div class="mine-top">
      <img class="mine-top_btn" src="/static/images/mine/setting.png" alt="设置" @click="go('/pages/setting/index')" />
      <div class="mine-top_row flex">
        <img class="mine-top_avatar" :src="user.pictureUrl" alt="头像" />
        <div class="mine-top_info">
          <div class="info-name">{{ user.userName }}</div>
          <div class="info-chain flex align-center" @click="copyHash">
            <span>区块链：{{ maskHash }}</span>
            <img src="/static/images/mine/copy_grey.png" class="info-copy" alt="复制" />
          </div>
        </div>
      </div>
    </div>

    <!-- 元初俱乐部 banner -->
    <div class="mine-mid flex align-center justify-between">
      <div>
        <div class="mine-mid_label">元初俱乐部</div>
        <div class="mine-mid_text">初心不改，启序新章</div>
      </div>
      <button class="mine-mid_btn" @click="goClub">进入</button>
    </div>

    <!-- 数藏订单 / 邀请好友 + 四宫格（原站：数藏订单恒高亮，点邀请好友弹海报） -->
    <div class="mine-btns">
      <div class="mine-btns_tab flex">
        <span class="flex-sub text-center active">数藏订单</span>
        <span class="flex-sub text-center" @click="inviteShow = true">邀请好友</span>
      </div>
      <div class="mine-btns_items flex justify-between">
        <div class="mine-btns_item flex align-center" @click="go('/pages/market/index')">
          <img src="/static/images/mine/collection.png" alt="" /><span>市场</span>
        </div>
        <div class="mine-btns_item flex align-center" @click="go('/pages/mine/wallet')">
          <img src="/static/images/mine/wallet.png" alt="" /><span>钱包</span>
        </div>
        <div class="mine-btns_item flex align-center">
          <img src="/static/images/mine/consign.png" alt="" /><span>合成</span>
        </div>
        <div class="mine-btns_item flex align-center" @click="go('/pages/order/index')">
          <img src="/static/images/mine/order.png" alt="" /><span>订单</span>
        </div>
      </div>
    </div>

    <!-- 我的藏品 / 售出资产 -->
    <div class="mine-tabs">
      <div class="tabs-line">
        <span class="tabs-line_item" :class="{ active: tabIdx === 0 }" @click="switchTab(0)">我的藏品</span>
        <span class="tabs-line_item" :class="{ active: tabIdx === 1 }" @click="switchTab(1)">售出资产</span>
        <div class="tabs-line_active" :style="{ left: activeBarLeft + 'px' }"></div>
      </div>
      <div class="search">
        <div class="search-row flex align-center">
          <img class="search-icon" src="/static/images/mine/search_grey.png" alt="" />
          <input v-model.trim="keyword" type="text" placeholder="请输入关键字" />
        </div>
      </div>
      <div class="chunk-row flex align-center">
        <span v-for="(t, i) in types" :key="t.key" class="chunk_item" :class="{ active: typeIdx === i }" @click="switchType(i)">{{ t.label }}</span>
        <img class="chunk-open" src="/static/images/mine/open.png" alt="展开" />
      </div>
    </div>

    <!-- 藏品网格 -->
    <div v-if="filteredList.length" class="mine-grid">
      <div v-for="c in filteredList" :key="c.collectionId" class="mine-card" @click="router.push(`/pages/mine/detail?id=${c.collectionItemId}`)">
        <img class="mine-card_img" :src="c.imageUrl" :alt="c.collectionName" />
        <div class="mine-card_name">{{ c.collectionName }}</div>
        <div class="mine-card_hold">持有{{ c.holdCount }}</div>
      </div>
    </div>
    <div v-else class="nodata">
      <img src="/static/images/common/noData.png" alt="" />
      <div>暂无数据</div>
    </div>

    <TabBar />
    <InvitePoster v-model:show="inviteShow" />

    <!-- toast -->
    <div v-if="toast" class="toast-mask">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import TabBar from '@/components/TabBar.vue'
import InvitePoster from '@/components/InvitePoster.vue'
import { mineApi } from '@/api/mine'

const router = useRouter()

const user = ref({})
const list = ref([])
const keyword = ref('')
const inviteShow = ref(false)
const tabIdx = ref(0)
const typeIdx = ref(0)
const toast = ref('')
let toastTimer = null

const types = [
  { key: 1, label: '藏品' },
  { key: 2, label: '盲盒' },
  { key: 3, label: '权益卡' },
  { key: 4, label: '会员权益' },
]

const maskHash = computed(() => {
  const h = user.value.walletAddress || ''
  if (h.length < 12) return h
  return `${h.slice(0, 5)}****${h.slice(-4)}`
})

const filteredList = computed(() => {
  if (!keyword.value) return list.value
  return list.value.filter((c) => (c.collectionName || '').includes(keyword.value))
})

// 我的藏品 / 售出资产 下方紫色滑条位置（与 active 文字居中对齐）
const activeBarLeft = computed(() => (tabIdx.value === 0 ? 12 : 81))

function showToast(msg) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 2000)
}

async function switchTab(i) {
  tabIdx.value = i
  await loadData()
}

async function switchType(i) {
  typeIdx.value = i
  await loadData()
}

function copyHash() {
  const h = user.value.walletAddress || ''
  if (navigator.clipboard) navigator.clipboard.writeText(h).catch(() => {})
  showToast('复制成功')
}

function goClub() {
  showToast('元初俱乐部建设中')
}

function go(path) {
  router.push(path)
}

async function loadData() {
  if (tabIdx.value === 0) {
    const data = await mineApi.myCollection({ type: types[typeIdx.value].key })
    list.value = data.list || []
  } else {
    const data = await mineApi.soldOutRecord({})
    list.value = (data.list || []).map((c) => ({ ...c, collectionId: c.collectionId || c.orderNo }))
  }
}

onMounted(async () => {
  user.value = (await mineApi.profiles()) || {}
  await loadData()
})
</script>

<script>
export default { name: 'MineIndex' }
</script>

<style scoped>
/* 本页模板用到的 flex 工具类 */
.flex { display: flex; }
.align-center { align-items: center; }
.justify-between { justify-content: space-between; }
.text-center { text-align: center; }

.mine-page {
  min-height: 100vh;
  /* 原站：灰紫渐变只在顶部（用户区 + 俱乐部 banner），数藏订单卡片起全为白底 */
  background:
    url('/static/images/mine/label_en.png') no-repeat top center / 100% auto,
    linear-gradient(to bottom, #e5d9e5, #f3f3f3) no-repeat top center / 100% 12rem,
    #fff;
  padding-bottom: 0.375rem;
}

/* 顶部用户区 */
.mine-top { position: relative; height: 6.25rem; padding: 3.125rem 0.90625rem 0.90625rem; display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-end; }
.mine-top_btn { position: absolute; bottom: 3.75rem; right: 0.90625rem; width: 1.25rem; height: 1.125rem; cursor: pointer; }
.mine-top_row { align-self: stretch; }
.mine-top_avatar { width: 3.3125rem; height: 3.3125rem; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
/* 原站用户名相对头像垂直居中：头像顶 32.5/h53，用户名顶 41（偏下 8.5px），故信息区下移 */
.mine-top_info { margin-left: 0.75rem; margin-top: 0.53125rem; }
.info-name { font-size: 0.90625rem; font-weight: 500; color: #000; line-height: 1.125rem; }
.info-chain { font-size: 0.625rem; color: #a5a6a8; line-height: 1rem; margin-top: 0; cursor: pointer; }
.info-copy { width: 0.625rem; height: 0.625rem; margin-left: 0.3125rem; }

/* 元初俱乐部 */
.mine-mid {
  border-radius: 0.625rem;
  margin: 0 0.90625rem 1.09375rem;
  height: 3.75rem;
  padding-left: 0.84375rem; padding-right: 1.0625rem;
  background: linear-gradient(to left, #5e20a4, #7c29b3 37%, #471e63 67%, #371d4d);
}
.mine-mid_label {
  font-size: 0.96875rem; font-weight: 700;
  background: linear-gradient(to left, #fccffc, #ebf8fd);
  -webkit-background-clip: text; background-clip: text;
  -webkit-text-fill-color: transparent; color: transparent;
}
.mine-mid_text { color: #a680bf; font-size: 0.75rem; margin-top: 0.125rem; }
.mine-mid_btn {
  width: 4.3125rem; height: 1.625rem; line-height: 1.625rem; text-align: center;
  border-radius: 0.8125rem;
  background: linear-gradient(to left, #fccffc, #ebf8fd);
  color: #6a21ae; font-size: 0.75rem; font-weight: 500;
}

/* 数藏订单 / 邀请好友 卡片 */
.mine-btns { white-space: nowrap; border-radius: 0.8125rem 0.8125rem 0 0; border-bottom: 0.4375rem solid #f7f8fa; background: #fff; overflow: hidden; }
.mine-btns_tab { background: #f5f5f5; font-size: 0.875rem; font-weight: 500; }
.mine-btns_tab .flex-sub { position: relative; color: #a5a6a8; line-height: 2.59375rem; cursor: pointer; }
.mine-btns_tab .flex-sub.active {
  --r: 0.8125rem;
  padding-inline: 0.5em;
  border-right: var(--r) solid transparent;
  border-radius: var(--r) calc(2 * var(--r)) 0 0 / var(--r);
  background: #fff border-box;
  -webkit-mask: radial-gradient(var(--r) at 100% 0, transparent 98%, #000 101%) 100% 100% / var(--r) var(--r) no-repeat, conic-gradient(#000 0 0) padding-box;
  mask: radial-gradient(var(--r) at 100% 0, transparent 98%, #000 101%) 100% 100% / var(--r) var(--r) no-repeat, conic-gradient(#000 0 0) padding-box;
  color: #000; width: fit-content;
}
.mine-btns_tab .flex-sub.active::after {
  content: ""; position: absolute; left: 0; right: 0; bottom: 0.46875rem; margin: auto;
  width: 1.0625rem; height: 0.1875rem; border-radius: 0.1875rem; background: #6a21ae;
}
.mine-btns_items { padding: 0 0.9375rem; background: #fff; }
.mine-btns_item { height: 3.28125rem; padding: 1.0625rem 0.4375rem; cursor: pointer; }
.mine-btns_item img { width: 1.25rem; height: 1.25rem; margin-right: 0.375rem; }
.mine-btns_item span { font-size: 0.75rem; color: #000; line-height: 1.875rem; }

/* 我的藏品 / 售出资产 tabs + 搜索 + 筛选 */
.mine-tabs { padding: 0.4375rem 0.90625rem 0.1875rem; background: #fff; }
.tabs-line { position: relative; height: 1.8125rem; }
.tabs-line_item { display: inline-block; font-size: 0.8125rem; font-weight: 500; color: #7c7c7c; margin-right: 1.0625rem; line-height: 1.5625rem; cursor: pointer; }
.tabs-line_item.active { color: #000; }
.tabs-line_active { position: absolute; bottom: 0; width: 1.6875rem; height: 0.25rem; border-radius: 0.125rem; background: linear-gradient(to left, #4d10c5, #ccb7ff); transition: all 0.3s; }

.search { padding: 2.8%; }
.search-row { height: 1.75rem; background: #f5f5f5; border-radius: 1.75rem; padding: 0 0.625rem; }
.search-icon { width: 0.875rem; height: 0.875rem; margin-right: 0.3125rem; }
.search-row input { flex: 1; font-size: 0.75rem; height: 100%; }

.chunk-row { padding-bottom: 0; }
.chunk_item {
  display: inline-block; height: 1.375rem; line-height: 1.375rem;
  border-radius: 1.75rem; padding: 0 0.75rem;
  background: #f5f5f5; color: #9e9e9e;
  font-size: 0.75rem; font-weight: 500; margin-right: 0.625rem; cursor: pointer;
}
.chunk_item.active { background: linear-gradient(to left, #4d10c5, #824dfe); color: #ccb7ff; }
.chunk-open { width: 1.171875rem; height: 1.28125rem; margin-left: auto; cursor: pointer; }

/* 藏品网格（原站：藏品区整体白底，卡片图片圆角 0.53125rem） */
.mine-grid {
  display: grid; grid-template-columns: repeat(2, 10.125rem);
  gap: 0.53125rem 1.375rem;
  padding: 0.5rem 0.9375rem 0.9375rem;
  justify-content: space-between;
  background: #fff;
}
.mine-card_img { width: 10.125rem; height: 10.125rem; object-fit: cover; display: block; border-radius: 0.53125rem; }
.mine-card_name { font-size: 0.75rem; font-weight: 500; color: #000; margin-top: 0.4375rem; line-height: 1rem; }
.mine-card_hold { font-size: 0.53125rem; color: #a5a6a8; line-height: 1rem; }

.nodata { padding: 2rem 0 3rem; text-align: center; color: #999; font-size: 0.75rem; background: #fff; }
.nodata img { width: 5rem; height: 5rem; margin: 0 auto 0.5rem; opacity: 0.9; }

.toast-mask {
  position: fixed; top: 20%; left: 50%; transform: translateX(-50%);
  background: rgb(0 0 0 / 70%); color: #fff; font-size: 0.8125rem;
  padding: 0.5rem 0.75rem; border-radius: 0.5rem; max-width: 70%; z-index: 999;
}
</style>

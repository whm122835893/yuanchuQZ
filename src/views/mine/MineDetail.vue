<template>
  <!-- 藏品详情（原站 pages-mine-detail.C8TrfruK.js：GET /web/collection/detail?id={collectionItemId}，状态驱动底部按钮） -->
  <DetailCard :data="info" @follow="toggleFollow">
    <template #bottom>
      <div class="market-link flex align-center text-medium" @click="goMarket">
        市场列表
        <svg viewBox="0 0 10 16" width="8" height="13" style="margin-left: 2px"><path d="M1.5 1l7 7-7 7" fill="none" stroke="#1e1e1e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
      <div class="foot-btn flex-sub flex align-center justify-center bg-primary" @click="onAction">
        {{ acting ? '处理中…' : btnText }}
      </div>
    </template>
  </DetailCard>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DetailCard from '@/components/DetailCard.vue'
import { payApi } from '@/api/pay'

const route = useRoute()
const router = useRouter()

const info = ref({})
const acting = ref(false)

const itemId = ref('')

const btnText = computed(() => (info.value.status === 1 ? '立即寄售' : info.value.status === 3 ? '取消寄售' : '锁单中'))

function showToast(text) {
  const el = document.createElement('div')
  el.textContent = text
  el.style.cssText = 'position:fixed;top:40%;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.7);color:#fff;font-size:.8125rem;padding:.5rem .75rem;border-radius:.5rem;z-index:999;white-space:nowrap;'
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 1800)
}

async function load() {
  const data = await payApi.collectionDetail(itemId.value)
  if (data) info.value = data
}

// 原站 F()：store.collection = data → market/list?id={collectionId}
function goMarket() {
  router.push(`/pages/market/list?id=${info.value.collectionId}`)
}

// 原站底部按钮：status 1 → consign?id={id}；status 3 → unConsignment → 操作成功 → reload；其他锁单不可点
function onAction() {
  if (info.value.status === 1) return router.push(`/pages/market/consign?id=${info.value.id}`)
  if (info.value.status === 3) {
    acting.value = true
    payApi.unConsignment({ collectionItemId: itemId.value }).then(() => {
      acting.value = false
      showToast('操作成功')
      load()
    }).catch(() => { acting.value = false })
  }
}

// 原站 onFollow：follow/unfollow({collectionId}) 后本地翻转
async function toggleFollow() {
  if (!info.value.collectionId) return
  const api = info.value.follow ? payApi.unfollow : payApi.follow
  const data = await api({ collectionId: info.value.collectionId })
  if (data) info.value.follow = !info.value.follow
}

onMounted(() => {
  itemId.value = route.query.id || ''
  if (itemId.value) load()
})

// 同路由不同 query（组件复用）时重新加载，等价原站每次 onLoad
watch(() => route.query.id, (v) => {
  if (v && route.path === '/pages/mine/detail') {
    itemId.value = v
    info.value = {}
    load()
  }
})
</script>

<style scoped>
.market-link { margin-right: 1.875rem; font-size: 1rem; cursor: pointer; flex-shrink: 0; }
.flex { display: flex; }
.flex-sub { flex: 1; min-width: 0; }
.align-center { align-items: center; }
.justify-center { justify-content: center; }
.text-medium { font-weight: 500; }
.bg-primary { background-color: #6a21ae; }
.foot-btn { height: 2.96875rem; line-height: 2.96875rem; text-align: center; border-radius: 2.96875rem; font-size: 1.0625rem; font-weight: 500; color: #fff; cursor: pointer; }
</style>

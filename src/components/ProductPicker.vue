<template>
  <!-- 藏品选择弹窗（原站 product 组件 data-v-93a87117：底部圆角弹层 + 持有明细列表） -->
  <div v-if="show" class="picker-mask" @click="close" @touchmove.prevent>
    <div class="picker flex flex-direction bg-white" @click.stop>
      <div class="picker-top flex justify-between align-start">
        <div>
          <div class="picker-name text-medium">{{ productName }}</div>
          <div class="picker-sub text-grey">持有:{{ total }}个</div>
        </div>
        <img class="picker-close" src="/static/images/common/close.png" alt="" @click="close" />
      </div>
      <div class="picker-list flex-sub overflow-scroll">
        <div v-for="(it, i) in items" :key="it.collectionItemId" class="picker-item flex align-center bg-white" @click="$emit('itemClick', it)">
          <img class="picker-pic" :src="productImage" mode="aspectFill" alt="" />
          <div class="flex-sub picker-item_rt flex flex-direction justify-between">
            <div class="picker-no text-medium">#{{ it.collectionNo || '' }}</div>
            <div class="flex picker-item_meta text-grey">
              <span v-if="it.buyPrice" class="picker-price">购买价格 {{ it.buyPrice }}</span>
              <span v-if="'holdDays' in it">持仓天数 {{ it.holdDays || 0 }}</span>
            </div>
          </div>
          <div class="picker-check flex align-center justify-center">
            <svg v-if="selected.indexOf(it.collectionItemId) > -1" viewBox="0 0 12 10" width="11" height="9"><path d="M1 5l3.5 3.5L11 1" fill="none" stroke="#6a21ae" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </div>
        </div>
        <div v-if="!items.length" class="picker-empty text-grey">暂无持有藏品</div>
      </div>
      <!-- 可选底部插槽（活动详情页：已选择 N 个 + 确定） -->
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { payApi } from '@/api/pay'

const props = defineProps({
  show: { type: Boolean, default: false },
  productId: { type: [String, Number], default: '' },
  productName: { type: String, default: '' },
  productImage: { type: String, default: '' },
  state: { type: [String, Number], default: 1 },
  selected: { type: Array, default: () => [] }, // 已选 collectionItemId
})
const emit = defineEmits(['update:show', 'itemClick'])

const items = ref([])
const total = ref(0)

watch(() => props.show, async (v) => {
  if (!v || !props.productId) return
  // GET /web/collection/myCollectionDetail?status=1&collectionId=
  const data = await payApi.myCollectionDetail({ status: props.state, collectionId: props.productId })
  if (data) {
    items.value = data.list || []
    total.value = data.total || 0
  }
})

function close() {
  emit('update:show', false)
}
</script>

<style scoped>
.picker-mask { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.4); z-index: 100; }
.picker { position: absolute; left: 0; right: 0; bottom: 0; border-radius: 1rem 1rem 0 0; padding: 0.90625rem; max-height: 70vh; }
.bg-white { background: #fff; }
.flex { display: flex; }
.flex-direction { flex-direction: column; }
.flex-sub { flex: 1; min-width: 0; }
.align-center { align-items: center; }
.align-start { align-items: flex-start; }
.justify-between { justify-content: space-between; }
.justify-center { justify-content: center; }
.text-grey { color: #969799; }
.text-medium { font-weight: 500; }
.bg-primary { background-color: #6a21ae; }
.picker-name { font-size: 1.0625rem; margin-bottom: 0.3125rem; color: #1e1e1e; }
.picker-sub { font-size: 0.75rem; }
.picker-close { width: 1.40625rem; height: 1.40625rem; cursor: pointer; }
.picker-list { margin-top: 0.46875rem; overflow-y: auto; }
.picker-item { padding: 0.625rem 0; cursor: pointer; }
.picker-pic { width: 2.65625rem; height: 2.65625rem; border-radius: 0.28125rem; object-fit: cover; flex-shrink: 0; }
.picker-item_rt { margin-left: 0.625rem; height: 2.65625rem; }
.picker-no { font-size: 0.8125rem; color: #1e1e1e; }
.picker-item_meta { font-size: 0.75rem; margin-top: 0.3125rem; }
.picker-price { margin-right: 0.75rem; }
.picker-check { width: 1.5rem; height: 1.5rem; padding-top: 0.1875rem; border-radius: 0.375rem; border: 2px solid #6a21ae; margin-left: 0.46875rem; flex-shrink: 0; }
.picker-empty { text-align: center; padding: 2rem 0; font-size: 0.8125rem; }
</style>

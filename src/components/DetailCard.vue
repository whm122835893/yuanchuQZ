<template>
  <!-- 藏品详情展示组件（原站 index.DlECEYCL.js 组件 data-v-ae5dced2：mine/detail 与 market/detail 共用） -->
  <div class="detail flex flex-direction">
    <div class="nav">
      <div class="nav-back" @click="router.back()">
        <svg viewBox="0 0 12 20" width="9" height="15"><path d="M10.5 1.5L2 10l8.5 8.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
      </div>
      <div class="detail-header_btn" @click="$emit('follow')">
        <img v-if="data.follow" class="detail-star" src="/static/images/market/star.png" alt="已关注" />
        <img v-else class="detail-star" src="/static/images/market/star_primary.png" alt="关注" />
      </div>
    </div>

    <div class="detail-scroll flex-sub overflow-scroll bg-white">
      <!-- 头部大图（背景=藏品图 cover + 渐变遮罩 + 黑色展台图，前景毛玻璃卡片） -->
      <div class="detail-info" :style="{ backgroundImage: `url(${data.resourceUrl || data.imageUrl || ''})` }">
        <div class="detail-info_after" />
        <div class="detail-info_avatar">
          <img class="detail-info_pic" :src="data.resourceUrl || data.imageUrl || '/static/images/common/noData.png'" alt="" />
        </div>
        <div class="detail-info_name text-center text-white text-medium">{{ data.collectionName }}</div>
        <div class="flex align-center justify-center">
          <div class="detail-info_tag flex align-center">
            <div class="detail-info_tag_label">发行</div>
            <span class="text-white detail-info_tag_num">{{ data.publishCount || 0 }}份 </span>
          </div>
          <div class="detail-info_tag flex align-center">
            <div class="detail-info_tag_label">流通</div>
            <span class="text-white detail-info_tag_num">{{ data.circulationCount || 0 }}份 </span>
          </div>
        </div>
        <div class="detail-info_hash">
          <div class="flex align-center hash">
            <span class="text-grey">区块链地址</span>
            <span class="text-white hash-val">{{ data.contractAddress || '-' }}</span>
            <img v-if="data.contractAddress" class="hash-copy" src="/static/images/common/copy_white.png" alt="复制" @click="copyHash" />
          </div>
        </div>
      </div>

      <!-- 介绍/须知（原站 detail-bot：上移 10px 圆角白卡） -->
      <div class="detail-bot">
        <div class="detail-grey">
          <div class="detail-title flex align-center">
            <div class="detail-title_cn">藏品介绍</div>
            <div class="detail-title_en">COLLECTION INTRODUCTION</div>
          </div>
          <div class="detail-desc" v-html="data.description || ''" />
        </div>
        <div class="detail-grey">
          <div class="detail-title flex align-center">
            <div class="detail-title_cn">藏品须知</div>
            <div class="detail-title_en">COLLECTION NOTICE</div>
          </div>
          <div>数字藏品为虚拟数字商品，而非实物，仅限实名认证为年满18周岁，并小于60周岁的中国大陆用户购买。数字藏品的版权由发行方或原创者拥有，除另行取得版权拥有者书面同意外，用户不得将数字藏品用于任何商业用途。本商品一经售出，不支持退换。请勿对数字藏品进行炒作、场外交易、欺诈，或以任何其他非法方式进行使用。</div>
        </div>
      </div>
    </div>

    <div v-if="showBottom" class="foot bg-white">
      <slot name="bottom" />
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

defineProps({
  data: { type: Object, default: () => ({}) },
  showBottom: { type: Boolean, default: true },
})
defineEmits(['follow'])

const router = useRouter()

function copyHash() {
  // 原站 aA：剪贴板复制合约地址
  const el = document.createElement('textarea')
  el.value = ''
  document.body.appendChild(el)
  el.select()
  document.execCommand('copy')
  el.remove()
}
</script>

<style scoped>
.detail { height: 100vh; background: #1e1e1e; display: flex; flex-direction: column; }
.flex { display: flex; }
.flex-direction { flex-direction: column; }
.flex-sub { flex: 1; min-width: 0; }
.align-center { align-items: center; }
.justify-center { justify-content: center; }
.text-center { text-align: center; }
.text-white { color: #fff; }
.text-grey { color: #969799; }
.text-medium { font-weight: 500; }
.bg-white { background: #fff; }

.nav { position: relative; height: 2.75rem; display: flex; align-items: center; background: #1e1e1e; flex-shrink: 0; }
.nav-back { position: absolute; left: 0.75rem; top: 0; bottom: 0; width: 2rem; display: flex; align-items: center; cursor: pointer; }
.detail-header_btn { position: absolute; right: 0.9375rem; width: 1.59375rem; height: 1.59375rem; border-radius: 50%; background: #fff; display: flex; justify-content: center; align-items: center; cursor: pointer; }
.detail-star { width: 0.84375rem; height: 0.7875rem; }

.detail-scroll { overflow-y: auto; }
/* 头部（原站 detail-info：bg cover + :after 渐变/展台两层，此处拆 detail-info_after） */
.detail-info { position: relative; padding-top: 5.3125rem; background-repeat: no-repeat; background-position: top; background-size: cover; overflow: hidden; }
.detail-info_after { content: ""; position: absolute; inset: 0; backdrop-filter: blur(5px); background: linear-gradient(to bottom, rgba(30,30,30,0), #1e1e1e 15%, #1e1e1e) no-repeat bottom center / 100% 10.3125rem, url('/static/images/market/stage.png') no-repeat center calc(100% - 6.875rem) / 21.25rem 7.1875rem; }
/* 藏品展示卡：原站共享详情组件带 card 旋转动画（±20° 左右摇摆，6s linear alternate） */
.detail-info_avatar { position: relative; width: 12.875rem; height: 12.875rem; padding: 0.25rem; backdrop-filter: blur(10px); background: rgba(255, 255, 255, 0.4); margin: auto; animation: card 6s linear infinite alternate; }
@keyframes card {
  0% { transform: perspective(1000px) rotateY(0); }
  33% { transform: perspective(1000px) rotateY(-20deg); }
  66% { transform: perspective(1000px) rotateY(0); }
  to { transform: perspective(1000px) rotateY(20deg); }
}
.detail-info_pic { width: 100%; height: 100%; object-fit: cover; display: block; }
.detail-info_name { position: relative; font-size: 1.40625rem; line-height: 1.5rem; margin-top: 7.8125rem; margin-bottom: 0.625rem; }
.detail-info_tag { position: relative; border-radius: 0.25rem; background: rgba(66, 66, 79, 0.5); font-size: 0.5625rem; height: 0.9375rem; width: fit-content; margin-top: 0.625rem; overflow: hidden; padding-right: 0.3125rem; }
.detail-info_tag + .detail-info_tag { margin-left: 0.625rem; }
.detail-info_tag_label { padding: 0 0.46875rem; line-height: 0.9375rem; color: #fff; background: #6a21ae; }
.detail-info_tag_num { font-size: 0.625rem; margin-left: 0.3125rem; line-height: 0.625rem; }
.detail-info_hash { position: relative; padding: 1.09375rem 1.25rem 1.5625rem; border-radius: 1.21875rem; }
.detail-info_hash .hash { background: #151515; padding: 1.15625rem 1.71875rem; border-radius: 1.21875rem; font-size: 0.875rem; }
.detail-info_hash .hash .text-grey { flex-shrink: 0; margin-right: 2rem; }
.hash-val { margin-right: 0.625rem; word-break: break-all; }
.hash-copy { width: 1.375rem; height: 1.375rem; cursor: pointer; flex-shrink: 0; }

/* 介绍/须知（原站 detail-bot translateY(-10px) 圆角） */
.detail-bot { position: relative; overflow: hidden; transform: translateY(-0.625rem); border-radius: 0.53125rem 0.53125rem 0 0; }
.detail-grey { width: 100%; background: #fff; padding: 0.6875rem 0.9375rem 0.9375rem; margin-bottom: 0.375rem; color: #4d4d4d; line-height: 1.25rem; }
.detail-grey :deep(img) { max-width: 100%; }
.detail-title { position: relative; margin-bottom: 0.9375rem; line-height: 1.5625rem; }
.detail-title_cn { position: relative; z-index: 1; font-size: 1.0625rem; font-weight: 700; color: #1e1e1e; }
.detail-title_en { position: absolute; z-index: 0; left: 0; font-size: 1.1875rem; font-weight: 700; color: #f2e5ff; bottom: -0.375rem; }
.detail-desc { word-break: break-word; }

.foot { display: flex; min-height: 5.625rem; align-items: center; padding: 0.625rem 1.0625rem calc(1.25rem + env(safe-area-inset-bottom)); flex-shrink: 0; }
</style>

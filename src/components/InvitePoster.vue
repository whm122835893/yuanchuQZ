<template>
  <!-- 邀请海报弹窗（复刻原站 poster 组件 data-v-1ae16481） -->
  <div v-if="show" class="poster-overlay" @touchmove.prevent @click.self="close">
    <!-- 海报主体：背景图含全部文案，点击保存合成图 -->
    <div class="poster" @click="save">
      <!-- 二维码 canvas（原站：80rpx=40px，right 10px bottom 7.5px，圆角 5px） -->
      <div class="poster-qrcode">
        <canvas ref="qrCanvas" width="100" height="100"></canvas>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'InvitePoster' }
</script>

<script setup>
import { ref, watch, nextTick } from 'vue'
import QRCode from 'qrcode'
import { mineApi } from '@/api/mine'

const props = defineProps({ show: Boolean })
const emit = defineEmits(['update:show'])

const qrCanvas = ref(null)
let invitationCode = ''

function close() {
  emit('update:show', false)
}

function drawQr() {
  // 原站二维码内容：登录页带邀请码
  const text = `https://h5.yluc.cn/#/pages/login/index?code=${invitationCode}`
  QRCode.toCanvas(qrCanvas.value, text, {
    width: 100,
    margin: 4,
    color: { dark: '#000000', light: '#ffffff' },
  }).catch(() => {})
}

// 点击/长按海报：合成 poster.png + 二维码，触发下载（对应原站 saveImageToPhotosAlbum 的 H5 降级）
async function save() {
  try {
    const img = new Image()
    img.src = '/static/images/mine/poster.png'
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej })
    const W = 750, H = 1067 // 2x 的 498×721rpx 画布，与原站 lime-painter 板宽一致
    const cv = document.createElement('canvas')
    cv.width = W; cv.height = H
    const ctx = cv.getContext('2d')
    ctx.drawImage(img, 0, 0, W, H)
    const qr = qrCanvas.value
    if (qr) {
      // 原站：白底 padding 6rpx，圆角 10rpx，right 20rpx bottom 15rpx（rpx→px×2 画布）
      const size = 80 * 2, pad = 6 * 2, r = 10 * 2
      const x = W - size - 20 * 2, y = H - size - 15 * 2
      ctx.save()
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.moveTo(x + r, y)
      ctx.arcTo(x + size, y, x + size, y + size, r)
      ctx.arcTo(x + size, y + size, x, y + size, r)
      ctx.arcTo(x, y + size, x, y, r)
      ctx.arcTo(x, y, x + size, y, r)
      ctx.fill()
      ctx.drawImage(qr, x + pad, y + pad, size - pad * 2, size - pad * 2)
      ctx.restore()
    }
    const a = document.createElement('a')
    a.style.display = 'none'
    a.href = cv.toDataURL('image/png')
    a.download = `海报-${Date.now()}.png`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  } catch (e) { /* 保存失败静默，与原站 fail 分支一致 */ }
}

watch(() => props.show, async (v) => {
  if (!v) return
  try {
    const profile = await mineApi.profiles()
    invitationCode = (profile && profile.invitationCode) || ''
  } catch (e) { invitationCode = '' }
  await nextTick()
  drawQr()
})
</script>

<style scoped>
/* 原站 z-popup：z-index 50、遮罩 rgba(0,0,0,0.5)、透明背景、点遮罩关闭 */
.poster-overlay {
  position: fixed; inset: 0; z-index: 50;
  background: rgba(0, 0, 0, 0.5);
  display: flex; align-items: center; justify-content: center;
}
/* 原站 .poster[data-v-1ae16481]：15.5625rem × 22.53125rem，背景图 100% 覆盖 */
.poster {
  position: relative; /* 供 .poster-qrcode absolute 定位 */
  width: 15.5625rem; height: 22.53125rem;
  background: url('/static/images/mine/poster.png') no-repeat center / 100%;
  cursor: pointer;
}
/* 原站 .poster-qrcode[data-v-1ae16481]：right .625rem bottom .46875rem 圆角 .3125rem */
.poster-qrcode {
  position: absolute; right: 0.625rem; bottom: 0.46875rem;
  width: 2.5rem; height: 2.5rem;
  border-radius: 0.3125rem; overflow: hidden; background: #fff;
}
.poster-qrcode canvas { width: 100%; height: 100%; display: block; }
</style>

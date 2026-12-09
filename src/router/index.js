import { createRouter, createWebHashHistory } from 'vue-router'

// 路由表 = 原站 pages.json 全量路由（hash 模式，与原站一致）
const routes = [
  { path: '/', redirect: '/pages/home/index' },

  // ── 登录 ──
  { path: '/pages/login/index', component: () => import('@/views/login/LoginIndex.vue') },
  { path: '/pages/login/register', component: () => import('@/views/login/LoginRegister.vue'), meta: { title: '注册' } },
  { path: '/pages/login/sms', component: () => import('@/views/login/LoginSms.vue'), meta: { title: '验证码登录' } },

  // ── 首页 ──
  { path: '/pages/home/index', component: () => import('@/views/home/HomeIndex.vue'), meta: { title: '首页', tab: true } },
  { path: '/pages/home/batch', component: () => import('@/views/home/HomeBatch.vue'), meta: { title: '批量购买' } },
  { path: '/pages/home/detail', component: () => import('@/views/home/HomeDetail.vue'), meta: { title: '藏品详情' } },
  { path: '/pages/home/draw', component: () => import('@/views/home/HomeDraw.vue'), meta: { title: '抽签' } },
  { path: '/pages/home/earth', component: () => import('@/views/home/HomeEarth.vue'), meta: { title: '元初宇宙' } },
  { path: '/pages/home/land', component: () => import('@/views/home/HomeLand.vue'), meta: { title: '虚拟地块' } },
  { path: '/pages/home/lottery', component: () => import('@/views/home/Lottery.vue'), meta: { title: '抽奖活动' } },
  { path: '/pages/home/record', component: () => import('@/views/home/HomeRecord.vue'), meta: { title: '抽奖记录' } },
  { path: '/pages/home/sale', component: () => import('@/views/home/HomeSale.vue'), meta: { title: '发售记录' } },
  { path: '/pages/home/sign', component: () => import('@/views/home/HomeSign.vue'), meta: { title: '签到中心' } },

  // ── 市场（鉴赏） ──
  { path: '/pages/market/index', component: () => import('@/views/market/MarketIndex.vue'), meta: { title: '鉴赏', tab: true } },
  { path: '/pages/market/batch', component: () => import('@/views/market/MarketBatch.vue'), meta: { title: '批量购买' } },
  { path: '/pages/market/consign', component: () => import('@/views/market/MarketConsign.vue'), meta: { title: '寄售' } },
  { path: '/pages/market/detail', component: () => import('@/views/market/MarketDetail.vue'), meta: { title: '市场详情' } },
  { path: '/pages/market/entrust', component: () => import('@/views/market/MarketEntrust.vue'), meta: { title: '委托' } },
  { path: '/pages/market/list', component: () => import('@/views/market/MarketList.vue'), meta: { title: '藏品市场' } },
  { path: '/pages/market/purchase', component: () => import('@/views/market/MarketPurchase.vue'), meta: { title: '求购' } },
  { path: '/pages/market/sell', component: () => import('@/views/market/MarketSell.vue'), meta: { title: '出售' } },

  // ── 活动 ──
  { path: '/pages/activity/index', component: () => import('@/views/activity/ActivityIndex.vue'), meta: { title: '活动中心' } },
  { path: '/pages/activity/detail', component: () => import('@/views/activity/ActivityDetail.vue'), meta: { title: '活动详情' } },

  // ── 我的 ──
  { path: '/pages/mine/index', component: () => import('@/views/mine/MineIndex.vue'), meta: { title: '我的', tab: true } },
  { path: '/pages/mine/detail', component: () => import('@/views/mine/MineDetail.vue'), meta: { title: '藏品详情' } },
  { path: '/pages/mine/level', component: () => import('@/views/mine/MineLevel.vue'), meta: { title: '会员等级' } },
  { path: '/pages/mine/wallet', component: () => import('@/views/mine/MineWallet.vue'), meta: { title: '钱包管理' } },

  // ── 订单 ──
  { path: '/pages/order/index', component: () => import('@/views/order/OrderIndex.vue'), meta: { title: '订单' } },
  { path: '/pages/order/detail', component: () => import('@/views/order/OrderDetail.vue'), meta: { title: '订单详情' } },

  // ── 公告 ──
  { path: '/pages/notice/index', component: () => import('@/views/notice/NoticeIndex.vue'), meta: { title: '活动', tab: true } },
  { path: '/pages/notice/detail', component: () => import('@/views/notice/NoticeDetail.vue'), meta: { title: '官方公告' } },

  // ── 设置 ──
  { path: '/pages/setting/index', component: () => import('@/views/setting/SettingIndex.vue'), meta: { title: '设置中心' } },
  { path: '/pages/setting/account', component: () => import('@/views/setting/SettingAccount.vue'), meta: { title: '个人信息' } },
  { path: '/pages/setting/agreement', component: () => import('@/views/setting/SettingAgreement.vue'), meta: { title: '协议' } },
  { path: '/pages/setting/auth', component: () => import('@/views/setting/SettingAuth.vue'), meta: { title: '实名认证' } },
  { path: '/pages/setting/password', component: () => import('@/views/setting/SettingPassword.vue'), meta: { title: '登录密码' } },
  { path: '/pages/setting/safe', component: () => import('@/views/setting/SettingSafe.vue'), meta: { title: '操作密码' } },
  // 原站 39 页完整配置中的 webview 载体页
  { path: '/pages/webview/index', component: () => import('@/views/webview/WebviewIndex.vue'), meta: { title: 'Webview' } },
  { path: '/pages/webview/orther', component: () => import('@/views/webview/WebviewOther.vue'), meta: { title: '网页' } },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? String(to.meta.title) : '元初数藏'
  next()
})

export default router

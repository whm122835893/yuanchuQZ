import { request } from './request'
import { MARKET_ITEMS, MARKET_WANTBUY_ITEMS } from './marketData'
import { ORDER_ITEMS } from './orderData'

// 出售页持有藏品明细（演示值：真实账号持有 0 个，此处构造使流程可演示，格式与
// GET /web/collection/myCollectionDetail 响应一致；status 1=持有 3=寄售中）
export const MY_COLLECTION_ITEMS = [
  { collectionItemId: 900001, collectionId: 823, collectionNo: '088621', buyPrice: 9.9, holdDays: 35, status: 1 },
  { collectionItemId: 900002, collectionId: 823, collectionNo: '088622', buyPrice: 3.0, holdDays: 12, status: 1 },
  { collectionItemId: 900003, collectionId: 788, collectionNo: '000012', buyPrice: 6.6, holdDays: 88, status: 1 },
  { collectionItemId: 900004, collectionId: 818, collectionNo: '090001', buyPrice: 1.0, holdDays: 5, status: 1 },
  { collectionItemId: 900005, collectionId: 818, collectionNo: '090002', buyPrice: 1.0, holdDays: 4, status: 1 },
  { collectionItemId: 900006, collectionId: 818, collectionNo: '090003', buyPrice: 1.0, holdDays: 3, status: 1 },
]

const followedIds = new Set() // 本地关注状态（原站来自服务端）

// 交易/钱包模块接口 mock——返回结构与原站真实响应一致
// 原站接口（web.yluc.cn，鉴权头 web-token）：
//   GET  /web/user/getFee                —— 综合服务费率（真实响应 0.06，即 6%）
//   GET  /web/user/getPayType            —— 已开通支付方式（真实响应 data:[]，未开通任何钱包）
//   GET  /web/collection/detail?id=      —— 寄售页藏品信息（imageUrl/collectionNo/publishCount）
//   POST /web/collection/consignment     —— 寄售上架 {price,password,payType,collectionItemId}
//   GET  /api/orders/wantToBuyDetail     —— 求购/委托页藏品信息（?collectionId=）
//   POST /api/orders/createWantToBuyOrder —— 发起求购 {count,price,payType,collectionId} → {orderNo}
//   GET  /api/orders/walletManager       —— 开通钱包跳转地址（returnUrl 参数）

// 支付方式默认表（原站 early_user store getWallet：getPayType 返回空时 open 全为 false）
export const PAY_TYPES = [
  { type: 1, label: '汇', name: '易宝钱包', desc: '安全便捷，交易更高效', color: '#22AB38', open: true, icon: '/static/images/common/pay_yb.png' },
  { type: 2, label: '支', name: '支付宝', desc: '', color: '#06b4fd', open: true, icon: '/static/images/common/pay_ali.png' },
]

let openedPayTypes = [] // 本地记录"已开通"状态（原站来自服务端，此处本地维护）

export const payApi = {
  // GET /web/user/getFee —— 综合服务费率
  getFee() {
    return request({
      url: '/web/user/getFee',
      mockHandler() { return { code: 200, msg: '成功', data: 0.06 } },
    })
  },

  // GET /web/user/getPayType —— 已开通支付方式（原站真实响应为空数组）
  getPayType() {
    return request({
      url: '/web/user/getPayType',
      mockHandler() { return { code: 200, msg: '成功', data: openedPayTypes.slice() } },
    })
  },

  // 收款账户列表（原站 store.getWallet：默认两项 open:true，再按 getPayType 结果覆盖为 false）
  payTypes() {
    return PAY_TYPES.map((p) => ({ ...p, open: openedPayTypes.indexOf(p.type) > -1 }))
  },

  // GET /web/collection/detail —— 藏品/持有明细详情（寄售页传 collectionId，藏品详情页传 collectionItemId）
  collectionDetail(id) {
    return request({
      url: '/web/collection/detail',
      data: { id },
      mockHandler() {
        // collectionItemId → 返回持有明细详情（status 1 持有可寄售 / 3 寄售中）
        const mine = MY_COLLECTION_ITEMS.find((i) => i.collectionItemId === Number(id))
        if (mine) {
          // 788 元力胶囊不在市场列表 mock 中，用我的藏品 mock 兜底
          const item = MARKET_ITEMS.find((i) => i.id === mine.collectionId)
            || { id: mine.collectionId, name: '元力胶囊', resourceUrl: '/static/images/mine/jn.gif', publishCount: 0, circulationCount: 0 }
          return {
            code: 200, msg: '成功',
            data: {
              id: item.id,
              collectionItemId: mine.collectionItemId,
              collectionId: item.id,
              collectionName: item.name,
              imageUrl: item.resourceUrl,
              collectionNo: mine.collectionNo,
              publishCount: item.publishCount,
              circulationCount: item.circulationCount,
              contractAddress: null, // 原站无合约地址时显示 -
              description: `<div>演示数据——原站此处展示发行方为《${item.name}》提供的富文本介绍。</div>`,
              follow: false,
              status: mine.status,
            },
          }
        }
        const item = MARKET_ITEMS.find((i) => i.id === Number(id))
        if (!item) return { code: 500, msg: '无权限查询！', data: null }
        // collectionId → 未持有该藏品（锁单中）
        return {
          code: 200, msg: '成功',
          data: {
            id: item.id,
            collectionId: item.id,
            collectionName: item.name,
            imageUrl: item.resourceUrl,
            collectionNo: null,
            publishCount: item.publishCount,
            circulationCount: item.circulationCount,
            contractAddress: null,
            description: `<div>演示数据——原站此处展示发行方为《${item.name}》提供的富文本介绍。</div>`,
            follow: false,
            status: 0,
          },
        }
      },
    })
  },

  // POST /web/collection/unConsignment —— 取消寄售 {collectionItemId}（藏品详情页 status 3）
  unConsignment({ collectionItemId }) {
    return request({
      url: '/web/collection/unConsignment',
      method: 'POST',
      data: { collectionItemId },
      mockHandler() {
        const mine = MY_COLLECTION_ITEMS.find((i) => i.collectionItemId === Number(collectionItemId))
        if (mine) mine.status = 1
        return { code: 200, msg: '成功', data: true }
      },
    })
  },

  // POST /web/collection/follow、/web/collection/unfollow —— 关注/取关 {collectionId}
  follow({ collectionId }) {
    return request({
      url: '/web/collection/follow',
      method: 'POST',
      data: { collectionId },
      mockHandler() { followedIds.add(Number(collectionId)); return { code: 200, msg: '成功', data: true } },
    })
  },
  unfollow({ collectionId }) {
    return request({
      url: '/web/collection/unfollow',
      method: 'POST',
      data: { collectionId },
      mockHandler() { followedIds.delete(Number(collectionId)); return { code: 200, msg: '成功', data: true } },
    })
  },

  // POST /web/collection/consignment —— 寄售上架
  consignment({ price, password, payType, collectionItemId }) {
    return request({
      url: '/web/collection/consignment',
      method: 'POST',
      data: { price, password, payType, collectionItemId },
      mockHandler() {
        if (!password || password.length !== 6) return { code: 1015, msg: '密码错误', data: null }
        return { code: 200, msg: '成功', data: true }
      },
    })
  },

  // GET /api/orders/wantToBuyDetail —— 求购/委托页藏品信息
  wantToBuyDetail(collectionId) {
    return request({
      url: '/api/orders/wantToBuyDetail',
      data: { collectionId },
      mockHandler() {
        const item = MARKET_ITEMS.find((i) => i.id === Number(collectionId))
        if (!item) return { code: 500, msg: '无权限查询！', data: null }
        return {
          code: 200, msg: '成功',
          data: {
            id: item.id,
            name: item.name,
            resourceUrl: item.resourceUrl,
            limitUp: item.limitUp,
            marketMinPrice: item.marketMinPrice,
            ownCount: 0, // 原站 wantToBuyDetail 返回 ownCount（委托页「拥有数量」，该账号实测 0）
            wantToBuyMinPrice: 2, // 原站页面展示「不得低于2元」
          },
        }
      },
    })
  },

  // POST /api/orders/createWantToBuyOrder —— 发起求购（返回 orderNo，原站随后跳订单详情）
  createWantToBuyOrder({ count, price, payType, collectionId }) {
    return request({
      url: '/api/orders/createWantToBuyOrder',
      method: 'POST',
      data: { count, price, payType, collectionId },
      mockHandler() {
        const item = MARKET_ITEMS.find((i) => i.id === Number(collectionId)) || {}
        const orderNo = 'WTB' + new Date().getTime()
        // 写入订单 mock，供订单详情/列表页读取（orderType 4=求购，status 1=待付款）
        ORDER_ITEMS.unshift({
          id: ORDER_ITEMS.length + 1,
          orderNo,
          orderType: 4,
          status: 1,
          collectionId: item.id,
          collectionName: item.name,
          collectionNos: '',
          imageUrl: item.resourceUrl,
          totalPrice: Number((price * count).toFixed(2)),
          number: count,
          subCount: count,
          payType: payType,
          createTime: new Date().toLocaleString('zh-CN', { hour12: false }).replaceAll('/', '-'),
        })
        return { code: 200, msg: '成功', data: { orderNo } }
      },
    })
  },

  // GET /web/collection/myCollectionDetail —— 持有藏品明细（出售页选择弹窗，query {status,collectionId}）
  myCollectionDetail({ status = 1, collectionId, pageNo = 1, pageSize = 14 } = {}) {
    return request({
      url: '/web/collection/myCollectionDetail',
      data: { status, collectionId, pageNo, pageSize },
      mockHandler() {
        const list = MY_COLLECTION_ITEMS.filter((i) => i.collectionId === Number(collectionId))
        return {
          code: 200, msg: '成功',
          data: { total: list.length, list, pageNum: pageNo, pageSize, hasNextPage: false },
        }
      },
    })
  },

  // POST /api/orders/sellerForWantToBuyOrder —— 出售给求购单 {id(求购单id), password, collectionItemId}
  sellerForWantToBuyOrder({ id, password, collectionItemId }) {
    return request({
      url: '/api/orders/sellerForWantToBuyOrder',
      method: 'POST',
      data: { id, password, collectionItemId },
      mockHandler() {
        if (!password || password.length !== 6) return { code: 1015, msg: '密码错误', data: null }
        // 注：真实接口出售后该持有明细消失；mock 保留列表以支持重复演示
        return { code: 200, msg: '成功', data: true }
      },
    })
  },

  // POST /api/orders/createCommissionedOrder —— 委托下单 {count,price,collectionId,payType} → {orderNo}
  createCommissionedOrder({ count, price, payType, collectionId }) {
    return request({
      url: '/api/orders/createCommissionedOrder',
      method: 'POST',
      data: { count, price, payType, collectionId },
      mockHandler() {
        const item = MARKET_ITEMS.find((i) => i.id === Number(collectionId)) || {}
        const orderNo = 'ENT' + new Date().getTime()
        // 写入订单 mock（orderType 5=委托，status 1=待付款）
        ORDER_ITEMS.unshift({
          id: ORDER_ITEMS.length + 1,
          orderNo,
          orderType: 5,
          status: 1,
          collectionId: item.id,
          collectionName: item.name,
          collectionNos: '',
          imageUrl: item.resourceUrl,
          totalPrice: Number((price * count).toFixed(2)),
          number: count,
          subCount: count,
          payType: payType,
          createTime: new Date().toLocaleString('zh-CN', { hour12: false }).replaceAll('/', '-'),
        })
        return { code: 200, msg: '成功', data: { orderNo } }
      },
    })
  },

  // GET /api/orders/walletManager —— 开通钱包（原站返回第三方跳转地址后 location.href）
  walletManager(returnUrl = '') {
    return request({
      url: '/api/orders/walletManager',
      data: { returnUrl },
      mockHandler() {
        // mock：直接标记为已开通（原站为跳转易宝开户页）
        openedPayTypes = [1]
        return { code: 200, msg: '成功', data: '' }
      },
    })
  },
}

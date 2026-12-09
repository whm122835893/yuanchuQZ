import { request } from './request'
import { ORDER_ITEMS } from './orderData'

// 订单模块接口 mock——返回结构与原站真实响应一致
// 原站接口（web.yluc.cn，鉴权头 web-token）：
//   GET  /web/orders/list?pageNo=1&pageSize=14&status=&finish=&type=
//        type：null全部 2市场 1首发 8合成 6申购 4求购 3批量 5委托
//        status：null全部 1待支付 2已完成/进行中 3已取消 4已退款
//   POST /web/orders/cancel   —— 取消订单（{orderNo}）
//   POST /web/orders/huiPay   —— 求购/委托支付（{orderNo}）
//   POST /web/orders/pay      —— 普通支付（{orderNo, returnUrl}）

export const orderApi = {
  // GET /web/orders/detail —— 订单详情（原站页面用 ?id={orderNo} 取数，orderNo 传给接口）
  detail(id) {
    return request({
      url: '/web/orders/detail',
      data: { orderNo: id },
      mockHandler() {
        const d = ORDER_ITEMS.find((i) => String(i.id) === String(id) || i.orderNo === String(id))
        if (!d) return { code: 500, msg: '订单不存在！', data: null }
        const now = new Date().getTime()
        // demo 倒计时 15 分钟（原站 z-count-down mm: ss）
        return { code: 200, msg: '成功', data: { ...d, systemTime: now, paymentDueTime: new Date(now + 15 * 60 * 1000).getTime() } }
      },
    })
  },

  // GET /web/orders/list —— 订单列表
  list({ pageNo = 1, pageSize = 14, status = '', finish = '', type = '' } = {}) {
    return request({
      url: '/web/orders/list',
      data: { pageNo, pageSize, status, finish, type },
      mockHandler() {
        const filtered = ORDER_ITEMS.filter((i) => {
          if (type !== '' && type !== null && String(i.orderType) !== String(type)) return false
          if (status !== '' && status !== null && String(i.status) !== String(status)) return false
          return true
        })
        const start = (pageNo - 1) * pageSize
        const list = filtered.slice(start, start + pageSize)
        return {
          code: 200, msg: '成功',
          data: {
            total: filtered.length, list,
            pageNum: pageNo, pageSize,
            hasNextPage: start + pageSize < filtered.length,
          },
        }
      },
    })
  },

  // POST /web/orders/cancel —— 取消订单
  cancel({ orderNo }) {
    return request({
      url: '/web/orders/cancel',
      method: 'POST',
      data: { orderNo },
      mockHandler() {
        return { code: 200, msg: '成功', data: true }
      },
    })
  },

  // POST /web/orders/pay —— 支付（返回支付跳转地址）
  pay({ orderNo, returnUrl = '' }) {
    return request({
      url: '/web/orders/pay',
      method: 'POST',
      data: { orderNo, returnUrl },
      mockHandler() {
        return { code: 200, msg: '成功', data: '' }
      },
    })
  },
}

// 批量购买下单（原站 /pages/home/batch 提交）：
//   POST /api/orders/createFirstOrder    —— 首发/公开发售批量下单（draw=0）
//   POST /api/orders/createPurchaseOrder —— 抽签购批量下单（draw=1）
// 请求体 { id, payType:1, count }，响应 data 为 orderNo，成功后跳 /pages/order/detail?id={orderNo}&type=1
function mockCreateOrder(orderType) {
  return ({ id, payType = 1, count = 1 } = {}) => {
    return request({
      url: orderType === 6 ? '/api/orders/createPurchaseOrder' : '/api/orders/createFirstOrder',
      method: 'POST',
      data: { id, payType, count },
      mockHandler(d) {
        const n = Math.max(1, Math.min(9, Number(d.count) || 1))
        const orderNo = String(Date.now()) + String(Math.floor(Math.random() * 9000) + 1000)
        ORDER_ITEMS.push({
          id: ORDER_ITEMS.length + 1,
          orderNo,
          orderType,
          status: 1,
          collectionId: 818,
          collectionName: '零下银河',
          collectionNos: '088901',
          imageUrl: '/static/images/market/covers/818.jpg',
          totalPrice: Math.round(9.9 * n * 100) / 100,
          number: n,
          subCount: n,
          payType: d.payType || 1,
          createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
          paymentDueTime: '2026-12-31 23:59:59',
        })
        return { code: 200, msg: '成功', data: orderNo }
      },
    })
  }
}

orderApi.createFirstOrder = mockCreateOrder(1)
orderApi.createPurchaseOrder = mockCreateOrder(6)

// 市场详情「立即购买」：POST /api/orders/quickCreateOrder {marketId, payType}
// 响应 data 为 orderNo → /pages/order/detail?id={orderNo}&type=1
orderApi.quickCreateOrder = ({ marketId, payType = 1 } = {}) => {
  return request({
    url: '/api/orders/quickCreateOrder',
    method: 'POST',
    data: { marketId, payType },
    mockHandler(d) {
      // 由 marketApi.detail 的 mock 反查挂单价（260395=3.0 定海神针 / 260524=1.0 零下银河）
      const known = { 260395: { name: '定海神针', price: 3.0, img: '/static/images/market/covers/823.jpg', cid: 823 }, 260524: { name: '零下银河', price: 1.0, img: '/static/images/market/covers/818.jpg', cid: 818 } }
      const m = known[d.marketId] || { name: '定海神针', price: 3.0, img: '/static/images/market/covers/823.jpg', cid: 823 }
      const orderNo = String(Date.now()) + String(Math.floor(Math.random() * 9000) + 1000)
      ORDER_ITEMS.push({
        id: ORDER_ITEMS.length + 1,
        orderNo,
        orderType: 2, // 市场
        status: 1,
        collectionId: m.cid,
        collectionName: m.name,
        imageUrl: m.img,
        totalPrice: m.price,
        number: 1,
        subCount: 1,
        payType: d.payType || 1,
        createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
        paymentDueTime: '2026-12-31 23:59:59',
      })
      return { code: 200, msg: '成功', data: orderNo }
    },
  })
}

// 市场批次「立即购买」：POST /api/orders/batchCreateOrder {count, price, payType, collectionId}
// 响应 data 为 orderNo → /pages/order/detail?id={orderNo}&type=1
orderApi.batchCreateOrder = ({ count, price, payType = 1, collectionId } = {}) => {
  return request({
    url: '/api/orders/batchCreateOrder',
    method: 'POST',
    data: { count, price, payType, collectionId },
    mockHandler(d) {
      const n = Math.max(1, Math.min(9, Number(d.count) || 1))
      const unit = Number(d.price) || 0
      const meta = String(d.collectionId) === '818' ? { name: '零下银河', img: '/static/images/market/covers/818.jpg' } : { name: '定海神针', img: '/static/images/market/covers/823.jpg' }
      const orderNo = String(Date.now()) + String(Math.floor(Math.random() * 9000) + 1000)
      ORDER_ITEMS.push({
        id: ORDER_ITEMS.length + 1,
        orderNo,
        orderType: 3, // 批量
        status: 1,
        collectionId: Number(d.collectionId) || 823,
        collectionName: meta.name,
        imageUrl: meta.img,
        totalPrice: Math.round(unit * n * 100) / 100,
        number: n,
        subCount: n,
        payType: d.payType || 1,
        createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
        paymentDueTime: '2026-12-31 23:59:59',
      })
      return { code: 200, msg: '成功', data: orderNo }
    },
  })
}

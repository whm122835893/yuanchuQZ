import { request } from './request'

// 我的页面接口 mock——返回结构与原站真实响应完全一致，图片已本地化

export const mineApi = {
  // GET /web/user/profiles —— 用户信息
  profiles() {
    return request({
      url: '/web/user/profiles',
      mockHandler() {
        return {
          code: 200, msg: '成功',
          data: {
            id: null,
            pictureUrl: '/static/images/mine/avatar.png',
            userName: '元初Origin Yuan用户',
            invitationCode: 'A38689CB',
            inviterId: null,
            mobileNumber: '17587881293',
            description: null,
            walletAddress: '0x7dd391420a381245e46fa5a951fe71e0e2a2262f',
            realNameStatus: true,
            createTime: '2026-05-10 16:55:18',
            payType: null,
            batchCreateOrder: false,
            panicRole: false,
          },
        }
      },
    })
  },

  // GET /web/collection/myCollection —— 我的藏品列表（type=1 藏品）
  myCollection({ pageNo = 1, pageSize = 14, type = 1, name = '' } = {}) {
    return request({
      url: '/web/collection/myCollection',
      data: { pageNo, pageSize, type, name },
      mockHandler() {
        const list = Number(type) === 1
          ? [{ collectionItemId: 900003, collectionId: 788, collectionName: '元力胶囊', imageUrl: '/static/images/mine/jn.gif', holdCount: 1, consignmentCount: 0, follow: false, open: null }]
          : []
        return {
          code: 200, msg: '成功',
          data: { total: list.length, list, pageNum: pageNo, pageSize, hasNextPage: false },
        }
      },
    })
  },

  // GET /web/orders/soldOutRecord —— 售出资产记录
  soldOutRecord({ pageNo = 1, pageSize = 14, name = '' } = {}) {
    return request({
      url: '/web/orders/soldOutRecord',
      data: { pageNo, pageSize, name },
      mockHandler() {
        return {
          code: 200, msg: '成功',
          data: { total: 0, list: [], pageNum: pageNo, pageSize, hasNextPage: false },
        }
      },
    })
  },
}

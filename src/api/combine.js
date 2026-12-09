import { request } from './request'

// 活动合成域（原站 combine.DIAij1jN.js 实测：/api/combine/*）
export const combineApi = {
  // GET /api/combine/list { pageNo, pageSize } —— 活动列表（活动中心轮播 + 历史记录）
  combineList({ pageNo = 1, pageSize = 10 } = {}) {
    return request({
      url: '/api/combine/list',
      data: { pageNo, pageSize },
      mockHandler() {
        const img = (n) => `/static/images/market/covers/${n}`
        const mk = (id, name, type, days) => {
          const begin = new Date(Date.now() - days * 864e5).toISOString()
          const end = new Date(Date.now() + (4 - days) * 864e5).toISOString()
          return {
            id,
            name,
            type, // 0=合成 2=分解 3=置换
            activityBanner: img(id === 1 ? '823.jpg' : id === 2 ? '818.jpg' : '802.png'),
            beginTime: begin,
            endTime: end,
            releaseTime: begin,
            status: 1, // 1=进行中
          }
        }
        return {
          code: 200,
          msg: '成功',
          data: {
            list: [
              mk(1, '乾坤初开·材料合成活动', 0, 1),
              mk(2, '星辰碎片·分解回收活动', 2, 2),
              mk(3, '神器置换·以旧换新活动', 3, 3),
            ],
            total: 3,
          },
        }
      },
    })
  },

  // GET /api/combine/detail { combineId } —— 活动详情（材料/成品/持有数）
  combineDetail({ combineId } = {}) {
    return request({
      url: '/api/combine/detail',
      data: { combineId },
      mockHandler() {
        // collectionMap: 藏品 id → 藏品信息；material/result 为 JSON 字符串（原站 JSON.parse）
        const collectionMap = {
          802: { collectionId: 802, collectionName: '乾坤圈', resourceUrl: '/static/images/market/covers/802.png' },
          815: { collectionId: 815, collectionName: '山河扇', resourceUrl: '/static/images/market/covers/815.png' },
          818: { collectionId: 818, collectionName: '零下银河', resourceUrl: '/static/images/market/covers/818.jpg' },
          823: { collectionId: 823, collectionName: '定海神针', resourceUrl: '/static/images/market/covers/823.jpg' },
        }
        return {
          code: 200,
          msg: '成功',
          data: {
            id: combineId,
            type: 0,
            maxCombineCount: 3,
            hasQualification: true,
            beginTime: new Date(Date.now() - 864e5).toISOString(),
            endTime: new Date(Date.now() + 3 * 864e5).toISOString(),
            collectionMap,
            material: JSON.stringify([
              { collectionIds: ['823'], count: 1 },
              { collectionIds: ['818'], count: 2 },
            ]),
            result: JSON.stringify([{ collectionId: 802 }]),
            holdCount: { 823: 2, 818: 3, 815: 1 },
          },
        }
      },
    })
  },

  // POST /api/combine/combine { ids, combineId } —— 按所选藏品 id 合成
  combine({ ids, combineId } = {}) {
    return request({
      url: '/api/combine/combine',
      method: 'post',
      data: { ids, combineId },
      mockHandler(d) {
        const n = Math.max(1, (d.ids || []).length / 3 | 0) || 1
        return { code: 200, msg: '成功', data: results(n) }
      },
    })
  },

  // POST /api/combine/batchCombine { count, combineId } —— 批量合成 count 份
  batchCombine({ count = 1, combineId } = {}) {
    return request({
      url: '/api/combine/batchCombine',
      method: 'post',
      data: { count, combineId },
      mockHandler(d) {
        return { code: 200, msg: '成功', data: results(Number(d.count) || 1) }
      },
    })
  },
}

function results(n) {
  const out = []
  const names = ['乾坤圈', '定海神针', '零下银河']
  const pics = ['/static/images/market/covers/802.png', '/static/images/market/covers/823.jpg', '/static/images/market/covers/818.jpg']
  for (let i = 0; i < n; i++) {
    const k = i % 3
    out.push({ resultName: names[k], resultPic: pics[k], collectionName: names[k], resourceUrl: pics[k], collectionNo: '2026' + String(Math.floor(Math.random() * 9000) + 1000) })
  }
  return out
}

import { request } from './request'

// 首页接口 mock——返回结构与原站真实响应完全一致，图片已本地化

export const homeApi = {
  // GET /web/banner/listBanners
  listBanners() {
    return request({
      url: '/web/banner/listBanners',
      mockHandler() {
        return {
          code: 200, msg: '成功',
          data: [
            { title: null, type: null, pictureUrl: '/static/images/banner/banner1.png', url: null, sortNum: 0, content: null },
            { title: null, type: null, pictureUrl: '/static/images/banner/banner2.png', url: null, sortNum: 0, content: null },
          ],
        }
      },
    })
  },

  // GET /web/notice/list（首页公告栏取第一条）
  noticeList() {
    return request({
      url: '/web/notice/list',
      mockHandler() {
        return {
          code: 200, msg: '成功',
          data: {
            total: 45,
            list: [
              { id: 891, type: '6', title: '【Origin Yuan 元初】藏品《九尾狐》开启寄售！', content: null, imageUrl: '/static/images/banner/banner1.png', visibleTime: '2026-06-03 15:22:51' },
              { id: 890, type: '4', title: '【Origin Yuan 元初】藏品调整公告！', content: null, imageUrl: null, visibleTime: '2026-06-02 14:12:34' },
              { id: 889, type: '4', title: '【Origin Yuan 元初】藏品《定海神针》开启求购！', content: null, imageUrl: null, visibleTime: '2026-05-25 17:33:27' },
              { id: 888, type: '4', title: '【Origin Yuan 元初】元初区藏品后续玩法与生态方向说明', content: null, imageUrl: null, visibleTime: '2026-05-25 15:35:32' },
            ],
            pageNum: 1, pageSize: 10, hasNextPage: true,
          },
        }
      },
    })
  },

  // GET /web/collection/saleList?pageNo&pageSize&name&drawSale
  saleList({ pageNo = 1, pageSize = 14, name = '', drawSale = 0 } = {}) {
    return request({
      url: '/web/collection/saleList',
      data: { pageNo, pageSize, name, drawSale },
      mockHandler(d) {
        // 展映（drawSale=0）：全部发售藏品；陈列：原站空列表
        const all = [
          {
            id: 68, collectionName: '零下银河',
            resourceUrl: '/static/images/banner/collection-68.jpg',
            price: 9.90, publishCount: 1000000, circulationCount: 1000000,
            status: 3, drawSale: false, whiteSale: true,
            drawStartTime: null, drawEndTime: null,
            whiteStartTime: '2026-05-14 14:30:00', whiteEndTime: '2026-05-14 19:00:00',
            startTime: '2026-05-14 20:00:00', endTime: '2026-05-14 21:00:00',
          },
        ]
        const list = Number(d.drawSale) === 0 ? all : []
        return {
          code: 200, msg: '成功',
          data: { total: list.length, list, pageNum: d.pageNo, pageSize: d.pageSize, hasNextPage: false },
        }
      },
    })
  },

  // GET /web/collection/saleDetail?id —— 藏品发售详情
  saleDetail(id) {
    return request({
      url: '/web/collection/saleDetail',
      data: { id },
      mockHandler() {
        return {
          code: 200, msg: '成功',
          data: {
            id: 68, collectionId: '818', collectionName: '零下银河',
            resourceUrl: '/static/images/banner/collection-68.jpg',
            price: 9.90, publishCount: 1000000, circulationCount: 1000000,
            status: 3, drawSale: false, whiteSale: true, hasWhiteList: false,
            whiteListCount: 0, follow: false,
            contractAddress: '0x35177d00975cc96c1aa1f79f6b7d4f2b18c09e21',
            consignmentStatus: true,
            description: '<p>“在最寒冷的冰晶里，藏着一块最温暖的小金子。</p><p>它不耀眼，却一直静静发光。” </p>',
            authorUserName: 'Origin Yuan', authorDescription: null, authorAvatar: '',
            drawStartTime: null, drawEndTime: null,
            whiteStartTime: '2026-05-14 14:30:00', whiteEndTime: '2026-05-14 19:00:00',
            startTime: '2026-05-14 20:00:00', endTime: '2026-05-14 21:00:00',
            purchaseCodeList: null,
          },
        }
      },
    })
  },

  // GET /web/user/signDetail —— 签到活动详情（原站真实响应：status "1" 活动进行中）
  signDetail() {
    return request({
      url: '/web/user/signDetail',
      mockHandler() {
        return { code: 200, msg: '成功', data: { status: '1', signStart: '2026-04-05', signEnd: '2026-04-06' } }
      },
    })
  },
}

// 本地签到记录（演示态：初始为空 = 原站真实响应 data:[]；点击「立即签到」后追加当天日期）
const SIGN_RECORDS = []

Object.assign(homeApi, {
  // GET /web/user/signRecord —— 签到记录（已签到日期数组）
  signRecord() {
    return request({
      url: '/web/user/signRecord',
      mockHandler() {
        return { code: 200, msg: '成功', data: [...SIGN_RECORDS] }
      },
    })
  },

  // POST /web/user/sign —— 立即签到（成功后记录当天日期）
  sign() {
    return request({
      url: '/web/user/sign',
      method: 'POST',
      mockHandler() {
        const d = new Date()
        const fmt = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        if (SIGN_RECORDS.indexOf(fmt) === -1) SIGN_RECORDS.push(fmt)
        return { code: 200, msg: '成功', data: true }
      },
    })
  },

  // GET /api/lottery/record1 —— 抽奖记录（原站该账号为空列表）
  lotteryRecord({ lotteryId } = {}) {
    return request({
      url: '/api/lottery/record1',
      data: { lotteryId },
      mockHandler() {
        return { code: 200, msg: '成功', data: [] }
      },
    })
  },
})

// 扩展：虚拟地块（原站 /web/plot/*，pages-home-land）
Object.assign(homeApi, {
  // GET /web/plot/list  { pageNo, pageSize } —— 地块列表（每块 colNum×rowNum 个格子，横向 20 列）
  plotList({ pageNo = 1, pageSize = 1 } = {}) {
    return request({
      url: '/web/plot/list',
      data: { pageNo, pageSize },
      mockHandler() {
        // mock：1 块大地块，20 列 × 25 行（与原站截图密度一致）
        return {
          code: 200,
          msg: '成功',
          data: {
            list: [{ id: 1, colNum: 20, rowNum: 25 }],
            total: 1,
          },
        }
      },
    })
  },

  // GET /web/plot/detail  { id } —— 已占用地块（连续矩形区段 + 占用者头像）
  plotDetail({ id }) {
    return request({
      url: '/web/plot/detail',
      data: { id },
      mockHandler() {
        const av = '/static/images/mock-avatar.png'
        // mock 已占区段：startRow/endRow/startCol/endCol 均为 1 起始
        const occupiedList = [
          { startRow: 1, endRow: 2, startCol: 4, endCol: 6, avatar: av },
          { startRow: 2, endRow: 3, startCol: 10, endCol: 11, avatar: av },
          { startRow: 4, endRow: 4, startCol: 2, endCol: 4, avatar: av },
          { startRow: 5, endRow: 7, startCol: 14, endCol: 16, avatar: av },
          { startRow: 7, endRow: 8, startCol: 6, endCol: 8, avatar: av },
          { startRow: 10, endRow: 12, startCol: 3, endCol: 5, avatar: av },
          { startRow: 11, endRow: 12, startCol: 9, endCol: 12, avatar: av },
          { startRow: 14, endRow: 15, startCol: 16, endCol: 18, avatar: av },
          { startRow: 16, endRow: 18, startCol: 5, endCol: 7, avatar: av },
          { startRow: 19, endRow: 21, startCol: 11, endCol: 13, avatar: av },
          { startRow: 20, endRow: 22, startCol: 1, endCol: 2, avatar: av },
          { startRow: 22, endRow: 23, startCol: 15, endCol: 17, avatar: av },
        ]
        return { code: 200, msg: '成功', data: { id, occupiedList } }
      },
    })
  },

  // POST /web/plot/occupy  { plotId, startRow, endRow, startCol, endCol } —— 占用选中矩形
  plotOccupy({ plotId, startRow, endRow, startCol, endCol } = {}) {
    return request({
      url: '/web/plot/occupy',
      method: 'post',
      data: { plotId, startRow, endRow, startCol, endCol },
      mockHandler() {
        return { code: 200, msg: '成功', data: null }
      },
    })
  },
})

// 扩展：抽奖活动（原站 /api/lottery/*，pages-home-lottery）
Object.assign(homeApi, {
  // GET /api/lottery/currentLotteryDetail —— 当前抽奖活动（材料 + 奖品预览 + lotteryId）
  currentLotteryDetail() {
    return request({
      url: '/api/lottery/currentLotteryDetail',
      mockHandler() {
        return {
          code: 200,
          msg: '成功',
          data: {
            lotteryId: 1,
            name: '元初转盘抽奖',
            // 消耗材料（materialList）
            materialList: [
              { collectionId: 818, collectionName: '零下银河', collectionPic: '/static/images/market/covers/818.jpg' },
              { collectionId: 815, collectionName: '山河扇', collectionPic: '/static/images/market/covers/815.png' },
            ],
            // 奖品预览（result）
            result: [
              { collectionId: 802, collectionName: '乾坤圈', collectionPic: '/static/images/market/covers/802.png' },
              { collectionId: 823, collectionName: '定海神针', collectionPic: '/static/images/market/covers/823.jpg' },
              { collectionId: 794, collectionName: '紫金葫芦', collectionPic: '/static/images/market/covers/794.png' },
            ],
          },
        }
      },
    })
  },

  // POST /api/lottery/lottery  { lotteryId, count } —— 抽奖（返回中奖结果列表）
  lotteryDraw({ lotteryId, count = 1 } = {}) {
    return request({
      url: '/api/lottery/lottery',
      method: 'post',
      data: { lotteryId, count },
      mockHandler() {
        const pool = [
          { resultName: '乾坤圈', resultPic: '/static/images/market/covers/802.png' },
          { resultName: '定海神针', resultPic: '/static/images/market/covers/823.jpg' },
          { resultName: '紫金葫芦', resultPic: '/static/images/market/covers/794.png' },
        ]
        const n = Number(count) || 1
        const out = []
        for (let i = 0; i < n; i++) out.push(pool[Math.floor(Math.random() * pool.length)])
        return { code: 200, msg: '成功', data: out }
      },
    })
  },
})

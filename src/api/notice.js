import { request } from './request'
import { NOTICE_ITEMS, NOTICE_DETAILS, NOTICE_COLLECTION_MAP } from './noticeData'

// 公告模块接口 mock——返回结构与原站真实响应一致
// 原站接口：GET /web/notice/list?pageNo=1&pageSize=14&type=（type 空=全部，1活动 2权益 3合成 4运营 5空投 6寄售）

export const noticeApi = {
  // GET /web/notice/list —— 公告列表（collectionId：藏品市场页「相关公告」tab 按藏品过滤）
  list({ pageNo = 1, pageSize = 14, type = '', collectionId = '' } = {}) {
    return request({
      url: '/web/notice/list',
      data: { pageNo, pageSize, type, collectionId },
      mockHandler() {
        let source = NOTICE_ITEMS
        if (collectionId) {
          const ids = NOTICE_COLLECTION_MAP[Number(collectionId)] || []
          source = NOTICE_DETAILS.filter((i) => ids.includes(i.id))
        }
        const filtered = type
          ? source.filter((i) => String(i.type) === String(type))
          : source
        const start = (pageNo - 1) * pageSize
        const list = filtered.slice(start, start + pageSize)
        return {
          code: 200, msg: '成功',
          data: {
            total: collectionId ? filtered.length : (type ? filtered.length : 45), // 原站全部 45 条，mock 只含第一页 14 条
            list,
            pageNum: pageNo, pageSize, hasNextPage: start + pageSize < filtered.length,
          },
        }
      },
    })
  },

  // GET /web/notice/detail/{id} —— 公告详情（id 为路径参数，content 为富文本 HTML）
  detail(id) {
    return request({
      url: `/web/notice/detail/${id}`,
      mockHandler() {
        const d = NOTICE_DETAILS.find((i) => String(i.id) === String(id))
        if (!d) return { code: 500, msg: '抱歉，服务器处理出错！请稍后重试！', data: null }
        return { code: 200, msg: '成功', data: d }
      },
    })
  },
}

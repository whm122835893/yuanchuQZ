import { request } from './request'
import { MARKET_ITEMS, MARKET_CONSIGN_ITEMS, MARKET_WANTBUY_ITEMS, MARKET_COLLECTION_PERM } from './marketData'

// 市场（鉴赏）模块接口 mock——返回结构与原站真实响应一致
// 原站接口（api.yluc.cn 域，URL 不含 "web"）：
//   GET /api/market/list?pageNo=1&pageSize=14&collectionSeriousId=&name=&orderByType=0&follow=0
//   GET /web/collectionSerious/list —— 分类（元初98 / 再生102 / 期待97）
// 关注/取关：POST /web/collection/follow、/web/collection/unfollow

const localFollow = new Map() // id -> boolean（关注状态本地维护）

// 市场详情 mock——取自原站 /api/market/detail 真实响应（在架 260395 / 260524 两条）
const MARKET_DETAIL_ITEMS = [
  {
    id: 260395, collectionId: 823, collectionNo: 191158, collectionName: '定海神针',
    imageUrl: '/static/images/market/covers/823.jpg', price: 3.0, self: false,
    publishCount: 432700, circulationCount: 105500, status: 1,
    description: '<p>定海神针”的传说，本就藏着两层深意：它是大禹治水时定住四海的神器，也是孙悟空打破龙宫秩序、挣脱束缚的象征。</p><p>这幅画没有局限于金箍棒本身，而是用武士与神龙的对峙，重新诠释了“定”的含义——真正的“定海神针”，或许不是一件神器，而是凡人面对惊涛骇浪时，那份敢与天地抗衡的勇气。</p>',
    contractAddress: '0x1695b2ac4aa650c40c58b867e08036b8828c0bbf', follow: false,
    authorUserName: 'Origin Yuan', authorDescription: null,
    authorAvatar: 'https://origin-yuan.oss-cn-hangzhou.aliyuncs.com/common/20260510/8/61_557505e681911d6b62ef6af39788ae09.jpg',
  },
  {
    id: 260524, collectionId: 818, collectionNo: 4622, collectionName: '零下银河',
    imageUrl: '/static/images/market/covers/818.jpg', price: 1.0, self: false,
    publishCount: 1000000, circulationCount: 22938, status: 2,
    description: '<p>“在最寒冷的冰晶里，藏着一块最温暖的小金子。</p><p>它不耀眼，却一直静静发光。” </p>',
    contractAddress: '0x35177d00975cc96c1aa1f79f6b7d4f2b18c09e21', follow: false,
    authorUserName: 'Origin Yuan', authorDescription: null,
    authorAvatar: 'https://origin-yuan.oss-cn-hangzhou.aliyuncs.com/common/20260510/8/61_557505e681911d6b62ef6af39788ae09.jpg',
  },
]
// 兜底：挂单 id 不在上述两条时，按挂单条目 + 对应藏品 meta 生成（文案取定海神针真实描述）
const COLLECTION_META = {
  823: { imageUrl: '/static/images/market/covers/823.jpg', publishCount: 432700, circulationCount: 105500, contractAddress: '0x1695b2ac4aa650c40c58b867e08036b8828c0bbf', description: MARKET_DETAIL_ITEMS[0].description },
  818: { imageUrl: '/static/images/market/covers/818.jpg', publishCount: 1000000, circulationCount: 22938, contractAddress: '0x35177d00975cc96c1aa1f79f6b7d4f2b18c09e21', description: MARKET_DETAIL_ITEMS[1].description },
}

function pageOf(items, orderByType, pageNo, pageSize) {
  const list = items.slice()
  if (orderByType === 2 || orderByType === 4) list.reverse() // 2价格降 / 4编号降
  const start = (pageNo - 1) * pageSize
  const page = list.slice(start, start + pageSize)
  return {
    code: 200, msg: '成功',
    data: { total: list.length, list: page, pageNum: pageNo, pageSize, hasNextPage: start + pageSize < list.length },
  }
}

export const marketApi = {
  // GET /web/collectionSerious/list —— 市场分类
  seriousList() {
    return request({
      url: '/web/collectionSerious/list',
      mockHandler() {
        return {
          code: 200, msg: '成功',
          data: [
            { id: 97, level: 1, parentId: 0, name: '期待', sortNum: 1000, recommend: true },
            { id: 102, level: 0, parentId: null, name: '再生', sortNum: 8, recommend: false },
            { id: 94, level: 2, parentId: 78, name: '全部', sortNum: 5, recommend: true },
            { id: 98, level: null, parentId: null, name: '元初', sortNum: 3, recommend: false },
          ],
        }
      },
    })
  },

  // GET /api/market/list —— 市场列表（orderByType：0默认 1地板价升 2地板价降 3成交量降）
  marketList({ pageNo = 1, pageSize = 14, collectionSeriousId = null, name = '', orderByType = 0, follow = 0 } = {}) {
    return request({
      url: '/api/market/list',
      data: { pageNo, pageSize, collectionSeriousId, name, orderByType, follow },
      mockHandler() {
        let list = MARKET_ITEMS.slice()
        if (collectionSeriousId) list = list.filter((i) => i.collectionSeriousId === Number(collectionSeriousId))
        if (follow === 1) list = list.filter((i) => localFollow.get(i.id) || i.follow)
        if (name) list = list.filter((i) => (i.name || '').includes(name))
        if (orderByType === 1) list.sort((a, b) => (a.marketMinPrice || 0) - (b.marketMinPrice || 0))
        else if (orderByType === 2) list.sort((a, b) => (b.marketMinPrice || 0) - (a.marketMinPrice || 0))
        else if (orderByType === 3) list.sort((a, b) => (b.dealCount || 0) - (a.dealCount || 0))
        const start = (pageNo - 1) * pageSize
        const page = list.slice(start, start + pageSize)
        return {
          code: 200, msg: '成功',
          data: { total: list.length, list: page, pageNum: pageNo, pageSize, hasNextPage: start + pageSize < list.length },
        }
      },
    })
  },

  // GET /api/market/detail —— 市场详情（market/list 寄售行点击进入；boo=true 时原站改走 collectionDetail）
  detail({ id, boo } = {}) {
    return request({
      url: boo ? '/api/market/collectionDetail' : '/api/market/detail',
      data: { id },
      mockHandler() {
        const hit = MARKET_DETAIL_ITEMS.find((i) => String(i.id) === String(id))
        if (hit) return { code: 200, msg: '成功', data: { ...hit, follow: localFollow.get(hit.id) ?? hit.follow } }
        // 兜底：按寄售挂单条目生成（collectionName 反查藏品 meta）
        const it = MARKET_CONSIGN_ITEMS.find((i) => String(i.id) === String(id))
        if (!it) return { code: 500, msg: '该藏品已下架！', data: null }
        const meta = COLLECTION_META[823]
        return {
          code: 200, msg: '成功',
          data: {
            id: it.id, collectionId: 823, collectionNo: it.collectionNo, collectionName: it.collectionName,
            imageUrl: meta.imageUrl, price: it.price, self: it.self, publishCount: meta.publishCount,
            circulationCount: meta.circulationCount, status: it.status, description: meta.description,
            contractAddress: meta.contractAddress, follow: localFollow.get(it.id) ?? false,
            authorUserName: 'Origin Yuan', authorDescription: null,
            authorAvatar: 'https://origin-yuan.oss-cn-hangzhou.aliyuncs.com/common/20260510/8/61_557505e681911d6b62ef6af39788ae09.jpg',
          },
        }
      },
    })
  },

  // GET /api/market/detailByCollectionId —— 藏品市场页头（批量/求购/委托权限标记）
  collectionDetail(collectionId) {
    return request({
      url: '/api/market/detailByCollectionId',
      data: { collectionId },
      mockHandler() {
        return { code: 200, msg: '成功', data: MARKET_COLLECTION_PERM }
      },
    })
  },

  // GET /api/market/listByCollectionId —— 寄售挂单列表（orderByType：1价格升 2价格降 3编号升 4编号降）
  listByCollectionId({ pageNo = 1, pageSize = 14, collectionId, orderByType = 1 } = {}) {
    return request({
      url: '/api/market/listByCollectionId',
      data: { pageNo, pageSize, collectionId, orderByType },
      mockHandler() {
        return pageOf(MARKET_CONSIGN_ITEMS, orderByType, pageNo, pageSize)
      },
    })
  },

  // GET /api/market/wantToBuylist —— 求购挂单列表（orderByType：1单价升 2单价降）
  wantToBuylist({ pageNo = 1, pageSize = 14, collectionId, orderByType = 1 } = {}) {
    return request({
      url: '/api/market/wantToBuylist',
      data: { pageNo, pageSize, collectionId, orderByType },
      mockHandler() {
        return pageOf(MARKET_WANTBUY_ITEMS, orderByType, pageNo, pageSize)
      },
    })
  },

  // GET /api/orders/commissionedOrderDetail —— 委托挂单列表（原站复用该接口按 collectionId 过滤）
  commissionedList({ pageNo = 1, pageSize = 14, collectionId } = {}) {
    return request({
      url: '/api/orders/commissionedOrderDetail',
      data: { pageNo, pageSize, collectionId },
      mockHandler() {
        return { code: 200, msg: '成功', data: { total: 0, list: [], pageNum: pageNo, pageSize, hasNextPage: false } }
      },
    })
  },

  // POST /web/collection/follow —— 关注
  follow(id) {
    return request({
      url: '/web/collection/follow', method: 'post', data: { id },
      mockHandler() { localFollow.set(Number(id), true); return { code: 200, msg: '成功', data: true } },
    })
  },

  // POST /web/collection/unfollow —— 取消关注
  unfollow(id) {
    return request({
      url: '/web/collection/unfollow', method: 'post', data: { id },
      mockHandler() { localFollow.set(Number(id), false); return { code: 200, msg: '成功', data: true } },
    })
  },
}

// 订单列表 mock——原站 GET /web/orders/list 真实响应（当前账号 total=0，与原站一致显示暂无数据）
// 若需展示卡片效果，可往 ORDER_ITEMS 中添加结构一致的订单对象

// 订单详情 demo 数据——原站该账号无订单（total=0），此处用原站真实藏品「零下银河」(¥9.9) 构造一条
// 待付款订单用于展示详情页完整 UI（编号/倒计时为演示值，其余字段取自原站真实数据）
export const ORDER_ITEMS = [
  {
    "id": 1,
    "orderNo": "20260603152251000001",
    "orderType": 1,
    "status": 1,
    "collectionId": 818,
    "collectionName": "零下银河",
    "collectionNos": "088901",
    "imageUrl": "/static/images/market/covers/818.jpg",
    "totalPrice": 9.9,
    "number": 1,
    "subCount": 1,
    "payType": 1,
    "createTime": "2026-06-03 15:22:51",
    "paymentDueTime": "2026-12-31 23:59:59"
  }
]

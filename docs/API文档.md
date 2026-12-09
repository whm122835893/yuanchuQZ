# API 文档 v0.1（mock 契约，结构 = 原站真实响应）

> 约定：所有接口返回 `{ code: 200, msg: "success", data: ... }`；鉴权走请求头 `web-token`。
> 本项目阶段全部由 `src/api/*.js` 的 mockHandler 提供，后续可无缝切真实后端。

## 1. 用户模块 /web/user

| 接口 | 方法 | 参数 | 返回 data | 已 mock |
|---|---|---|---|---|
| /web/user/loginByPassword | POST | `{mobileNumber, password, invitationCode}` | `{token, userInfo}` | ✅ |
| /web/user/loginByCode | POST | `{mobileNumber, verificationCode, invitationCode}` | `{token, userInfo}`；验证码登录页（sms）满 6 位自动调用，成功 reLaunch 首页（原站字段名 verificationCode，实测） | ✅ |
| /web/user/getSMSCode | GET | `{token(极验), mobileNumber}` | null；登录页/注册页/验证码页发码（游客侧，带极验 token），mock 验证码固定 123456 | ✅ |
| /web/user/profiles | GET | - | `{userInfo}` | ✅ |
| /web/user/realnameInfo | GET | - | `{realName:"王**", idCard:"520221********9838", mobileNumber:"175****1293", createTime}` 脱敏实名信息（实测） | ✅ |
| /web/user/realname | POST | `{realName, idCard}` | null；实名认证页「确定认证」，成功后 getInfo 刷新 | ✅ |
| /web/user/register | POST | `{mobileNumber, verificationCode, password, invitationCode}` | null；注册页「立即注册」，校验顺序 手机号→格式→密码→验证码（原站实测），成功 toast 后 redirectTo 登录页（原站字段名 verificationCode，实测） | ✅ |
| /web/user/resetPassword | PUT | `{verificationCode, password, confirmPassword}` | null；登录密码页，验证码走 selfSendSMSCode，成功 reLaunch 登录页（实测方法为 PUT） | ✅ |
| /web/user/resetPayPassword | PUT | `{verificationCode, newPassword, confirmPassword}` | null；操作密码页（6位数字），成功 navigateBack（实测方法为 PUT） | ✅ |
| /web/user/updateNickname | POST | `{nickName}` | null；个人信息页「提交」，成功后 getInfo 刷新 | ✅ |
| /web/user/getFee | GET | - | 手续费率 | ⏳ |
| /web/user/getPayType | GET | - | 支付方式列表 | ✅ |
| /web/user/signDetail | GET | - | 签到状态 | ✅ |
| /web/user/signRecord | GET | - | 签到记录 | ✅ |
| /web/user/sign | POST | - | 立即签到 | ✅ |
| /api/lottery/record1 | GET | `lotteryId` | 抽奖记录（/pages/home/record?id=；实测空列表） | ✅ |
| /api/lottery/currentLotteryDetail | GET | - | 当前抽奖活动：`{lotteryId, materialList[], result[]}`（/pages/home/lottery 消耗/奖品预览） | ✅ |
| /api/lottery/lottery | POST | `{lotteryId, count}` | 抽奖，返回中奖列表 `[{resultName, resultPic}]`（原站 chunk home.BgZ1VOcq 实测） | ✅ |
| /api/combine/list | GET | `pageNo,pageSize` | 活动列表（活动中心轮播取前 3 + 历史记录；字段：id/name/type/activityBanner/beginTime/endTime/status） | ✅ |
| /api/combine/detail | GET | `combineId` | 活动详情：`{maxCombineCount, hasQualification, beginTime, endTime, collectionMap, material(JSON), result(JSON), holdCount}` | ✅ |
| /api/combine/combine | POST | `{ids[], combineId}` | 按所选藏品明细 id 合成，返回结果列表 | ✅ |
| /api/combine/batchCombine | POST | `{count, combineId}` | 批量合成 count 份，返回结果列表 | ✅ |
| /web/user/openMrt | GET | - | - | ⏳ |
| /web/user/logOff | POST | - | null；设置中心「注销账号」弹窗确定后调用，随后清登录态 reLaunch 登录页 | ✅ |
| /web/user/selfSendSMSCode | GET | `{token(极验), mobileNumber}` | null；改密码/操作密码页「发送验证码」，60s 倒计时 | ✅ |

userInfo 结构（来自真实登录响应）：
```json
{
  "id": null, "pictureUrl": "头像URL", "userName": "元初Origin Yuan用户",
  "invitationCode": "A38689CB", "inviterId": null, "mobileNumber": "175****1293",
  "description": null, "walletAddress": "0x...", "realNameStatus": true,
  "createTime": "2026-05-10 16:55:18", "payType": null,
  "batchCreateOrder": false, "panicRole": false
}
```

## 1.5 交易/钱包辅助接口 /web/user、/api/orders

| 接口 | 方法 | 参数 | 说明 |
|---|---|---|---|
| /web/user/getFee | GET | - | 综合服务费率，实测 data=0.06（6%）；寄售页「综合服务费(n%)」与预计收益由此计算 |
| /web/user/getPayType | GET | - | 已开通支付方式列表，实测 data=[]（未开通）；前端 store 默认易宝钱包(type1 #22AB38)/支付宝(type2 #06b4fd) 两项，按返回覆盖 open 状态 |
| /api/orders/walletManager | GET | `returnUrl` | 开通易宝钱包（原站返回第三方开户地址后 location.href；钱包管理页与收款账户「立即开通」入口） |

## 2. 藏品模块 /web/collection

| 接口 | 方法 | 参数 | 说明 |
|---|---|---|---|
| /web/collection/saleList | GET | `pageNo,pageSize,name,drawSale` | 发售列表（首页/发售记录；drawSale=0 常规 1 藏品抽签类） |
| /web/collection/saleDetail | GET | `id` | 发售详情（详情页/抽签页共用） |
| /web/collection/detail | GET | `id` | 藏品详情（寄售/市场） |
| /web/collection/myCollection | GET | `pageNo,pageSize,type,name,fold` | 我的藏品（type=1 藏品；还有盲盒/权益卡/会员权益） |
| /web/collection/consignment | POST | `price,password,payType,collectionItemId` | 寄售上架（寄售表单页；password=6 位安全密码，成功 toast 后返回；取消上架 POST /web/collection/unConsignment） |
| /web/collection/unConsignment | POST | `collectionItemId` | 取消寄售（藏品详情页 status 3「取消寄售」；成功 toast 操作成功后 reload） |
| /web/collection/follow | POST | `collectionId` | 关注藏品（详情页星标；已关注显示灰星） |
| /web/collection/unfollow | POST | `collectionId` | 取关藏品 |
| /web/collection/myCollectionDetail | GET | `status,collectionId,pageNo,pageSize` | 持有藏品明细（出售页选择弹窗，product 组件 z-paging；行含 collectionItemId/collectionNo/buyPrice/holdDays；status=1 持有） |

## 3. 市场模块 /api/market、/web/collectionSerious、/web/orders

| 接口 | 方法 | 参数 | 说明 |
|---|---|---|---|
| /api/market/list | GET | `pageNo,pageSize,collectionSeriousId,name,orderByType,follow` | **市场列表（api.yluc.cn 域，URL 不含 "web"）**。collectionSeriousId：元初98/再生102/期待97；follow=1 查我的关注；orderByType：0默认 1地板价升 2地板价降 3成交量降（1/2/3 为实测推断）。返回字段：id/name/collectionSeriousId/publishCount/circulationCount/resourceUrl/marketMinPrice/dealCount/follow/limitUp/detail。实测 total：元初=2、再生=2、期待=106 |
| /web/collection/follow | POST | `id` | 关注藏品（市场收藏星标） |
| /web/collection/unfollow | POST | `id` | 取消关注 |
| /web/collectionSerious/list | GET | - | 鉴赏（市场）首页系列列表 |
| /api/market/detailByCollectionId | GET | `collectionId` | 藏品市场页头权限：{quickBuy,batchBuy,wantToBuy,commissionedBuy}（823 定海神针实测 true,true,true,false） |
| /api/market/listByCollectionId | GET | `collectionId,orderByType,pageNo,pageSize` | 寄售挂单列表（流转记录页「市场价格→寄售」tab）。orderByType：1价格升 2价格降 3编号升 4编号降。823 实测 total=85，字段 id/collectionNo/collectionName/price/self/payType/status |
| /api/market/wantToBuylist | GET | `collectionId,orderByType,pageNo,pageSize` | 求购挂单列表（orderByType：1单价升 2单价降）。823 实测 total=508 |
| /api/orders/commissionedOrderDetail | GET | `collectionId,pageNo,pageSize` | 委托挂单列表（市场/list 页「委托」tab 复用此接口）。823 实测 total=0 |
| /api/orders/wantToBuyDetail | GET | `collectionId` | 求购/委托下单页藏品信息：name/resourceUrl/limitUp/marketMinPrice/wantToBuyMinPrice（823 实测 不得低于 2 元） |
| /api/orders/createWantToBuyOrder | POST | `count,price,payType,collectionId` | 发起求购（求购下单页「预付」）；返回 {orderNo} → navigateTo order/detail?type=0 |
| /api/orders/sellerForWantToBuyOrder | POST | `id,password,collectionItemId` | 出售给求购单（出售页；id=求购单 id，password=6 位安全密码，成功 toast「出售成功」2s 后返回） |
| /api/orders/createCommissionedOrder | POST | `count,price,collectionId,payType` | 委托下单（委托页「开始委托」，不弹安全密码）；返回 {orderNo} → order/detail?type=0 |
| /api/orders/createFirstOrder | POST | `id,payType,count` | 首发批量下单（批量购买页 draw=0；count≤9，返回 orderNo → order/detail?type=1） |
| /api/orders/createPurchaseOrder | POST | `id,payType,count` | 抽签购批量下单（批量购买页 draw=1，入口 /pages/home/draw?id 的「立即申购」→ batch?id&unit&draw=1） |
| /api/market/detail | GET | `id` | 市场详情（market/list 寄售行点击，id=挂单 id；boo=true 时改走 /api/market/collectionDetail）。返回 id/collectionId/collectionNo/collectionName/imageUrl/price/self/publishCount/circulationCount/status/description(富文本)/contractAddress/follow/author*（260395 定海神针、260524 零下银河实测；下架 id 返回 code 500「该藏品已下架！」）。页面按钮：status≥3 已下架 / 2 锁单中（panicRole→抢付中）/ 1 立即购买 → 底部弹支付方式 |
| /api/orders/quickCreateOrder | POST | `{marketId, payType}` | 市场详情「立即购买」；返回 {orderNo} → order/detail?type=1 |
| /api/orders/batchCreateOrder | POST | `{count, price, payType, collectionId}` | 市场批次页「立即购买」（count≤9、单价 1~99999，按钮显示 最高支付总金额=count×price）；返回 {orderNo} → order/detail?type=1 |
| /web/notice/list | GET | `pageNo,pageSize,type,collectionId` | 公告列表；带 collectionId 时为藏品市场页「相关公告」tab（823 → 3 条） |
| /web/orders/list | GET | `pageNo,pageSize,status,finish,type` | 订单列表。type：1首发 2市场 3批量 4求购 5委托 6申购 8合成（空=全部）；status：1待支付 2已完成 3已取消 4已退款；finish 仅求购/委托 tab 用（已完成=false 已取消=true）；当前账号 total=0 |
| /web/orders/detail | GET | `orderNo`（页面 query 用 id） | 订单详情；响应含 systemTime 供倒计时。取消 POST /web/orders/cancel；支付 GET /api/orders/payForOrder（payType=2 钱包否则跳易宝 webview） |
| /web/orders/soldOutRecord | GET | `pageNo,pageSize,name,fold` | 售出记录 |

> 域名分流规则（请求封装实录）：url 包含 "web" → `https://web.yluc.cn`；否则 → `https://api.yluc.cn`。鉴权头统一 `web-token`。

## 4. 内容模块 /web/notice、/web/content、/web/banner、/web/plot

| 接口 | 方法 | 参数 | 说明 |
|---|---|---|---|
| /web/notice/list | GET | `pageNo,pageSize,type` | 公告列表（tabbar「活动」tab 即此页，type：1活动 2权益 3合成 4运营 5空投 6寄售，空=全部；返回 id/type/title/content/imageUrl/visibleTime，total=45） |
| /web/notice/detail/{id} | GET | path | 公告详情（返回 content 富文本 HTML；14 条详情已抓取为 mock） |
| /web/banner/listBanners | GET | - | 首页 banner |
| /web/content/{type} | GET | path | 协议富文本 `{id, name, content}`；实测全量 type：1 用户协议（11919字真实富文本）、2 隐私协议（13269字）、3 购买协议（149字，订单详情入口）、4 关于我们（OSS 图）、5 空、6 加入社群（群海报图，首页金刚区入口）、7 活动规则（11字）、8 下载地址（下载图）、9 公众号（OSS 图）、10 空。协议页 `watch(type)` 加载，同页切换 type 会重载 | ✅ |
| /web/user/walletManager | GET | `returnUrl` | 开通易宝钱包跳转地址 → `/pages/webview/orther?toUrl=&title=易宝钱包`（原站 39 页配置中的 webview 载体页） | ✅ |
| /web/plot/list | GET | `pageNo,pageSize` | 虚拟地块列表 `{list:[{id, colNum, rowNum}], total}`；每块展开 colNum×rowNum 个格子，横向固定 20 列（cell.rowNum=ceil((i+1)/20)、cell.colNum=(i+1)%20\|\|20，原站展开公式实测） | ✅ |
| /web/plot/detail | GET | `id` | `{occupiedList:[{startRow, endRow, startCol, endCol, avatar}]}` 已占区段（1 起始闭区间）+ 占用者头像；格子命中区段即显示头像气泡 | ✅ |
| /web/plot/occupy | POST | `{plotId, startRow, endRow, startCol, endCol}` | null；虚拟地块页「选择地块」，已选格子必须构成矩形（数量=包围盒面积）且相邻可选（上下/左右），成功 toast 占用成功并刷新已占 | ✅ |

## 5. 其他

| 接口 | 说明 |
|---|---|
| `/ws` | WebSocket 长连接（消息推送，待抓包分析） |
| `/client`、`/canvas`、`/functions/invokeFunction` | uniCloud 云函数通道（复刻时以 mock 等价接口替代） |

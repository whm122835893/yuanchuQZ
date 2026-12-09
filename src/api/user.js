import { request, setToken, setUser, getUser, getToken, clearAuth } from './request'

// 协议富文本预取（原站 /web/content/1 用户协议 11919 字、/2 隐私协议 13269 字 真实响应）
let privacyContent = ''
let serviceContent = ''
fetch('/static/mock/content_2.html').then((r) => r.text()).then((t) => { privacyContent = t }).catch(() => {})
fetch('/static/mock/content_1.html').then((r) => r.text()).then((t) => { serviceContent = t }).catch(() => {})

// 用户信息：与原站 /web/user/profiles 返回结构一致（mock）
const DEFAULT_USER = {
  id: 101,
  pictureUrl: '/static/images/mock-avatar.png',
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
}

// 注册页 mock 注册账号表（手机号 → 密码），登录时校验
const REGISTERED_KEY = 'yuanchu_registered_users'
function getRegistered() {
  try { return JSON.parse(localStorage.getItem(REGISTERED_KEY) || '{}') } catch { return {} }
}
function saveRegistered(users) {
  localStorage.setItem(REGISTERED_KEY, JSON.stringify(users))
}

export const userApi = {
  // POST /web/user/loginByPassword  { mobileNumber, password, invitationCode }
  loginByPassword({ mobileNumber, password, invitationCode = '' }) {
    return request({
      url: '/web/user/loginByPassword',
      method: 'post',
      data: { mobileNumber, password, invitationCode },
      mockHandler(d) {
        if (d.mobileNumber === '17587881293' && d.password === 'whm981004') {
          return {
            code: 200,
            msg: 'success',
            data: { token: 'mock-token-' + Date.now(), userInfo: { ...DEFAULT_USER } },
          }
        }
        // 注册页 mock 注册的新账号也可登录
        const reg = getRegistered()
        if (reg[d.mobileNumber] && reg[d.mobileNumber] === d.password) {
          return {
            code: 200,
            msg: 'success',
            data: {
              token: 'mock-token-' + Date.now(),
              userInfo: { ...DEFAULT_USER, userName: '元初用户' + d.mobileNumber.slice(-4), mobileNumber: d.mobileNumber },
            },
          }
        }
        return { code: 500, msg: '帐号或密码不正确', data: null }
      },
    })
  },

  // POST /web/user/register  { mobileNumber, verificationCode, password, invitationCode }
  register({ mobileNumber, verificationCode, password, invitationCode = '' }) {
    return request({
      url: '/web/user/register',
      method: 'post',
      data: { mobileNumber, verificationCode, password, invitationCode },
      mockHandler(d) {
        if (String(d.verificationCode) !== '123456') return { code: 500, msg: '验证码错误', data: null }
        if (d.mobileNumber === '17587881293') return { code: 500, msg: '该手机号已注册', data: null }
        const reg = getRegistered()
        if (reg[d.mobileNumber]) return { code: 500, msg: '该手机号已注册', data: null }
        reg[d.mobileNumber] = d.password
        saveRegistered(reg)
        return { code: 200, msg: '成功', data: null }
      },
    })
  },

  // POST /web/user/loginByCode  { mobileNumber, verificationCode, invitationCode }
  loginByCode({ mobileNumber, verificationCode, invitationCode = '' }) {
    return request({
      url: '/web/user/loginByCode',
      method: 'post',
      data: { mobileNumber, verificationCode, invitationCode },
      mockHandler(d) {
        if (String(d.verificationCode) !== '123456') return { code: 500, msg: '验证码错误', data: null }
        return {
          code: 200,
          msg: 'success',
          data: {
            token: 'mock-token-' + Date.now(),
            userInfo: { ...DEFAULT_USER, mobileNumber: d.mobileNumber },
          },
        }
      },
    })
  },

  // GET /web/user/profiles
  profiles() {
    return request({
      url: '/web/user/profiles',
      mockHandler() {
        return { code: 200, msg: 'success', data: { userInfo: getUser() || DEFAULT_USER } }
      },
    })
  },

  // GET /web/user/getSMSCode  （mock：验证码固定 123456）
  getSMSCode(mobileNumber) {
    return request({
      url: '/web/user/getSMSCode',
      data: { mobileNumber },
      mockHandler() {
        return { code: 200, msg: '发送成功(mock验证码:123456)', data: null }
      },
    })
  },

  // POST /web/user/updateNickname  { nickName }
  updateNickname({ nickName }) {
    return request({
      url: '/web/user/updateNickname',
      method: 'post',
      data: { nickName },
      mockHandler(d) {
        const u = getUser() || DEFAULT_USER
        u.userName = d.nickName
        setUser(u)
        return { code: 200, msg: '成功', data: null }
      },
    })
  },

  // GET /web/user/realnameInfo —— 实名信息（原站真实响应：已认证脱敏值）
  realnameInfo() {
    return request({
      url: '/web/user/realnameInfo',
      mockHandler() {
        return {
          code: 200,
          msg: '成功',
          data: {
            realName: '王**',
            idCard: '520221********9838',
            mobileNumber: '175****1293',
            createTime: '2026-05-10 16:55:18',
          },
        }
      },
    })
  },

  // POST /web/user/realname  { realName, idCard }
  realname({ realName, idCard }) {
    return request({
      url: '/web/user/realname',
      method: 'post',
      data: { realName, idCard },
      mockHandler() {
        return { code: 200, msg: '成功', data: null }
      },
    })
  },

  // GET /web/user/selfSendSMSCode  { token(极验), mobileNumber } —— 发送到本机
  selfSendSMSCode({ mobileNumber }) {
    return request({
      url: '/web/user/selfSendSMSCode',
      data: { mobileNumber },
      mockHandler() {
        return { code: 200, msg: '发送成功(mock验证码:123456)', data: null }
      },
    })
  },

  // PUT /web/user/resetPassword  { verificationCode, password, confirmPassword } —— 改登录密码
  resetPassword({ verificationCode, password }) {
    return request({
      url: '/web/user/resetPassword',
      method: 'put',
      data: { verificationCode, password },
      mockHandler(d) {
        if (String(d.verificationCode) !== '123456') return { code: 500, msg: '验证码错误', data: null }
        return { code: 200, msg: '成功', data: null }
      },
    })
  },

  // PUT /web/user/resetPayPassword  { verificationCode, newPassword, confirmPassword } —— 改操作密码
  resetPayPassword({ verificationCode, newPassword }) {
    return request({
      url: '/web/user/resetPayPassword',
      method: 'put',
      data: { verificationCode, newPassword },
      mockHandler(d) {
        if (String(d.verificationCode) !== '123456') return { code: 500, msg: '验证码错误', data: null }
        if (!/^\d{6}$/.test(String(d.newPassword))) return { code: 500, msg: '操作密码需为6位数字', data: null }
        return { code: 200, msg: '成功', data: null }
      },
    })
  },

  // POST /web/user/logOff —— 注销账号
  logOff() {
    return request({
      url: '/web/user/logOff',
      method: 'post',
      mockHandler() {
        return { code: 200, msg: '成功', data: null }
      },
    })
  },

  // GET /web/content/{type} —— 协议/文章内容（原站真实响应）
  // type: 2 隐私协议 / 4 关于我们 / 9 公众号
  content(type) {
    return request({
      url: '/web/content/' + type,
      mockHandler() {
        const t = String(type)
        // content/5、10 原站返回空对象（无入口）
        if (t === '5' || t === '10') {
          return { code: 200, msg: '成功', data: { id: Number(t), name: '', content: '' } }
        }
        // content/1 用户协议（11919 字真实富文本）
        if (t === '1') {
          return { code: 200, msg: '成功', data: { id: 1, name: '用户协议', content: serviceContent } }
        }
        // content/3 购买协议（原站真实 149 字）
        if (t === '3') {
          return {
            code: 200,
            msg: '成功',
            data: { id: 3, name: '购买协议', content: '数字藏品为虚拟数字商品，而非实物，仅限实名认证为年满18周岁，并小于60周岁的中国大陆用户购买。数字藏品的版权由发行方或原创者拥有，除另行取得版权拥有者书面同意外，用户不得将数字藏品用于任何商业用途。本商品一经售出，不支持退换。请勿对数字藏品进行炒作、场外交易、欺诈，或以任何其他非法方式进行使用。' },
          }
        }
        // content/6 加入社群、content/8 下载地址（原站 OSS 图已本地化）
        if (t === '6') {
          return { code: 200, msg: '成功', data: { id: 6, name: '加入社群', content: '<p><img src="/static/images/setting/group_content.png" style="width: 100%;" /></p>' } }
        }
        if (t === '8') {
          return { code: 200, msg: '成功', data: { id: 8, name: '下载地址', content: '<p><img src="/static/images/setting/download_content.png" style="width: 100%;" /></p>' } }
        }
        // content/7 活动规则（原站真实内容极短）
        if (t === '7') {
          return { code: 200, msg: '成功', data: { id: 7, name: '活动规则', content: '<p>活动规则</p>' } }
        }
        // content/4 关于我们、content/9 公众号 原站正文均为一张 OSS 图（已本地化）
        if (t === '4') {
          return {
            code: 200,
            msg: '成功',
            data: { id: 4, name: '关于我们', content: '<p><img src="/static/images/setting/about_content.png" style="width: 100%;" /></p>' },
          }
        }
        if (String(type) === '9') {
          return {
            code: 200,
            msg: '成功',
            data: { id: 9, name: '公众号', content: '<p><img src="/static/images/setting/wechat_content.png" style="width: 100%;" /></p>' },
          }
        }
        // content/2 隐私协议：原站真实富文本（/static/mock/content_2.html，模块加载时预取）
        return {
          code: 200,
          msg: '成功',
          data: { id: 2, name: '隐私协议', content: privacyContent },
        }
      },
    })
  },
}

export { setToken, setUser, getUser, getToken, clearAuth }

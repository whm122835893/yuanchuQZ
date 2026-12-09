// mock 请求层：所有数据本地模拟，返回结构与原站一致（{ code, msg, data }）
// 后续切换真实后端时，仅需把 mockEnable 置 false 并配置 baseURL
const mockEnable = true
const BASE_URL = '/api'

function delay(ms = 200) {
  return new Promise((r) => setTimeout(r, ms))
}

const TOKEN_KEY = 'yuanchu_token'
const USER_KEY = 'yuanchu_user'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}
export function setToken(t) {
  localStorage.setItem(TOKEN_KEY, t)
}
export function getUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null') } catch { return null }
}
export function setUser(u) {
  localStorage.setItem(USER_KEY, JSON.stringify(u))
}
export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export async function request({ url, method = 'get', data = {}, mockHandler }) {
  if (mockEnable && mockHandler) {
    await delay()
    const res = mockHandler(data)
    if (res.code !== 200) throw res
    return res.data
  }
  const opt = {
    method,
    headers: { 'Content-Type': 'application/json', 'web-token': getToken() },
  }
  if (method === 'post') opt.body = JSON.stringify(data)
  const resp = await fetch(BASE_URL + url, opt)
  const json = await resp.json()
  if (json.code !== 200) throw json
  return json.data
}

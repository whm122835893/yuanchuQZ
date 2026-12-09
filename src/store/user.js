import { defineStore } from 'pinia'
import { getToken, setToken, getUser, setUser, userApi } from '@/api/user'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken(),
    userInfo: getUser() || null,
  }),
  actions: {
    async loginByPassword(form) {
      const data = await userApi.loginByPassword(form)
      this.token = data.token
      this.userInfo = data.userInfo
      setToken(data.token)
      setUser(data.userInfo)
    },

    // 验证码登录（POST /web/user/loginByCode，sms 页满 6 位自动调用）
    async loginByCode(form) {
      const data = await userApi.loginByCode(form)
      this.token = data.token
      this.userInfo = data.userInfo
      setToken(data.token)
      setUser(data.userInfo)
    },
  },
})

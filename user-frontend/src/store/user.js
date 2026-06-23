import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi, profileApi } from '@/api'
import router from '@/router'

export const useUserStore = defineStore('user', () => {
  // 状态
  const token = ref(localStorage.getItem('user_token') || '')
  const userInfo = ref(null)

  // 计算属性
  const isLoggedIn = computed(() => !!token.value)
  const username = computed(() => userInfo.value?.username || '')
  const avatar = computed(() => userInfo.value?.avatar || '')
  const points = computed(() => userInfo.value?.points || 0)
  const vipLevel = computed(() => userInfo.value?.vipLevel || 0)

  // 用户登录
  async function login(loginData) {
    try {
      const res = await authApi.login(loginData)
      const data = res.data || res
      token.value = data.token
      localStorage.setItem('user_token', data.token)
      // 登录后获取用户信息
      await getInfo()
      return data
    } catch (error) {
      throw error
    }
  }

  // 用户注册
  async function register(registerData) {
    try {
      const res = await authApi.register(registerData)
      return res.data || res
    } catch (error) {
      throw error
    }
  }

  // 获取用户信息
  async function getInfo() {
    try {
      const res = await profileApi.getInfo()
      userInfo.value = res.data || res
      return userInfo.value
    } catch (error) {
      throw error
    }
  }

  // 退出登录
  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('user_token')
    router.push('/login')
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    username,
    avatar,
    points,
    vipLevel,
    login,
    register,
    logout,
    getInfo
  }
})

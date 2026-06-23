import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { auth, menus as menusApi } from '@/api'
import router from '@/router'

/**
 * 用户状态管理
 * 管理管理员登录状态、权限信息
 */
export const useUserStore = defineStore('user', () => {
  // 状态
  const token = ref(localStorage.getItem('admin_token') || '')
  const userInfo = ref(null)
  const permissions = ref([])
  const menuList = ref([])

  // 计算属性
  const isLoggedIn = computed(() => !!token.value)
  const roleName = computed(() => userInfo.value?.roleName || '')

  /**
   * 管理员登录
   */
  async function login(loginForm) {
    try {
      const res = await auth.login(loginForm)
      const { token: newToken, user, role, perms } = res.data
      // 保存Token
      token.value = newToken
      localStorage.setItem('admin_token', newToken)
      // 保存用户信息
      userInfo.value = {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        avatar: user.avatar,
        roleName: role?.name || '',
        roleId: role?.id || null
      }
      // 保存权限列表
      permissions.value = perms || []
      return res
    } catch (error) {
      throw error
    }
  }

  /**
   * 退出登录
   */
  function logout() {
    token.value = ''
    userInfo.value = null
    permissions.value = []
    menuList.value = []
    localStorage.removeItem('admin_token')
    router.push('/login')
  }

  /**
   * 获取菜单树
   */
  async function getMenus() {
    try {
      const res = await menusApi.getTree()
      menuList.value = res.data || []
      return menuList.value
    } catch (error) {
      throw error
    }
  }

  /**
   * 检查是否有某个权限
   */
  function hasPermission(perm) {
    if (!perm) return true
    return permissions.value.includes(perm)
  }

  return {
    token,
    userInfo,
    permissions,
    menuList,
    isLoggedIn,
    roleName,
    login,
    logout,
    getMenus,
    hasPermission
  }
})

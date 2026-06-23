import { createRouter, createWebHistory } from 'vue-router'

// 路由配置
const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    name: 'Layout',
    component: () => import('@/views/Layout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/Index.vue'),
        meta: { title: '仪表盘', icon: 'Odometer' }
      },
      {
        path: 'system/role',
        name: 'SystemRole',
        component: () => import('@/views/system/Role.vue'),
        meta: { title: '角色管理', icon: 'UserFilled', parent: '系统管理' }
      },
      {
        path: 'system/menu',
        name: 'SystemMenu',
        component: () => import('@/views/system/Menu.vue'),
        meta: { title: '菜单管理', icon: 'Menu', parent: '系统管理' }
      },
      {
        path: 'system/user',
        name: 'SystemUser',
        component: () => import('@/views/system/User.vue'),
        meta: { title: '管理员列表', icon: 'Avatar', parent: '系统管理' }
      },
      {
        path: 'system/config',
        name: 'SystemConfig',
        component: () => import('@/views/system/Config.vue'),
        meta: { title: '系统配置', icon: 'Setting', parent: '系统管理' }
      },
      {
        path: 'user/list',
        name: 'UserList',
        component: () => import('@/views/user-mgmt/Index.vue'),
        meta: { title: '用户管理', icon: 'User' }
      },
      {
        path: 'ai-style/list',
        name: 'AiStyleList',
        component: () => import('@/views/ai-style/List.vue'),
        meta: { title: 'AI风格管理', icon: 'Brush' }
      },
      {
        path: 'works/list',
        name: 'WorksList',
        component: () => import('@/views/works/List.vue'),
        meta: { title: '作品审核', icon: 'Picture' }
      },
      {
        path: 'orders/list',
        name: 'OrdersList',
        component: () => import('@/views/orders/List.vue'),
        meta: { title: '订单管理', icon: 'List' }
      },
      {
        path: 'materials/list',
        name: 'MaterialsList',
        component: () => import('@/views/materials/List.vue'),
        meta: { title: '素材管理', icon: 'Files' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫：未登录跳转登录页
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('admin_token')
  // 设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - AI图文平台管理` : 'AI图文平台管理'

  if (to.path === '/login') {
    // 已登录访问登录页，跳转首页
    if (token) {
      next('/')
    } else {
      next()
    }
  } else {
    // 未登录跳转登录页
    if (!token) {
      next('/login')
    } else {
      next()
    }
  }
})

export default router

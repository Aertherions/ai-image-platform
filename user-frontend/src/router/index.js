import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store/user'

const routes = [
  {
    path: '/',
    component: () => import('@/views/Layout.vue'),
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('@/views/home/Index.vue'),
        meta: { title: '首页' }
      },
      {
        path: 'styles',
        name: 'Styles',
        component: () => import('@/views/style-select/Index.vue'),
        meta: { title: '风格选择', requireAuth: true }
      },
      {
        path: 'styles/:id',
        name: 'StyleDetail',
        component: () => import('@/views/style-select/Detail.vue'),
        meta: { title: '风格详情', requireAuth: true }
      },
      {
        path: 'task/:id',
        name: 'TaskDetail',
        component: () => import('@/views/task/Detail.vue'),
        meta: { title: '任务进度', requireAuth: true }
      },
      {
        path: 'works',
        name: 'MyWorks',
        component: () => import('@/views/works/Index.vue'),
        meta: { title: '我的作品', requireAuth: true }
      },
      {
        path: 'gallery',
        name: 'Gallery',
        component: () => import('@/views/works/Gallery.vue'),
        meta: { title: '作品广场' }
      },
      {
        path: 'gallery/:id',
        name: 'GalleryDetail',
        component: () => import('@/views/works/Gallery.vue'),
        meta: { title: '作品详情' }
      },
      {
        path: 'vip',
        name: 'Vip',
        component: () => import('@/views/vip/Index.vue'),
        meta: { title: '会员中心', requireAuth: true }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/profile/Index.vue'),
        meta: { title: '个人中心', requireAuth: true }
      }
    ]
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { title: '注册' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - AI智能创作平台` : 'AI智能创作平台'

  // 检查是否需要登录
  if (to.meta.requireAuth) {
    const userStore = useUserStore()
    if (!userStore.token) {
      next({ path: '/login', query: { redirect: to.fullPath } })
      return
    }
  }
  next()
})

export default router

import request from './request'

/* ========== 认证相关 ========== */
export const authApi = {
  // 用户登录
  login(data) {
    return request.post('/auth/login', data)
  },
  // 用户注册
  register(data) {
    return request.post('/auth/register', data)
  },
  // 刷新token
  refreshToken() {
    return request.post('/auth/refresh')
  }
}

/* ========== 个人资料相关 ========== */
export const profileApi = {
  // 获取用户信息
  getInfo() {
    return request.get('/profile')
  },
  // 更新用户信息
  updateInfo(data) {
    return request.put('/profile', data)
  },
  // 修改密码
  changePassword(data) {
    return request.put('/profile/password', data)
  }
}

/* ========== 风格相关 ========== */
export const stylesApi = {
  // 获取风格列表
  getList(params) {
    return request.get('/styles', { params })
  },
  // 获取风格详情
  getDetail(id) {
    return request.get(`/styles/${id}`)
  }
}

/* ========== 任务相关 ========== */
export const tasksApi = {
  // 创建生成任务
  create(data) {
    return request.post('/tasks', data)
  },
  // 获取任务列表
  getList(params) {
    return request.get('/tasks', { params })
  },
  // 获取任务详情
  getDetail(id) {
    return request.get(`/tasks/${id}`)
  },
  // 取消任务
  cancel(id) {
    return request.put(`/tasks/${id}/cancel`)
  },
  // 重试任务
  retry(id) {
    return request.post(`/tasks/${id}/retry`)
  }
}

/* ========== 作品相关 ========== */
export const worksApi = {
  // 获取我的作品列表
  getMyList(params) {
    return request.get('/works/my', { params })
  },
  // 获取公开作品广场
  getPublicList(params) {
    return request.get('/works/public', { params })
  },
  // 获取作品详情
  getDetail(id) {
    return request.get(`/works/${id}`)
  },
  // 点赞作品
  like(id) {
    return request.post(`/works/${id}/like`)
  },
  // 收藏作品
  collect(id) {
    return request.post(`/works/${id}/collect`)
  },
  // 更新作品信息
  update(id, data) {
    return request.put(`/works/${id}`, data)
  },
  // 删除作品
  remove(id) {
    return request.delete(`/works/${id}`)
  }
}

/* ========== 订单/会员相关 ========== */
export const ordersApi = {
  // 获取可用套餐列表
  getPackages() {
    return request.get('/orders/packages')
  },
  // 创建订单
  create(data) {
    return request.post('/orders', data)
  },
  // 支付订单
  pay(id, data) {
    return request.post(`/orders/${id}/pay`, data)
  },
  // 获取订单列表
  getList(params) {
    return request.get('/orders', { params })
  },
  // 获取订单详情
  getDetail(id) {
    return request.get(`/orders/${id}`)
  }
}

/* ========== 素材相关 ========== */
export const materialsApi = {
  // 获取素材列表
  getList(params) {
    return request.get('/materials', { params })
  },
  // 获取素材详情
  getDetail(id) {
    return request.get(`/materials/${id}`)
  }
}

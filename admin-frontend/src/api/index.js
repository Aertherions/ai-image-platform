import request from './request'

/* ==================== 认证相关 ==================== */
export const auth = {
  // 管理员登录
  login(data) {
    return request.post('/auth/login', data)
  },
  // 刷新Token
  refreshToken() {
    return request.post('/auth/refresh')
  }
}

/* ==================== 用户管理 ==================== */
export const users = {
  // 获取用户列表
  getList(params) {
    return request.get('/users', { params })
  },
  // 获取用户详情
  getDetail(id) {
    return request.get(`/users/${id}`)
  },
  // 更新用户状态（启用/禁用）
  updateStatus(id, status) {
    return request.put(`/users/${id}/status`, { status })
  },
  // 调整用户点数
  updatePoints(id, data) {
    return request.put(`/users/${id}/points`, data)
  },
  // 更新VIP等级
  updateVip(id, data) {
    return request.put(`/users/${id}/vip`, data)
  },
  // 删除用户
  remove(id) {
    return request.delete(`/users/${id}`)
  }
}

/* ==================== 角色管理 ==================== */
export const roles = {
  // 获取角色列表
  getList(params) {
    return request.get('/roles', { params })
  },
  // 创建角色
  create(data) {
    return request.post('/roles', data)
  },
  // 更新角色
  update(id, data) {
    return request.put(`/roles/${id}`, data)
  },
  // 删除角色
  remove(id) {
    return request.delete(`/roles/${id}`)
  },
  // 分配菜单权限
  assignMenus(id, menuIds) {
    return request.put(`/roles/${id}/menus`, { menuIds })
  },
  // 获取角色已有菜单
  getMenus(id) {
    return request.get(`/roles/${id}/menus`)
  }
}

/* ==================== 菜单管理 ==================== */
export const menus = {
  // 获取菜单树
  getTree() {
    return request.get('/menus/tree')
  },
  // 创建菜单
  create(data) {
    return request.post('/menus', data)
  },
  // 更新菜单
  update(id, data) {
    return request.put(`/menus/${id}`, data)
  },
  // 删除菜单
  remove(id) {
    return request.delete(`/menus/${id}`)
  }
}

/* ==================== AI风格管理 ==================== */
export const aiStyles = {
  // 获取风格列表
  getList(params) {
    return request.get('/ai-styles', { params })
  },
  // 获取风格详情
  getDetail(id) {
    return request.get(`/ai-styles/${id}`)
  },
  // 创建风格
  create(data) {
    return request.post('/ai-styles', data)
  },
  // 更新风格
  update(id, data) {
    return request.put(`/ai-styles/${id}`, data)
  },
  // 删除风格
  remove(id) {
    return request.delete(`/ai-styles/${id}`)
  },
  // 切换风格启用状态
  toggle(id, enabled) {
    return request.put(`/ai-styles/${id}/toggle`, { enabled })
  },
  // 批量切换状态
  batchToggle(ids, enabled) {
    return request.put('/ai-styles/batch-toggle', { ids, enabled })
  },
  // 更新排序
  updateSort(id, sort) {
    return request.put(`/ai-styles/${id}/sort`, { sort })
  }
}

/* ==================== 作品管理 ==================== */
export const works = {
  // 获取作品列表
  getList(params) {
    return request.get('/works', { params })
  },
  // 切换公开展示
  togglePublic(id, isPublic) {
    return request.put(`/works/${id}/public`, { isPublic })
  },
  // 切换付费状态
  togglePaid(id, isPaid) {
    return request.put(`/works/${id}/paid`, { isPaid })
  },
  // 删除作品
  remove(id) {
    return request.delete(`/works/${id}`)
  },
  // 获取作品统计
  getStats() {
    return request.get('/works/stats')
  }
}

/* ==================== 订单管理 ==================== */
export const orders = {
  // 获取订单列表
  getList(params) {
    return request.get('/orders', { params })
  },
  // 获取订单详情
  getDetail(id) {
    return request.get(`/orders/${id}`)
  },
  // 退款
  refund(id, data) {
    return request.post(`/orders/${id}/refund`, data)
  },
  // 获取订单统计
  getStats() {
    return request.get('/orders/stats')
  }
}

/* ==================== 素材管理 ==================== */
export const materials = {
  // 获取素材列表
  getList(params) {
    return request.get('/materials', { params })
  },
  // 创建素材
  create(data) {
    return request.post('/materials', data)
  },
  // 更新素材
  update(id, data) {
    return request.put(`/materials/${id}`, data)
  },
  // 删除素材
  remove(id) {
    return request.delete(`/materials/${id}`)
  },
  // 切换素材状态
  toggle(id, enabled) {
    return request.put(`/materials/${id}/toggle`, { enabled })
  }
}

/* ==================== 系统配置 ==================== */
export const system = {
  // 获取所有配置
  getAll() {
    return request.get('/system/config')
  },
  // 更新配置
  update(data) {
    return request.put('/system/config', data)
  },
  // 按key获取配置
  getByKey(key) {
    return request.get(`/system/config/${key}`)
  }
}

/* ==================== 数据统计 ==================== */
export const stats = {
  // 获取概览数据
  getOverview() {
    return request.get('/stats/overview')
  },
  // 获取趋势数据
  getTrend(params) {
    return request.get('/stats/trend', { params })
  },
  // 获取风格排行
  getStyleRank(params) {
    return request.get('/stats/style-rank', { params })
  }
}

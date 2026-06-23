/**
 * RBAC 权限检查中间件
 * 根据当前管理员角色查询其拥有的菜单权限，校验是否包含指定的权限标识
 */
import pool from '../config/database.js';
import { error } from '../utils/response.js';

/**
 * checkPermission - 权限校验中间件工厂函数
 * @param {string} permissionKey - 权限标识（对应菜单表的 permission_key 字段）
 * @returns {Function} Express 中间件函数
 *
 * 使用示例：
 *   router.get('/users', adminAuth, checkPermission('system:user:list'), handler)
 */
export const checkPermission = (permissionKey) => {
  return async (req, res, next) => {
    try {
      // 确保用户已认证且为管理员
      if (!req.user || req.user.type !== 'admin') {
        return error(res, '需要管理员权限', 403);
      }

      const adminId = req.user.id;

      // 查询该管理员角色关联的所有菜单权限标识
      // 通过 admin_roles -> role_menu -> menus 三表关联查询
      const [rows] = await pool.query(
        `SELECT DISTINCT m.permission_key
         FROM menus m
         INNER JOIN role_menu rm ON rm.menu_id = m.id
         INNER JOIN admin_roles ar ON ar.role_id = rm.role_id
         WHERE ar.admin_id = ? AND m.permission_key IS NOT NULL AND m.status = 1`,
        [adminId]
      );

      // 提取所有权限标识到数组中
      const permissions = rows.map((row) => row.permission_key);

      // 检查是否包含所需的权限标识
      if (!permissions.includes(permissionKey)) {
        return error(res, `权限不足，缺少权限: ${permissionKey}`, 403);
      }

      // 将权限列表挂载到 req 上，方便后续使用
      req.permissions = permissions;

      next();
    } catch (err) {
      console.error('[RBAC] 权限查询失败:', err.message);
      return error(res, '权限校验失败，请稍后重试', 500);
    }
  };
};

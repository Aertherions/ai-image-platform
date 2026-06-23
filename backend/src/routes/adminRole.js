import express from 'express';
import {
  getRoleList,
  createRole,
  updateRole,
  deleteRole,
  assignRoleMenus,
  getRoleMenus
} from '../controllers/adminRoleController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, requireAdmin);

// 角色列表
router.get('/', getRoleList);

// 新增角色
router.post('/', createRole);

// 编辑角色
router.put('/:id', updateRole);

// 删除角色
router.delete('/:id', deleteRole);

// 分配角色菜单权限
router.put('/:id/menus', assignRoleMenus);

// 获取角色已有菜单权限
router.get('/:id/menus', getRoleMenus);

export default router;

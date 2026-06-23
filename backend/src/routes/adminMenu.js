import express from 'express';
import {
  getMenuTree,
  createMenu,
  updateMenu,
  deleteMenu
} from '../controllers/adminMenuController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, requireAdmin);

// 菜单树形列表
router.get('/', getMenuTree);

// 新增菜单
router.post('/', createMenu);

// 编辑菜单
router.put('/:id', updateMenu);

// 删除菜单
router.delete('/:id', deleteMenu);

export default router;

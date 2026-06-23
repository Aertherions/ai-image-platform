import express from 'express';
import {
  getUserList,
  getUserDetail,
  updateUserStatus,
  updateUserPoints,
  updateUserVip,
  deleteUser
} from '../controllers/adminUserController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// 所有路由需要管理员权限
router.use(verifyToken, requireAdmin);

// 用户列表
router.get('/', getUserList);

// 用户详情
router.get('/:id', getUserDetail);

// 启用/禁用用户
router.put('/:id/status', updateUserStatus);

// 调整用户点数
router.put('/:id/points', updateUserPoints);

// 设置会员等级和到期时间
router.put('/:id/vip', updateUserVip);

// 逻辑删除用户
router.delete('/:id', deleteUser);

export default router;

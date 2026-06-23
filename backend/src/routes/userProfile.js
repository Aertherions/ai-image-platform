import express from 'express';
import {
  getProfile,
  updateProfile,
  changePassword,
  getMyWorks,
  getMyTasks,
  getMyOrders
} from '../controllers/userProfileController.js';
import { verifyToken, requireUser } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, requireUser);

// 获取当前用户信息
router.get('/', getProfile);

// 更新用户资料
router.put('/', updateProfile);

// 修改密码
router.put('/password', changePassword);

// 我的作品列表
router.get('/works', getMyWorks);

// 我的任务列表
router.get('/tasks', getMyTasks);

// 我的订单列表
router.get('/orders', getMyOrders);

export default router;

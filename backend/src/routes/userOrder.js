import express from 'express';
import {
  getPackages,
  createOrder,
  payOrder,
  getMyOrders,
  getOrderDetail
} from '../controllers/userOrderController.js';
import { verifyToken, requireUser } from '../middleware/auth.js';

const router = express.Router();

// 获取充值套餐列表（不需要登录）
router.get('/packages', getPackages);

// 以下需要登录
router.use(verifyToken, requireUser);

// 创建充值订单
router.post('/create', createOrder);

// 模拟支付成功
router.post('/:id/pay', payOrder);

// 我的订单列表
router.get('/', getMyOrders);

// 订单详情
router.get('/:id', getOrderDetail);

export default router;

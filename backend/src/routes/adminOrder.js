import express from 'express';
import {
  getOrderList,
  getOrderDetail,
  refundOrder,
  getOrderStats
} from '../controllers/adminOrderController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, requireAdmin);

// 订单统计（放在/:id前面避免路由冲突）
router.get('/stats', getOrderStats);

// 订单列表
router.get('/', getOrderList);

// 订单详情
router.get('/:id', getOrderDetail);

// 退款操作
router.put('/:id/refund', refundOrder);

export default router;

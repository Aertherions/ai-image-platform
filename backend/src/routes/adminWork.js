import express from 'express';
import {
  getWorkList,
  togglePublic,
  togglePaid,
  deleteWork,
  getWorkStats
} from '../controllers/adminWorkController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, requireAdmin);

// 作品统计（放在/:id前面避免路由冲突）
router.get('/stats', getWorkStats);

// 作品审核列表
router.get('/', getWorkList);

// 上架/下架
router.put('/:id/public', togglePublic);

// 设置付费/免费
router.put('/:id/paid', togglePaid);

// 逻辑删除
router.delete('/:id', deleteWork);

export default router;

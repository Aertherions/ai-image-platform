import express from 'express';
import {
  getEnabledStyles,
  getStyleDetail
} from '../controllers/userStyleController.js';
import { verifyToken, requireUser } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, requireUser);

// 获取启用的风格列表
router.get('/', getEnabledStyles);

// 风格详情
router.get('/:id', getStyleDetail);

export default router;

import express from 'express';
import {
  getOverview,
  getTrend,
  getStyleRank
} from '../controllers/adminStatsController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, requireAdmin);

// 总览数据
router.get('/overview', getOverview);

// 趋势数据
router.get('/trend', getTrend);

// 风格使用排行TOP10
router.get('/style-rank', getStyleRank);

export default router;

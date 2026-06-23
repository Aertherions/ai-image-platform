import express from 'express';
import {
  getAllConfigs,
  batchUpdateConfigs,
  getConfigByKey
} from '../controllers/adminSystemController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, requireAdmin);

// 获取所有配置
router.get('/', getAllConfigs);

// 批量更新配置
router.put('/', batchUpdateConfigs);

// 获取单个配置
router.get('/:key', getConfigByKey);

export default router;

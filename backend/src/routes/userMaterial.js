import express from 'express';
import {
  getPublicMaterials,
  getMaterialDetail
} from '../controllers/userMaterialController.js';
import { verifyToken, requireUser } from '../middleware/auth.js';

const router = express.Router();

// 公开素材列表（不需要登录）
router.get('/', getPublicMaterials);

// 素材详情（需要登录）
router.use(verifyToken, requireUser);
router.get('/:id', getMaterialDetail);

export default router;

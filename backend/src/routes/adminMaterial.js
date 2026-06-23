import express from 'express';
import {
  getMaterialList,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  toggleMaterial
} from '../controllers/adminMaterialController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = express.Router();

router.use(verifyToken, requireAdmin);

// 素材列表
router.get('/', getMaterialList);

// 新增素材（含文件上传）
router.post('/', uploadImage.single('file'), createMaterial);

// 编辑素材
router.put('/:id', uploadImage.single('file'), updateMaterial);

// 逻辑删除
router.delete('/:id', deleteMaterial);

// 启用/禁用
router.put('/:id/toggle', toggleMaterial);

export default router;

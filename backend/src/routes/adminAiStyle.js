import express from 'express';
import {
  getStyleList,
  getStyleDetail,
  createStyle,
  updateStyle,
  deleteStyle,
  toggleStyle,
  batchToggleStyle,
  batchUpdateSort
} from '../controllers/adminAiStyleController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, requireAdmin);

// 风格列表
router.get('/', getStyleList);

// 批量更新排序权重
router.put('/sort', batchUpdateSort);

// 批量启用/禁用
router.put('/batch/toggle', batchToggleStyle);

// 风格详情
router.get('/:id', getStyleDetail);

// 新增风格
router.post('/', createStyle);

// 编辑风格
router.put('/:id', updateStyle);

// 逻辑删除
router.delete('/:id', deleteStyle);

// 启用/禁用
router.put('/:id/toggle', toggleStyle);

export default router;

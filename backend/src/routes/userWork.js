import express from 'express';
import {
  getMyWorks,
  getPublicWorks,
  getWorkDetail,
  likeWork,
  collectWork,
  updateWork,
  deleteWork
} from '../controllers/userWorkController.js';
import { verifyToken, requireUser } from '../middleware/auth.js';

const router = express.Router();

// 公开作品广场（不需要登录）
router.get('/public', getPublicWorks);

// 以下需要登录
router.use(verifyToken, requireUser);

// 我的作品列表
router.get('/', getMyWorks);

// 作品详情
router.get('/:id', getWorkDetail);

// 点赞/取消点赞
router.post('/:id/like', likeWork);

// 收藏/取消收藏
router.post('/:id/collect', collectWork);

// 编辑作品信息
router.put('/:id', updateWork);

// 删除作品
router.delete('/:id', deleteWork);

export default router;

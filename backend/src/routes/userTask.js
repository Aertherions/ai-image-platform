import express from 'express';
import {
  createTask,
  getMyTasks,
  getTaskDetail,
  cancelTask,
  retryTask
} from '../controllers/userTaskController.js';
import { verifyToken, requireUser } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, requireUser);

// 提交生成任务
router.post('/', createTask);

// 我的任务列表
router.get('/', getMyTasks);

// 任务详情
router.get('/:id', getTaskDetail);

// 取消任务
router.post('/:id/cancel', cancelTask);

// 重试失败任务
router.post('/:id/retry', retryTask);

export default router;

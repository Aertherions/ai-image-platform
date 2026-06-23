import express from 'express';
import { adminLogin, userRegister, userLogin, refreshToken } from '../controllers/authController.js';

const router = express.Router();

// 管理员登录
router.post('/login', adminLogin);

// 用户注册
router.post('/register', userRegister);

// 前台用户登录
router.post('/user/login', userLogin);

// 刷新token
router.post('/refresh-token', refreshToken);

export default router;

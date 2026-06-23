/**
 * JWT 认证中间件
 * 负责 token 验证、解码，区分前台用户和管理员身份
 */
import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import { error } from '../utils/response.js';

/**
 * verifyToken - 通用 token 验证中间件
 * 从 Authorization header 中提取 Bearer token，验证并解码
 * 解码后的用户信息挂载到 req.user
 */
export const verifyToken = (req, res, next) => {
  try {
    // 获取 Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return error(res, '未提供认证令牌', 401);
    }

    // 检查是否为 Bearer token 格式
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return error(res, '认证令牌格式错误，应为 Bearer <token>', 401);
    }

    const token = parts[1];

    // 验证并解码 token
    const decoded = jwt.verify(token, config.jwt.secret);

    // 将解码后的用户信息挂载到 req.user
    // decoded 中应包含: { id, username, role, type }
    // type: 'user' 表示前台用户, 'admin' 表示管理员
    req.user = decoded;

    next();
  } catch (err) {
    // 区分不同的 JWT 错误类型
    if (err.name === 'TokenExpiredError') {
      return error(res, '认证令牌已过期，请重新登录', 401);
    }
    if (err.name === 'JsonWebTokenError') {
      return error(res, '无效的认证令牌', 401);
    }
    return error(res, '认证失败', 401);
  }
};

/**
 * requireUser - 仅允许普通前台用户访问
 * 必须先经过 verifyToken 验证
 */
export const requireUser = (req, res, next) => {
  if (!req.user) {
    return error(res, '未认证，请先登录', 401);
  }

  if (req.user.type !== 'user') {
    return error(res, '需要普通用户权限', 403);
  }

  next();
};

/**
 * requireAdmin - 仅允许管理员访问
 * 必须先经过 verifyToken 验证
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return error(res, '未认证，请先登录', 401);
  }

  if (req.user.type !== 'admin') {
    return error(res, '需要管理员权限', 403);
  }

  next();
};

/**
 * 组合中间件 - 前台用户认证（验证 token + 检查用户身份）
 */
export const userAuth = [verifyToken, requireUser];

/**
 * 组合中间件 - 管理员认证（验证 token + 检查管理员身份）
 */
export const adminAuth = [verifyToken, requireAdmin];

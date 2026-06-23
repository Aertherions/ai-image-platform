/**
 * 全局错误处理中间件
 * 统一处理各类错误并返回标准格式的响应
 */
import jwt from 'jsonwebtoken';
import multer from 'multer';
import config from '../config/index.js';

/**
 * 全局错误处理中间件
 * Express 要求必须有 4 个参数 (err, req, res, next) 才能识别为错误中间件
 */
const errorHandler = (err, req, res, next) => {
  // 默认错误状态码和消息
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || '服务器内部错误';
  let data = null;

  // ========== 1. 处理 express-validator 验证错误 ==========
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = '请求数据格式错误，请检查 JSON 格式';
  }

  // express-validator 的错误数组
  if (err.errors && Array.isArray(err.errors) && err.type === 'validation') {
    statusCode = 422;
    message = '请求参数验证失败';
    data = err.errors.map((e) => ({
      field: e.path || e.param,
      message: e.msg,
    }));
  }

  // ========== 2. 处理 JWT 相关错误 ==========
  if (err instanceof jwt.TokenExpiredError) {
    statusCode = 401;
    message = '认证令牌已过期，请重新登录';
  } else if (err instanceof jwt.JsonWebTokenError) {
    statusCode = 401;
    message = '无效的认证令牌';
  }

  // ========== 3. 处理 Multer 文件上传错误 ==========
  if (err instanceof multer.MulterError) {
    statusCode = 400;
    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        message = '文件大小超出限制';
        break;
      case 'LIMIT_FILE_COUNT':
        message = '文件数量超出限制';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = '未预期的文件字段';
        break;
      case 'LIMIT_PART_COUNT':
        message = '请求分区数量超出限制';
        break;
      default:
        message = `文件上传错误: ${err.message}`;
    }
  }

  // 自定义的文件类型错误
  if (err.message === 'FILE_TYPE_ERROR') {
    statusCode = 400;
    message = '不支持的文件类型';
  }

  // ========== 4. 数据库错误处理 ==========
  if (err.code === 'ER_DUP_ENTRY') {
    statusCode = 409;
    message = '数据已存在（重复条目）';
  } else if (err.code === 'ER_NO_REFERENCED_ROW') {
    statusCode = 400;
    message = '关联数据不存在';
  } else if (err.code === 'ER_BAD_FIELD_ERROR') {
    statusCode = 500;
    message = '数据库字段错误';
  }

  // ========== 5. 记录错误日志 ==========
  console.error(`[ERROR] ${new Date().toISOString()} | ${statusCode} | ${req.method} ${req.originalUrl}`);
  console.error(`[ERROR] ${message}`);

  // 开发环境输出详细错误堆栈
  if (config.app.env === 'development') {
    console.error(err.stack);
  }

  // ========== 6. 返回统一格式的错误响应 ==========
  const responseBody = {
    code: statusCode,
    message,
    data,
  };

  // 开发环境附加错误堆栈信息
  if (config.app.env === 'development' && err.stack) {
    responseBody.stack = err.stack;
  }

  res.status(statusCode).json(responseBody);
};

/**
 * 404 处理中间件 - 处理未匹配的路由
 * 应注册在所有路由之后
 */
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    code: 404,
    message: `路由未找到: ${req.method} ${req.originalUrl}`,
    data: null,
  });
};

export default errorHandler;

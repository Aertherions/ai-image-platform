/**
 * AI 图文生成变现平台 - 后端服务主入口
 *
 * 技术栈: Express + MySQL 8.0 + JWT + RBAC
 * 功能: 提供 AI 图片生成、作品管理、订单管理、用户管理等 API 接口
 */
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import rateLimit from 'express-rate-limit';

import config from './config/index.js';
import { testConnection } from './config/database.js';
import errorHandler, { notFoundHandler } from './middleware/errorHandler.js';

// 获取当前文件目录路径（ES Module 兼容 __dirname）
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 创建 Express 应用实例
const app = express();

// ==================== 全局中间件注册 ====================

// 安全头中间件 - 设置各种 HTTP 头以增强安全性
app.use(helmet());

// CORS 跨域中间件 - 允许前端跨域访问
app.use(cors({
  origin: '*',          // 生产环境应限制为具体域名
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// 请求体解析中间件
app.use(express.json({ limit: '10mb' }));          // JSON 格式，限制 10MB
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // URL 编码格式

// HTTP 请求日志中间件
app.use(morgan(config.app.env === 'development' ? 'dev' : 'combined'));

// 静态文件服务 - 提供上传文件的访问
const uploadDir = path.resolve(__dirname, '..', config.upload.dir);
app.use('/uploads', express.static(uploadDir));

// 全局限流中间件 - 防止恶意请求
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 分钟窗口
  max: 300,                  // 每个 IP 最多 300 次请求
  message: {
    code: 429,
    message: '请求过于频繁，请稍后再试',
    data: null,
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// ==================== 路由注册 ====================
// 路由文件由其他 agent 创建，此处预留注册位置
// 当路由文件就绪后，取消对应注释即可启用

// ---------- 认证路由 ----------
// app.use('/api/auth', (await import('./routes/auth.js')).default);
app.use('/api/auth', (req, res) => {
  res.status(501).json({ code: 501, message: '认证路由待实现', data: null });
});

// ---------- 管理后台路由 ----------
// app.use('/api/admin/users', (await import('./routes/admin/users.js')).default);
app.use('/api/admin/users', (req, res) => {
  res.status(501).json({ code: 501, message: '用户管理路由待实现', data: null });
});

// app.use('/api/admin/roles', (await import('./routes/admin/roles.js')).default);
app.use('/api/admin/roles', (req, res) => {
  res.status(501).json({ code: 501, message: '角色管理路由待实现', data: null });
});

// app.use('/api/admin/menus', (await import('./routes/admin/menus.js')).default);
app.use('/api/admin/menus', (req, res) => {
  res.status(501).json({ code: 501, message: '菜单管理路由待实现', data: null });
});

// app.use('/api/admin/ai-styles', (await import('./routes/admin/aiStyles.js')).default);
app.use('/api/admin/ai-styles', (req, res) => {
  res.status(501).json({ code: 501, message: 'AI风格管理路由待实现', data: null });
});

// app.use('/api/admin/works', (await import('./routes/admin/works.js')).default);
app.use('/api/admin/works', (req, res) => {
  res.status(501).json({ code: 501, message: '作品审核路由待实现', data: null });
});

// app.use('/api/admin/orders', (await import('./routes/admin/orders.js')).default);
app.use('/api/admin/orders', (req, res) => {
  res.status(501).json({ code: 501, message: '订单管理路由待实现', data: null });
});

// app.use('/api/admin/materials', (await import('./routes/admin/materials.js')).default);
app.use('/api/admin/materials', (req, res) => {
  res.status(501).json({ code: 501, message: '素材管理路由待实现', data: null });
});

// app.use('/api/admin/system', (await import('./routes/admin/system.js')).default);
app.use('/api/admin/system', (req, res) => {
  res.status(501).json({ code: 501, message: '系统配置路由待实现', data: null });
});

// app.use('/api/admin/stats', (await import('./routes/admin/stats.js')).default);
app.use('/api/admin/stats', (req, res) => {
  res.status(501).json({ code: 501, message: '数据统计路由待实现', data: null });
});

// ---------- 前台用户路由 ----------
// app.use('/api/user/profile', (await import('./routes/user/profile.js')).default);
app.use('/api/user/profile', (req, res) => {
  res.status(501).json({ code: 501, message: '用户资料路由待实现', data: null });
});

// app.use('/api/user/styles', (await import('./routes/user/styles.js')).default);
app.use('/api/user/styles', (req, res) => {
  res.status(501).json({ code: 501, message: '风格列表路由待实现', data: null });
});

// app.use('/api/user/tasks', (await import('./routes/user/tasks.js')).default);
app.use('/api/user/tasks', (req, res) => {
  res.status(501).json({ code: 501, message: '用户任务路由待实现', data: null });
});

// app.use('/api/user/works', (await import('./routes/user/works.js')).default);
app.use('/api/user/works', (req, res) => {
  res.status(501).json({ code: 501, message: '用户作品路由待实现', data: null });
});

// app.use('/api/user/orders', (await import('./routes/user/orders.js')).default);
app.use('/api/user/orders', (req, res) => {
  res.status(501).json({ code: 501, message: '用户订单路由待实现', data: null });
});

// app.use('/api/user/materials', (await import('./routes/user/materials.js')).default);
app.use('/api/user/materials', (req, res) => {
  res.status(501).json({ code: 501, message: '素材浏览路由待实现', data: null });
});

// ==================== 健康检查接口 ====================
app.get('/api/health', (req, res) => {
  res.json({
    code: 200,
    message: '服务运行正常',
    data: {
      env: config.app.env,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
  });
});

// ==================== 错误处理中间件 ====================

// 404 处理 - 未匹配的路由
app.use(notFoundHandler);

// 全局错误处理 - 必须放在所有中间件和路由之后
app.use(errorHandler);

// ==================== 启动服务器 ====================
async function startServer() {
  try {
    // 测试数据库连接
    const dbConnected = await testConnection();
    if (!dbConnected) {
      console.error('[启动] 数据库连接失败，请检查数据库配置');
      console.warn('[启动] 服务仍将启动，但数据库相关功能不可用');
    }

    // 启动 HTTP 服务
    app.listen(config.app.port, () => {
      console.log('='.repeat(50));
      console.log(`[启动] AI 图文生成变现平台后端服务已启动`);
      console.log(`[启动] 环境: ${config.app.env}`);
      console.log(`[启动] 端口: ${config.app.port}`);
      console.log(`[启动] 地址: http://localhost:${config.app.port}`);
      console.log(`[启动] 健康检查: http://localhost:${config.app.port}/api/health`);
      console.log('='.repeat(50));
    });
  } catch (err) {
    console.error('[启动] 服务启动失败:', err.message);
    process.exit(1);
  }
}

// 启动服务
startServer();

export default app;

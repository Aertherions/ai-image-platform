/**
 * 统一配置管理模块
 * 从 .env 文件加载所有配置项，导出统一 config 对象
 */
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

// 获取当前文件所在目录的绝对路径
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 加载项目根目录下的 .env 文件
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  // 应用基础配置
  app: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development',
  },

  // 数据库配置
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    database: process.env.DB_NAME || 'ai_image_platform',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  },

  // JWT 配置
  jwt: {
    secret: process.env.JWT_SECRET || 'default_jwt_secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  // 文件上传配置
  upload: {
    dir: process.env.UPLOAD_DIR || './uploads',
  },

  // 阿里云 OSS 配置
  oss: {
    endpoint: process.env.OSS_ENDPOINT || '',
    accessKey: process.env.OSS_ACCESS_KEY || '',
    secretKey: process.env.OSS_SECRET_KEY || '',
    bucket: process.env.OSS_BUCKET || '',
  },

  // AI 绘图 API 配置
  ai: {
    apiUrl: process.env.AI_API_URL || '',
    apiKey: process.env.AI_API_KEY || '',
    modelName: process.env.AI_MODEL_NAME || '',
  },

  // World API 配置
  world: {
    apiKey: process.env.WORLD_API_KEY || '',
  },
};

export default config;

/**
 * Multer 文件上传中间件
 * 配置存储路径、文件名、文件类型过滤和大小限制
 */
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import dayjs from 'dayjs';
import { fileURLToPath } from 'url';
import config from '../config/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 项目根目录
const rootDir = path.resolve(__dirname, '../../');

/**
 * 允许的图片文件类型
 */
const IMAGE_MIME_TYPES = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
};

/**
 * 允许的视频文件类型
 */
const VIDEO_MIME_TYPES = {
  'video/mp4': '.mp4',
  'video/quicktime': '.mov',
};

/**
 * 生成随机文件名
 * 格式: 日期_时间戳_随机数.扩展名
 */
function generateFilename(file) {
  const dateStr = dayjs().format('YYYYMMDD');
  const timestamp = Date.now();
  const randomNum = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0');
  const ext = path.extname(file.originalname).toLowerCase();
  return `${dateStr}_${timestamp}_${randomNum}${ext}`;
}

/**
 * 创建磁盘存储配置
 * 按日期创建子目录，文件按日期归档
 */
function createStorage(subDir = 'images') {
  return multer.diskStorage({
    /**
     * 设置文件存储目录
     */
    destination: (req, file, cb) => {
      const dateDir = dayjs().format('YYYY/MM/DD');
      const uploadPath = path.resolve(rootDir, config.upload.dir, subDir, dateDir);

      // 递归创建目录（如果不存在）
      fs.mkdirSync(uploadPath, { recursive: true });

      cb(null, uploadPath);
    },

    /**
     * 设置文件名
     */
    filename: (req, file, cb) => {
      const filename = generateFilename(file);
      cb(null, filename);
    },
  });
}

/**
 * 图片文件过滤器
 * 仅允许 jpg/jpeg/png/gif/webp 格式
 */
function imageFileFilter(req, file, cb) {
  if (IMAGE_MIME_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new Error('FILE_TYPE_ERROR'), false);
  }
}

/**
 * 视频文件过滤器
 * 仅允许 mp4/mov 格式
 */
function videoFileFilter(req, file, cb) {
  if (VIDEO_MIME_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new Error('FILE_TYPE_ERROR'), false);
  }
}

/**
 * 图片上传中间件
 * 字段名: image / file / avatar / cover
 * 大小限制: 10MB
 */
export const uploadImage = multer({
  storage: createStorage('images'),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

/**
 * 视频上传中间件
 * 字段名: video / file
 * 大小限制: 100MB
 */
export const uploadVideo = multer({
  storage: createStorage('videos'),
  fileFilter: videoFileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB
  },
});

/**
 * 通用上传中间件（图片+视频均可）
 * 字段名: file
 */
export const uploadAny = multer({
  storage: createStorage('files'),
  fileFilter: (req, file, cb) => {
    if (IMAGE_MIME_TYPES[file.mimetype] || VIDEO_MIME_TYPES[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('FILE_TYPE_ERROR'), false);
    }
  },
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB（以视频大小为上限）
  },
});

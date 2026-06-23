/**
 * 加密与工具函数模块
 * 提供密码哈希、比对以及订单号生成等工具方法
 */
import bcrypt from 'bcryptjs';
import dayjs from 'dayjs';

// bcrypt 哈希轮数（salt rounds）
const SALT_ROUNDS = 10;

/**
 * 密码哈希
 * 使用 bcryptjs 对明文密码进行加盐哈希
 * @param {string} password - 明文密码
 * @returns {Promise<string>} 哈希后的密码
 */
export async function hashPassword(password) {
  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  return bcrypt.hash(password, salt);
}

/**
 * 密码比对
 * 将明文密码与数据库中的哈希值进行比对
 * @param {string} password - 明文密码
 * @param {string} hash - 数据库存储的哈希值
 * @returns {Promise<boolean>} 是否匹配
 */
export async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

/**
 * 生成订单号
 * 格式: 年月日时分秒 + 6位随机数
 * 示例: 20240115143022 + 123456 => 20240115143022123456
 * @returns {string} 唯一订单号
 */
export function generateOrderNo() {
  const dateStr = dayjs().format('YYYYMMDDHHmmss');
  const randomNum = Math.floor(Math.random() * 1000000)
    .toString()
    .padStart(6, '0');
  return `${dateStr}${randomNum}`;
}

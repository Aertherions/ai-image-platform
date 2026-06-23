import jwt from 'jsonwebtoken';
import pool from '../config/database.js';
import { success, error } from '../utils/response.js';
import { comparePassword, hashPassword } from '../utils/encryption.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * 生成JWT token
 */
const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

/**
 * 管理员登录
 */
export const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return error(res, '用户名和密码不能为空', 400);
    }

    // 查询管理员
    const [admins] = await pool.execute(
      'SELECT * FROM admin WHERE username = ? AND is_delete = 0 AND status = 1',
      [username]
    );

    if (admins.length === 0) {
      return error(res, '用户名或密码错误', 401);
    }

    const admin = admins[0];

    // 验证密码
    const isMatch = await comparePassword(password, admin.password);
    if (!isMatch) {
      return error(res, '用户名或密码错误', 401);
    }

    // 更新最后登录时间和IP
    const ip = req.ip || req.connection.remoteAddress;
    await pool.execute(
      'UPDATE admin SET last_login_time = NOW(), last_login_ip = ? WHERE id = ?',
      [ip, admin.id]
    );

    // 生成token
    const token = generateToken({
      id: admin.id,
      username: admin.username,
      role: 'admin',
      role_id: admin.role_id
    });

    return success(res, {
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        real_name: admin.real_name,
        avatar: admin.avatar,
        role_id: admin.role_id
      }
    });
  } catch (err) {
    console.error('管理员登录失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 用户注册
 */
export const userRegister = async (req, res) => {
  try {
    const { username, password, phone } = req.body;

    if (!username || !password || !phone) {
      return error(res, '用户名、密码和手机号不能为空', 400);
    }

    // 检查用户名是否已存在
    const [existingUsers] = await pool.execute(
      'SELECT id FROM user WHERE username = ? AND is_delete = 0',
      [username]
    );

    if (existingUsers.length > 0) {
      return error(res, '用户名已存在', 400);
    }

    // 检查手机号是否已注册
    const [existingPhones] = await pool.execute(
      'SELECT id FROM user WHERE phone = ? AND is_delete = 0',
      [phone]
    );

    if (existingPhones.length > 0) {
      return error(res, '手机号已注册', 400);
    }

    // 密码加密
    const hashedPassword = await hashPassword(password);

    // 插入用户
    const [result] = await pool.execute(
      `INSERT INTO user (username, password, phone, role, vip_level, balance, points, daily_upload_limit, status, create_time, update_time, is_delete)
       VALUES (?, ?, ?, 0, 0, 0, 0, 10, 1, NOW(), NOW(), 0)`,
      [username, hashedPassword, phone]
    );

    return success(res, { id: result.insertId }, '注册成功', 201);
  } catch (err) {
    console.error('用户注册失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 前台用户登录
 */
export const userLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return error(res, '用户名和密码不能为空', 400);
    }

    // 查询用户（支持用户名或手机号登录）
    const [users] = await pool.execute(
      'SELECT * FROM user WHERE (username = ? OR phone = ?) AND is_delete = 0 AND status = 1',
      [username, username]
    );

    if (users.length === 0) {
      return error(res, '用户名或密码错误', 401);
    }

    const user = users[0];

    // 验证密码
    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      return error(res, '用户名或密码错误', 401);
    }

    // 生成token
    const token = generateToken({
      id: user.id,
      username: user.username,
      role: 'user'
    });

    return success(res, {
      token,
      user: {
        id: user.id,
        username: user.username,
        phone: user.phone,
        avatar: user.avatar,
        vip_level: user.vip_level,
        points: user.points,
        balance: user.balance
      }
    });
  } catch (err) {
    console.error('用户登录失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 刷新token
 */
export const refreshToken = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return error(res, 'token不能为空', 400);
    }

    // 验证旧token
    const decoded = jwt.verify(token, JWT_SECRET, { ignoreExpiration: true });

    // 生成新token
    const newToken = generateToken({
      id: decoded.id,
      username: decoded.username,
      role: decoded.role
    });

    return success(res, { token: newToken });
  } catch (err) {
    console.error('刷新token失败:', err);
    return error(res, '无效的token', 401);
  }
};

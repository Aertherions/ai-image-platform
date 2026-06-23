import pool from '../config/database.js';
import { success, error, paginate } from '../utils/response.js';
import { hashPassword, comparePassword } from '../utils/encryption.js';

/**
 * 获取当前用户信息
 */
export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const [users] = await pool.execute(
      `SELECT id, username, phone, email, avatar, role, vip_level, vip_expire_time,
       balance, points, daily_upload_limit, skin_preference, register_channel, status, create_time
       FROM user WHERE id = ? AND is_delete = 0`,
      [userId]
    );

    if (users.length === 0) {
      return error(res, '用户不存在', 404);
    }

    return success(res, users[0]);
  } catch (err) {
    console.error('获取用户信息失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 更新用户资料（avatar, email, skin_preference）
 */
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { avatar, email, skin_preference } = req.body;

    const [result] = await pool.execute(
      `UPDATE user SET
       avatar = COALESCE(?, avatar),
       email = COALESCE(?, email),
       skin_preference = COALESCE(?, skin_preference),
       update_time = NOW()
       WHERE id = ? AND is_delete = 0`,
      [
        avatar !== undefined ? avatar : null,
        email !== undefined ? email : null,
        skin_preference !== undefined ? skin_preference : null,
        userId
      ]
    );

    if (result.affectedRows === 0) {
      return error(res, '用户不存在', 404);
    }

    return success(res, null, '资料更新成功');
  } catch (err) {
    console.error('更新用户资料失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 修改密码
 */
export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { old_password, new_password } = req.body;

    if (!old_password || !new_password) {
      return error(res, '旧密码和新密码不能为空', 400);
    }

    if (new_password.length < 6) {
      return error(res, '新密码长度不能少于6位', 400);
    }

    // 获取当前用户密码
    const [users] = await pool.execute(
      'SELECT password FROM user WHERE id = ? AND is_delete = 0',
      [userId]
    );

    if (users.length === 0) {
      return error(res, '用户不存在', 404);
    }

    // 验证旧密码
    const isMatch = await comparePassword(old_password, users[0].password);
    if (!isMatch) {
      return error(res, '旧密码错误', 400);
    }

    // 加密新密码并更新
    const hashedPassword = await hashPassword(new_password);
    await pool.execute(
      'UPDATE user SET password = ?, update_time = NOW() WHERE id = ?',
      [hashedPassword, userId]
    );

    return success(res, null, '密码修改成功');
  } catch (err) {
    console.error('修改密码失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 我的作品列表
 */
export const getMyWorks = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, pageSize = 10 } = req.query;
    const offset = (page - 1) * pageSize;

    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM ai_work WHERE user_id = ? AND is_delete = 0',
      [userId]
    );
    const total = countResult[0].total;

    const [rows] = await pool.execute(
      `SELECT w.*, s.style_name
       FROM ai_work w
       LEFT JOIN ai_style s ON w.style_id = s.id
       WHERE w.user_id = ? AND w.is_delete = 0
       ORDER BY w.id DESC LIMIT ? OFFSET ?`,
      [userId, Number(pageSize), Number(offset)]
    );

    return success(res, paginate(rows, total, Number(page), Number(pageSize)));
  } catch (err) {
    console.error('获取我的作品列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 我的任务列表
 */
export const getMyTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, pageSize = 10 } = req.query;
    const offset = (page - 1) * pageSize;

    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM ai_task WHERE user_id = ? AND is_delete = 0',
      [userId]
    );
    const total = countResult[0].total;

    const [rows] = await pool.execute(
      `SELECT t.*, s.style_name
       FROM ai_task t
       LEFT JOIN ai_style s ON t.style_id = s.id
       WHERE t.user_id = ? AND t.is_delete = 0
       ORDER BY t.id DESC LIMIT ? OFFSET ?`,
      [userId, Number(pageSize), Number(offset)]
    );

    return success(res, paginate(rows, total, Number(page), Number(pageSize)));
  } catch (err) {
    console.error('获取我的任务列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 我的订单列表
 */
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, pageSize = 10 } = req.query;
    const offset = (page - 1) * pageSize;

    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM pay_order WHERE user_id = ? AND is_delete = 0',
      [userId]
    );
    const total = countResult[0].total;

    const [rows] = await pool.execute(
      `SELECT * FROM pay_order WHERE user_id = ? AND is_delete = 0
       ORDER BY id DESC LIMIT ? OFFSET ?`,
      [userId, Number(pageSize), Number(offset)]
    );

    return success(res, paginate(rows, total, Number(page), Number(pageSize)));
  } catch (err) {
    console.error('获取我的订单列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

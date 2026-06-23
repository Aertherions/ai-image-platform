import pool from '../config/database.js';
import { success, error, paginate } from '../utils/response.js';

/**
 * 用户列表（分页、搜索、筛选）
 */
export const getUserList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, username, phone, role, status } = req.query;
    const offset = (page - 1) * pageSize;

    let whereSql = 'WHERE is_delete = 0';
    const params = [];

    if (username) {
      whereSql += ' AND username LIKE ?';
      params.push(`%${username}%`);
    }

    if (phone) {
      whereSql += ' AND phone LIKE ?';
      params.push(`%${phone}%`);
    }

    if (role !== undefined && role !== '') {
      whereSql += ' AND role = ?';
      params.push(Number(role));
    }

    if (status !== undefined && status !== '') {
      whereSql += ' AND status = ?';
      params.push(Number(status));
    }

    // 查询总数
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM user ${whereSql}`,
      params
    );
    const total = countResult[0].total;

    // 查询列表
    const [rows] = await pool.execute(
      `SELECT id, username, phone, email, avatar, role, vip_level, vip_expire_time, balance, points, daily_upload_limit, status, create_time, update_time
       FROM user ${whereSql} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, Number(pageSize), Number(offset)]
    );

    return success(res, paginate(rows, total, Number(page), Number(pageSize)));
  } catch (err) {
    console.error('获取用户列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 用户详情
 */
export const getUserDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const [users] = await pool.execute(
      `SELECT id, username, phone, email, avatar, role, vip_level, vip_expire_time, balance, points, daily_upload_limit, skin_preference, register_channel, status, create_time, update_time
       FROM user WHERE id = ? AND is_delete = 0`,
      [id]
    );

    if (users.length === 0) {
      return error(res, '用户不存在', 404);
    }

    return success(res, users[0]);
  } catch (err) {
    console.error('获取用户详情失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 启用/禁用用户
 */
export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (status === undefined || ![0, 1].includes(status)) {
      return error(res, '状态值无效', 400);
    }

    const [result] = await pool.execute(
      'UPDATE user SET status = ?, update_time = NOW() WHERE id = ? AND is_delete = 0',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return error(res, '用户不存在', 404);
    }

    return success(res, null, status === 1 ? '已启用' : '已禁用');
  } catch (err) {
    console.error('更新用户状态失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 调整用户点数
 */
export const updateUserPoints = async (req, res) => {
  try {
    const { id } = req.params;
    const { points, reason } = req.body;

    if (points === undefined || typeof points !== 'number') {
      return error(res, '点数必须为数字', 400);
    }

    const [result] = await pool.execute(
      'UPDATE user SET points = points + ?, update_time = NOW() WHERE id = ? AND is_delete = 0',
      [points, id]
    );

    if (result.affectedRows === 0) {
      return error(res, '用户不存在', 404);
    }

    return success(res, null, '点数调整成功');
  } catch (err) {
    console.error('调整用户点数失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 设置会员等级和到期时间
 */
export const updateUserVip = async (req, res) => {
  try {
    const { id } = req.params;
    const { vip_level, vip_expire_time } = req.body;

    if (vip_level === undefined) {
      return error(res, '会员等级不能为空', 400);
    }

    const [result] = await pool.execute(
      'UPDATE user SET vip_level = ?, vip_expire_time = ?, update_time = NOW() WHERE id = ? AND is_delete = 0',
      [vip_level, vip_expire_time || null, id]
    );

    if (result.affectedRows === 0) {
      return error(res, '用户不存在', 404);
    }

    return success(res, null, '会员信息更新成功');
  } catch (err) {
    console.error('更新会员信息失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 逻辑删除用户
 */
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute(
      'UPDATE user SET is_delete = 1, update_time = NOW() WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return error(res, '用户不存在', 404);
    }

    return success(res, null, '删除成功');
  } catch (err) {
    console.error('删除用户失败:', err);
    return error(res, '服务器错误', 500);
  }
};

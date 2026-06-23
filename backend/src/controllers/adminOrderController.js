import pool from '../config/database.js';
import { success, error, paginate } from '../utils/response.js';

/**
 * 订单列表（分页、联表user、筛选）
 */
export const getOrderList = async (req, res) => {
  try {
    const {
      page = 1, pageSize = 10, pay_status, package_type,
      start_time, end_time, username, order_no
    } = req.query;
    const offset = (page - 1) * pageSize;

    let whereSql = 'WHERE o.is_delete = 0';
    const params = [];

    if (pay_status !== undefined && pay_status !== '') {
      whereSql += ' AND o.pay_status = ?';
      params.push(Number(pay_status));
    }

    if (package_type) {
      whereSql += ' AND o.package_type = ?';
      params.push(package_type);
    }

    if (start_time) {
      whereSql += ' AND o.create_time >= ?';
      params.push(start_time);
    }

    if (end_time) {
      whereSql += ' AND o.create_time <= ?';
      params.push(end_time);
    }

    if (username) {
      whereSql += ' AND u.username LIKE ?';
      params.push(`%${username}%`);
    }

    if (order_no) {
      whereSql += ' AND o.order_no LIKE ?';
      params.push(`%${order_no}%`);
    }

    // 查询总数
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM pay_order o
       LEFT JOIN user u ON o.user_id = u.id
       ${whereSql}`,
      params
    );
    const total = countResult[0].total;

    // 查询列表
    const [rows] = await pool.execute(
      `SELECT o.*, u.username, u.phone
       FROM pay_order o
       LEFT JOIN user u ON o.user_id = u.id
       ${whereSql} ORDER BY o.id DESC LIMIT ? OFFSET ?`,
      [...params, Number(pageSize), Number(offset)]
    );

    return success(res, paginate(rows, total, Number(page), Number(pageSize)));
  } catch (err) {
    console.error('获取订单列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 订单详情
 */
export const getOrderDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const [orders] = await pool.execute(
      `SELECT o.*, u.username, u.phone
       FROM pay_order o
       LEFT JOIN user u ON o.user_id = u.id
       WHERE o.id = ? AND o.is_delete = 0`,
      [id]
    );

    if (orders.length === 0) {
      return error(res, '订单不存在', 404);
    }

    return success(res, orders[0]);
  } catch (err) {
    console.error('获取订单详情失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 退款操作
 */
export const refundOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { remark } = req.body;

    // 查询订单
    const [orders] = await pool.execute(
      'SELECT * FROM pay_order WHERE id = ? AND is_delete = 0',
      [id]
    );

    if (orders.length === 0) {
      return error(res, '订单不存在', 404);
    }

    const order = orders[0];

    if (order.pay_status !== 1) {
      return error(res, '只有已支付的订单才能退款', 400);
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 更新订单状态为已退款
      await connection.execute(
        'UPDATE pay_order SET pay_status = 3, remark = ?, update_time = NOW() WHERE id = ?',
        [remark || '管理员退款', id]
      );

      // 扣回用户点数
      if (order.points_granted > 0) {
        await connection.execute(
          'UPDATE user SET points = points - ? WHERE id = ?',
          [order.points_granted + (order.bonus_points || 0), order.user_id]
        );
      }

      await connection.commit();
      return success(res, null, '退款成功');
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (err) {
    console.error('退款操作失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 订单统计（总营收、今日营收、本月营收、各套餐统计）
 */
export const getOrderStats = async (req, res) => {
  try {
    // 总营收、今日营收、本月营收
    const [revenueStats] = await pool.execute(
      `SELECT
         COALESCE(SUM(amount), 0) as total_revenue,
         COALESCE(SUM(CASE WHEN DATE(pay_time) = CURDATE() THEN amount ELSE 0 END), 0) as today_revenue,
         COALESCE(SUM(CASE WHEN YEAR(pay_time) = YEAR(NOW()) AND MONTH(pay_time) = MONTH(NOW()) THEN amount ELSE 0 END), 0) as month_revenue,
         COUNT(*) as total_orders,
         SUM(CASE WHEN DATE(pay_time) = CURDATE() THEN 1 ELSE 0 END) as today_orders
       FROM pay_order WHERE pay_status = 1 AND is_delete = 0`
    );

    // 各套餐统计
    const [packageStats] = await pool.execute(
      `SELECT package_type, COUNT(*) as order_count, COALESCE(SUM(amount), 0) as total_amount
       FROM pay_order WHERE pay_status = 1 AND is_delete = 0
       GROUP BY package_type`
    );

    return success(res, {
      ...revenueStats[0],
      package_stats: packageStats
    });
  } catch (err) {
    console.error('获取订单统计失败:', err);
    return error(res, '服务器错误', 500);
  }
};

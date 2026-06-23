import pool from '../config/database.js';
import { success, error } from '../utils/response.js';

/**
 * 总览数据（总用户、今日新增、总作品、今日生成、总订单、总营收）
 */
export const getOverview = async (req, res) => {
  try {
    // 并行查询各项统计数据
    const [userStats, workStats, orderStats] = await Promise.all([
      // 用户统计
      pool.execute(
        `SELECT
           COUNT(*) as total_users,
           SUM(CASE WHEN DATE(create_time) = CURDATE() THEN 1 ELSE 0 END) as today_users
         FROM user WHERE is_delete = 0`
      ),
      // 作品统计
      pool.execute(
        `SELECT
           COUNT(*) as total_works,
           SUM(CASE WHEN DATE(create_time) = CURDATE() THEN 1 ELSE 0 END) as today_works
         FROM ai_work WHERE is_delete = 0`
      ),
      // 订单统计
      pool.execute(
        `SELECT
           COUNT(*) as total_orders,
           COALESCE(SUM(CASE WHEN pay_status = 1 THEN amount ELSE 0 END), 0) as total_revenue,
           SUM(CASE WHEN pay_status = 1 AND DATE(pay_time) = CURDATE() THEN 1 ELSE 0 END) as today_orders,
           COALESCE(SUM(CASE WHEN pay_status = 1 AND DATE(pay_time) = CURDATE() THEN amount ELSE 0 END), 0) as today_revenue
         FROM pay_order WHERE is_delete = 0`
      )
    ]);

    return success(res, {
      total_users: userStats[0][0].total_users,
      today_users: userStats[0][0].today_users,
      total_works: workStats[0][0].total_works,
      today_works: workStats[0][0].today_works,
      total_orders: orderStats[0][0].total_orders,
      total_revenue: orderStats[0][0].total_revenue,
      today_orders: orderStats[0][0].today_orders,
      today_revenue: orderStats[0][0].today_revenue
    });
  } catch (err) {
    console.error('获取总览数据失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 趋势数据（近7天/30天每日生成量、注册量、营收）
 */
export const getTrend = async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const limitDays = Math.min(Number(days), 30);

    // 并行查询趋势数据
    const [userTrend, workTrend, revenueTrend] = await Promise.all([
      // 每日注册量
      pool.execute(
        `SELECT DATE(create_time) as date, COUNT(*) as count
         FROM user
         WHERE create_time >= DATE_SUB(CURDATE(), INTERVAL ? DAY) AND is_delete = 0
         GROUP BY DATE(create_time) ORDER BY date ASC`,
        [limitDays]
      ),
      // 每日生成量
      pool.execute(
        `SELECT DATE(create_time) as date, COUNT(*) as count
         FROM ai_task
         WHERE create_time >= DATE_SUB(CURDATE(), INTERVAL ? DAY) AND is_delete = 0
         GROUP BY DATE(create_time) ORDER BY date ASC`,
        [limitDays]
      ),
      // 每日营收
      pool.execute(
        `SELECT DATE(pay_time) as date, COALESCE(SUM(amount), 0) as revenue
         FROM pay_order
         WHERE pay_time >= DATE_SUB(CURDATE(), INTERVAL ? DAY) AND pay_status = 1 AND is_delete = 0
         GROUP BY DATE(pay_time) ORDER BY date ASC`,
        [limitDays]
      )
    ]);

    // 构建日期序列（包含无数据的日期）
    const dateMap = {};
    const now = new Date();
    for (let i = limitDays - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      dateMap[dateStr] = { date: dateStr, users: 0, works: 0, revenue: 0 };
    }

    // 填充数据
    for (const row of userTrend[0]) {
      const key = row.date instanceof Date ? row.date.toISOString().split('T')[0] : String(row.date).split(' ')[0];
      if (dateMap[key]) dateMap[key].users = row.count;
    }
    for (const row of workTrend[0]) {
      const key = row.date instanceof Date ? row.date.toISOString().split('T')[0] : String(row.date).split(' ')[0];
      if (dateMap[key]) dateMap[key].works = row.count;
    }
    for (const row of revenueTrend[0]) {
      const key = row.date instanceof Date ? row.date.toISOString().split('T')[0] : String(row.date).split(' ')[0];
      if (dateMap[key]) dateMap[key].revenue = row.revenue;
    }

    return success(res, Object.values(dateMap));
  } catch (err) {
    console.error('获取趋势数据失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 风格使用排行TOP10
 */
export const getStyleRank = async (req, res) => {
  try {
    const [rank] = await pool.execute(
      `SELECT s.id, s.style_name, s.category, COUNT(t.id) as use_count
       FROM ai_style s
       LEFT JOIN ai_task t ON s.id = t.style_id AND t.is_delete = 0
       WHERE s.is_delete = 0
       GROUP BY s.id, s.style_name, s.category
       ORDER BY use_count DESC
       LIMIT 10`
    );

    return success(res, rank);
  } catch (err) {
    console.error('获取风格排行失败:', err);
    return error(res, '服务器错误', 500);
  }
};

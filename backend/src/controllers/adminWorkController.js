import pool from '../config/database.js';
import { success, error, paginate } from '../utils/response.js';

/**
 * 作品审核列表（分页、联表user和ai_style、筛选）
 */
export const getWorkList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, is_public, task_status, title } = req.query;
    const offset = (page - 1) * pageSize;

    let whereSql = 'WHERE w.is_delete = 0';
    const params = [];

    if (is_public !== undefined && is_public !== '') {
      whereSql += ' AND w.is_public = ?';
      params.push(Number(is_public));
    }

    if (task_status !== undefined && task_status !== '') {
      whereSql += ' AND t.task_status = ?';
      params.push(Number(task_status));
    }

    if (title) {
      whereSql += ' AND w.title LIKE ?';
      params.push(`%${title}%`);
    }

    // 查询总数
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM ai_work w
       LEFT JOIN ai_task t ON w.task_id = t.id
       ${whereSql}`,
      params
    );
    const total = countResult[0].total;

    // 查询列表（联表user和ai_style）
    const [rows] = await pool.execute(
      `SELECT w.*, u.username, u.phone, s.style_name, s.category, t.task_status
       FROM ai_work w
       LEFT JOIN user u ON w.user_id = u.id
       LEFT JOIN ai_style s ON w.style_id = s.id
       LEFT JOIN ai_task t ON w.task_id = t.id
       ${whereSql} ORDER BY w.id DESC LIMIT ? OFFSET ?`,
      [...params, Number(pageSize), Number(offset)]
    );

    return success(res, paginate(rows, total, Number(page), Number(pageSize)));
  } catch (err) {
    console.error('获取作品列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 上架/下架
 */
export const togglePublic = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_public } = req.body;

    if (is_public === undefined || ![0, 1].includes(is_public)) {
      return error(res, 'is_public值无效', 400);
    }

    const [result] = await pool.execute(
      'UPDATE ai_work SET is_public = ?, update_time = NOW() WHERE id = ? AND is_delete = 0',
      [is_public, id]
    );

    if (result.affectedRows === 0) {
      return error(res, '作品不存在', 404);
    }

    return success(res, null, is_public === 1 ? '已上架' : '已下架');
  } catch (err) {
    console.error('切换上架状态失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 设置付费/免费
 */
export const togglePaid = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_paid, price } = req.body;

    if (is_paid === undefined || ![0, 1].includes(is_paid)) {
      return error(res, 'is_paid值无效', 400);
    }

    const [result] = await pool.execute(
      'UPDATE ai_work SET is_paid = ?, price = ?, update_time = NOW() WHERE id = ? AND is_delete = 0',
      [is_paid, price || 0, id]
    );

    if (result.affectedRows === 0) {
      return error(res, '作品不存在', 404);
    }

    return success(res, null, is_paid === 1 ? '已设为付费' : '已设为免费');
  } catch (err) {
    console.error('设置付费状态失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 逻辑删除作品
 */
export const deleteWork = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute(
      'UPDATE ai_work SET is_delete = 1, update_time = NOW() WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return error(res, '作品不存在', 404);
    }

    return success(res, null, '删除成功');
  } catch (err) {
    console.error('删除作品失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 作品统计（总数、总浏览、总点赞）
 */
export const getWorkStats = async (req, res) => {
  try {
    const [stats] = await pool.execute(
      `SELECT
         COUNT(*) as total_works,
         COALESCE(SUM(view_count), 0) as total_views,
         COALESCE(SUM(like_count), 0) as total_likes,
         COALESCE(SUM(collect_count), 0) as total_collects,
         SUM(CASE WHEN is_public = 1 THEN 1 ELSE 0 END) as public_count,
         SUM(CASE WHEN is_paid = 1 THEN 1 ELSE 0 END) as paid_count
       FROM ai_work WHERE is_delete = 0`
    );

    return success(res, stats[0]);
  } catch (err) {
    console.error('获取作品统计失败:', err);
    return error(res, '服务器错误', 500);
  }
};

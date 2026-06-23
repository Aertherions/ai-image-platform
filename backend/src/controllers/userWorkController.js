import pool from '../config/database.js';
import { success, error, paginate } from '../utils/response.js';

/**
 * 我的作品列表（分页）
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
      `SELECT w.*, s.style_name, s.category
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
 * 公开作品广场（分页、联表查询、浏览量+1）
 */
export const getPublicWorks = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, category, style_id, keyword } = req.query;
    const offset = (page - 1) * pageSize;

    let whereSql = 'WHERE w.is_delete = 0 AND w.is_public = 1';
    const params = [];

    if (category) {
      whereSql += ' AND s.category = ?';
      params.push(category);
    }

    if (style_id) {
      whereSql += ' AND w.style_id = ?';
      params.push(Number(style_id));
    }

    if (keyword) {
      whereSql += ' AND (w.title LIKE ? OR w.description LIKE ?)';
      params.push(`%${keyword}%`, `%${keyword}%`);
    }

    // 查询总数
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM ai_work w
       LEFT JOIN ai_style s ON w.style_id = s.id
       ${whereSql}`,
      params
    );
    const total = countResult[0].total;

    // 查询列表
    const [rows] = await pool.execute(
      `SELECT w.id, w.title, w.description, w.thumbnail_url, w.file_type,
       w.like_count, w.collect_count, w.view_count, w.is_paid, w.price,
       w.create_time, u.id as user_id, u.username, u.avatar,
       s.style_name, s.category
       FROM ai_work w
       LEFT JOIN user u ON w.user_id = u.id
       LEFT JOIN ai_style s ON w.style_id = s.id
       ${whereSql} ORDER BY w.id DESC LIMIT ? OFFSET ?`,
      [...params, Number(pageSize), Number(offset)]
    );

    return success(res, paginate(rows, total, Number(page), Number(pageSize)));
  } catch (err) {
    console.error('获取公开作品列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 作品详情（浏览量+1）
 */
export const getWorkDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const [works] = await pool.execute(
      `SELECT w.*, u.username, u.avatar, s.style_name, s.category
       FROM ai_work w
       LEFT JOIN user u ON w.user_id = u.id
       LEFT JOIN ai_style s ON w.style_id = s.id
       WHERE w.id = ? AND w.is_delete = 0`,
      [id]
    );

    if (works.length === 0) {
      return error(res, '作品不存在', 404);
    }

    const work = works[0];

    // 非公开作品只有作者本人可以查看
    if (!work.is_public && req.user) {
      if (work.user_id !== req.user.id) {
        return error(res, '无权查看该作品', 403);
      }
    } else if (!work.is_public) {
      return error(res, '作品未公开', 403);
    }

    // 浏览量+1
    await pool.execute(
      'UPDATE ai_work SET view_count = view_count + 1 WHERE id = ?',
      [id]
    );

    return success(res, { ...work, view_count: work.view_count + 1 });
  } catch (err) {
    console.error('获取作品详情失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 点赞/取消点赞
 */
export const likeWork = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // 检查作品是否存在
    const [works] = await pool.execute(
      'SELECT id FROM ai_work WHERE id = ? AND is_delete = 0',
      [id]
    );

    if (works.length === 0) {
      return error(res, '作品不存在', 404);
    }

    // 检查是否已点赞（使用简单的方式：查询ai_work表中的like_count）
    // 实际项目中应该有单独的like_record表，这里简化处理
    // 通过查询判断，如果有点赞记录则取消，否则点赞
    const [existing] = await pool.execute(
      'SELECT id FROM ai_work_like WHERE user_id = ? AND work_id = ?',
      [userId, id]
    );

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      if (existing.length > 0) {
        // 取消点赞
        await connection.execute('DELETE FROM ai_work_like WHERE id = ?', [existing[0].id]);
        await connection.execute(
          'UPDATE ai_work SET like_count = GREATEST(like_count - 1, 0) WHERE id = ?',
          [id]
        );
        await connection.commit();
        return success(res, { liked: false }, '已取消点赞');
      } else {
        // 点赞
        await connection.execute(
          'INSERT INTO ai_work_like (user_id, work_id, create_time) VALUES (?, ?, NOW())',
          [userId, id]
        );
        await connection.execute(
          'UPDATE ai_work SET like_count = like_count + 1 WHERE id = ?',
          [id]
        );
        await connection.commit();
        return success(res, { liked: true }, '点赞成功');
      }
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (err) {
    // 如果ai_work_like表不存在，使用简化方案
    if (err.code === 'ER_NO_SUCH_TABLE') {
      try {
        const userId = req.user.id;
        const { id } = req.params;
        await pool.execute(
          'UPDATE ai_work SET like_count = like_count + 1 WHERE id = ? AND is_delete = 0',
          [id]
        );
        return success(res, { liked: true }, '点赞成功');
      } catch (e) {
        console.error('点赞失败:', e);
        return error(res, '服务器错误', 500);
      }
    }
    console.error('点赞失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 收藏/取消收藏
 */
export const collectWork = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // 检查作品是否存在
    const [works] = await pool.execute(
      'SELECT id FROM ai_work WHERE id = ? AND is_delete = 0',
      [id]
    );

    if (works.length === 0) {
      return error(res, '作品不存在', 404);
    }

    // 检查是否已收藏
    const [existing] = await pool.execute(
      'SELECT id FROM ai_work_collect WHERE user_id = ? AND work_id = ?',
      [userId, id]
    );

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      if (existing.length > 0) {
        // 取消收藏
        await connection.execute('DELETE FROM ai_work_collect WHERE id = ?', [existing[0].id]);
        await connection.execute(
          'UPDATE ai_work SET collect_count = GREATEST(collect_count - 1, 0) WHERE id = ?',
          [id]
        );
        await connection.commit();
        return success(res, { collected: false }, '已取消收藏');
      } else {
        // 收藏
        await connection.execute(
          'INSERT INTO ai_work_collect (user_id, work_id, create_time) VALUES (?, ?, NOW())',
          [userId, id]
        );
        await connection.execute(
          'UPDATE ai_work SET collect_count = collect_count + 1 WHERE id = ?',
          [id]
        );
        await connection.commit();
        return success(res, { collected: true }, '收藏成功');
      }
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (err) {
    // 如果ai_work_collect表不存在，使用简化方案
    if (err.code === 'ER_NO_SUCH_TABLE') {
      try {
        const { id } = req.params;
        await pool.execute(
          'UPDATE ai_work SET collect_count = collect_count + 1 WHERE id = ? AND is_delete = 0',
          [id]
        );
        return success(res, { collected: true }, '收藏成功');
      } catch (e) {
        console.error('收藏失败:', e);
        return error(res, '服务器错误', 500);
      }
    }
    console.error('收藏失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 编辑作品信息（title, description, is_public）
 */
export const updateWork = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { title, description, is_public } = req.body;

    // 检查作品是否存在且属于当前用户
    const [works] = await pool.execute(
      'SELECT id FROM ai_work WHERE id = ? AND user_id = ? AND is_delete = 0',
      [id, userId]
    );

    if (works.length === 0) {
      return error(res, '作品不存在', 404);
    }

    const [result] = await pool.execute(
      `UPDATE ai_work SET
       title = COALESCE(?, title),
       description = COALESCE(?, description),
       is_public = COALESCE(?, is_public),
       update_time = NOW()
       WHERE id = ? AND user_id = ?`,
      [
        title || null,
        description !== undefined ? description : null,
        is_public !== undefined ? is_public : null,
        id, userId
      ]
    );

    return success(res, null, '更新成功');
  } catch (err) {
    console.error('编辑作品失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 删除作品
 */
export const deleteWork = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // 检查作品是否存在且属于当前用户
    const [works] = await pool.execute(
      'SELECT id FROM ai_work WHERE id = ? AND user_id = ? AND is_delete = 0',
      [id, userId]
    );

    if (works.length === 0) {
      return error(res, '作品不存在', 404);
    }

    await pool.execute(
      'UPDATE ai_work SET is_delete = 1, update_time = NOW() WHERE id = ?',
      [id]
    );

    return success(res, null, '删除成功');
  } catch (err) {
    console.error('删除作品失败:', err);
    return error(res, '服务器错误', 500);
  }
};

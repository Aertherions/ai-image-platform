import pool from '../config/database.js';
import { success, error } from '../utils/response.js';

/**
 * 获取启用的风格列表（仅返回is_enabled=1的，按sort_weight排序）
 */
export const getEnabledStyles = async (req, res) => {
  try {
    const { category, scene_type } = req.query;

    let whereSql = 'WHERE is_delete = 0 AND is_enabled = 1';
    const params = [];

    if (category) {
      whereSql += ' AND category = ?';
      params.push(category);
    }

    if (scene_type) {
      whereSql += ' AND scene_type = ?';
      params.push(scene_type);
    }

    const [styles] = await pool.execute(
      `SELECT id, style_name, category, style_desc, scene_type, resolution, aspect_ratio, sort_weight
       FROM ai_style ${whereSql}
       ORDER BY sort_weight DESC, id DESC`,
      params
    );

    return success(res, styles);
  } catch (err) {
    console.error('获取风格列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 风格详情（含完整参数）
 */
export const getStyleDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const [styles] = await pool.execute(
      'SELECT * FROM ai_style WHERE id = ? AND is_delete = 0 AND is_enabled = 1',
      [id]
    );

    if (styles.length === 0) {
      return error(res, '风格不存在或未启用', 404);
    }

    return success(res, styles[0]);
  } catch (err) {
    console.error('获取风格详情失败:', err);
    return error(res, '服务器错误', 500);
  }
};

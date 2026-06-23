import pool from '../config/database.js';
import { success, error, paginate } from '../utils/response.js';

// ai_style表所有可写字段（排除id、create_time、update_time、is_delete）
const STYLE_FIELDS = [
  'style_name', 'category', 'style_desc', 'positive_prompt', 'negative_prompt',
  'scene_type', 'resolution', 'aspect_ratio', 'quality_level', 'depth_of_field',
  'cinematic_composition', 'camera_angle', 'perspective_strength', 'visual_impact',
  'lighting_style', 'color_tone', 'light_intensity', 'skin_tone', 'skin_glow',
  'makeup_style', 'facial_features', 'hairstyle', 'face_angle', 'eye_style',
  'beauty_level', 'remove_dark_circles', 'face_brighten', 'eye_enlarge',
  'wind_hair', 'falling_leaves', 'foreground_blur', 'dynamic_bg_blur',
  'cloud_style', 'ground_element', 'subject_pose', 'body_composition',
  'remove_extra_hands', 'bg_style', 'grand_scene', 'negative_hands',
  'negative_blur', 'negative_low_quality', 'negative_dark_circles',
  'negative_clutter', 'negative_extra_limbs', 'expand_image', 'keep_english',
  'dynamic_speed', 'dark_overlay', 'depth_strength', 'is_enabled', 'sort_weight', 'created_by'
];

/**
 * 从请求体中提取风格字段值
 */
const extractStyleData = (body) => {
  const data = {};
  for (const field of STYLE_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }
  return data;
};

/**
 * 风格列表（分页、筛选）
 */
export const getStyleList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, category, is_enabled, scene_type, style_name } = req.query;
    const offset = (page - 1) * pageSize;

    let whereSql = 'WHERE is_delete = 0';
    const params = [];

    if (category) {
      whereSql += ' AND category = ?';
      params.push(category);
    }

    if (is_enabled !== undefined && is_enabled !== '') {
      whereSql += ' AND is_enabled = ?';
      params.push(Number(is_enabled));
    }

    if (scene_type) {
      whereSql += ' AND scene_type = ?';
      params.push(scene_type);
    }

    if (style_name) {
      whereSql += ' AND style_name LIKE ?';
      params.push(`%${style_name}%`);
    }

    // 查询总数
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM ai_style ${whereSql}`,
      params
    );
    const total = countResult[0].total;

    // 查询列表
    const [rows] = await pool.execute(
      `SELECT * FROM ai_style ${whereSql} ORDER BY sort_weight DESC, id DESC LIMIT ? OFFSET ?`,
      [...params, Number(pageSize), Number(offset)]
    );

    return success(res, paginate(rows, total, Number(page), Number(pageSize)));
  } catch (err) {
    console.error('获取风格列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 风格详情（返回全部字段）
 */
export const getStyleDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const [styles] = await pool.execute(
      'SELECT * FROM ai_style WHERE id = ? AND is_delete = 0',
      [id]
    );

    if (styles.length === 0) {
      return error(res, '风格不存在', 404);
    }

    return success(res, styles[0]);
  } catch (err) {
    console.error('获取风格详情失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 新增风格（接收全部参数字段）
 */
export const createStyle = async (req, res) => {
  try {
    const { style_name } = req.body;

    if (!style_name) {
      return error(res, '风格名称不能为空', 400);
    }

    const data = extractStyleData(req.body);
    data.created_by = req.user?.id || null;

    const fields = Object.keys(data);
    const placeholders = fields.map(() => '?').join(', ');
    const values = fields.map(f => data[f]);

    const [result] = await pool.execute(
      `INSERT INTO ai_style (${fields.join(', ')}, create_time, update_time, is_delete)
       VALUES (${placeholders}, NOW(), NOW(), 0)`,
      values
    );

    return success(res, { id: result.insertId }, '创建成功');
  } catch (err) {
    console.error('新增风格失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 编辑风格（更新全部参数字段）
 */
export const updateStyle = async (req, res) => {
  try {
    const { id } = req.params;

    // 检查风格是否存在
    const [existing] = await pool.execute(
      'SELECT id FROM ai_style WHERE id = ? AND is_delete = 0',
      [id]
    );

    if (existing.length === 0) {
      return error(res, '风格不存在', 404);
    }

    const data = extractStyleData(req.body);

    if (Object.keys(data).length === 0) {
      return error(res, '没有需要更新的字段', 400);
    }

    // 构建SET子句
    const setClauses = Object.keys(data).map(field => `${field} = ?`);
    setClauses.push('update_time = NOW()');
    const values = Object.values(data);
    values.push(id);

    const [result] = await pool.execute(
      `UPDATE ai_style SET ${setClauses.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return error(res, '更新失败', 400);
    }

    return success(res, null, '更新成功');
  } catch (err) {
    console.error('编辑风格失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 逻辑删除风格
 */
export const deleteStyle = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute(
      'UPDATE ai_style SET is_delete = 1, update_time = NOW() WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return error(res, '风格不存在', 404);
    }

    return success(res, null, '删除成功');
  } catch (err) {
    console.error('删除风格失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 启用/禁用风格
 */
export const toggleStyle = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_enabled } = req.body;

    if (is_enabled === undefined || ![0, 1].includes(is_enabled)) {
      return error(res, 'is_enabled值无效', 400);
    }

    const [result] = await pool.execute(
      'UPDATE ai_style SET is_enabled = ?, update_time = NOW() WHERE id = ? AND is_delete = 0',
      [is_enabled, id]
    );

    if (result.affectedRows === 0) {
      return error(res, '风格不存在', 404);
    }

    return success(res, null, is_enabled === 1 ? '已启用' : '已禁用');
  } catch (err) {
    console.error('切换风格状态失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 批量启用/禁用
 */
export const batchToggleStyle = async (req, res) => {
  try {
    const { ids, is_enabled } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return error(res, 'ids不能为空', 400);
    }

    if (![0, 1].includes(is_enabled)) {
      return error(res, 'is_enabled值无效', 400);
    }

    const placeholders = ids.map(() => '?').join(', ');
    const [result] = await pool.execute(
      `UPDATE ai_style SET is_enabled = ?, update_time = NOW() WHERE id IN (${placeholders}) AND is_delete = 0`,
      [is_enabled, ...ids]
    );

    return success(res, { affected: result.affectedRows }, '批量操作成功');
  } catch (err) {
    console.error('批量切换风格状态失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 批量更新排序权重
 */
export const batchUpdateSort = async (req, res) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return error(res, 'items不能为空', 400);
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      for (const item of items) {
        if (item.id && item.sort_weight !== undefined) {
          await connection.execute(
            'UPDATE ai_style SET sort_weight = ?, update_time = NOW() WHERE id = ? AND is_delete = 0',
            [item.sort_weight, item.id]
          );
        }
      }

      await connection.commit();
      return success(res, null, '排序更新成功');
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (err) {
    console.error('批量更新排序失败:', err);
    return error(res, '服务器错误', 500);
  }
};

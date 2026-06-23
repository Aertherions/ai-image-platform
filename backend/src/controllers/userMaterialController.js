import pool from '../config/database.js';
import { success, error, paginate } from '../utils/response.js';

/**
 * 公开素材列表（仅is_enabled=1，分页、筛选type/category）
 */
export const getPublicMaterials = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, material_type, category } = req.query;
    const offset = (page - 1) * pageSize;

    let whereSql = 'WHERE is_delete = 0 AND is_enabled = 1';
    const params = [];

    if (material_type !== undefined && material_type !== '') {
      whereSql += ' AND material_type = ?';
      params.push(Number(material_type));
    }

    if (category) {
      whereSql += ' AND category = ?';
      params.push(category);
    }

    // 查询总数
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM material ${whereSql}`,
      params
    );
    const total = countResult[0].total;

    // 查询列表（不返回prompt_template等敏感字段）
    const [rows] = await pool.execute(
      `SELECT id, material_name, material_type, category, preview_url, description, sort
       FROM material ${whereSql}
       ORDER BY sort ASC, id DESC LIMIT ? OFFSET ?`,
      [...params, Number(pageSize), Number(offset)]
    );

    return success(res, paginate(rows, total, Number(page), Number(pageSize)));
  } catch (err) {
    console.error('获取素材列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 素材详情
 */
export const getMaterialDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const [materials] = await pool.execute(
      'SELECT * FROM material WHERE id = ? AND is_delete = 0 AND is_enabled = 1',
      [id]
    );

    if (materials.length === 0) {
      return error(res, '素材不存在或未启用', 404);
    }

    return success(res, materials[0]);
  } catch (err) {
    console.error('获取素材详情失败:', err);
    return error(res, '服务器错误', 500);
  }
};

import pool from '../config/database.js';
import { success, error, paginate } from '../utils/response.js';

/**
 * 素材列表（分页、筛选）
 */
export const getMaterialList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, material_type, category, material_name } = req.query;
    const offset = (page - 1) * pageSize;

    let whereSql = 'WHERE is_delete = 0';
    const params = [];

    if (material_type !== undefined && material_type !== '') {
      whereSql += ' AND material_type = ?';
      params.push(Number(material_type));
    }

    if (category) {
      whereSql += ' AND category = ?';
      params.push(category);
    }

    if (material_name) {
      whereSql += ' AND material_name LIKE ?';
      params.push(`%${material_name}%`);
    }

    // 查询总数
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM material ${whereSql}`,
      params
    );
    const total = countResult[0].total;

    // 查询列表
    const [rows] = await pool.execute(
      `SELECT * FROM material ${whereSql} ORDER BY sort ASC, id DESC LIMIT ? OFFSET ?`,
      [...params, Number(pageSize), Number(offset)]
    );

    return success(res, paginate(rows, total, Number(page), Number(pageSize)));
  } catch (err) {
    console.error('获取素材列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 新增素材（含文件上传）
 */
export const createMaterial = async (req, res) => {
  try {
    const {
      material_name, material_type, category, description,
      prompt_template, sort, is_enabled
    } = req.body;

    if (!material_name || !material_type) {
      return error(res, '素材名称和类型不能为空', 400);
    }

    // 获取上传文件URL
    const preview_url = req.file ? req.file.path : null;
    const file_url = req.body.file_url || preview_url;

    const [result] = await pool.execute(
      `INSERT INTO material (material_name, material_type, category, preview_url, file_url, description, prompt_template, sort, is_enabled, create_time, update_time, is_delete)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), 0)`,
      [
        material_name, material_type, category || null, preview_url,
        file_url, description || null, prompt_template || null,
        sort || 0, is_enabled !== undefined ? is_enabled : 1
      ]
    );

    return success(res, { id: result.insertId }, '创建成功');
  } catch (err) {
    console.error('新增素材失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 编辑素材
 */
export const updateMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      material_name, material_type, category, description,
      prompt_template, sort, is_enabled, file_url
    } = req.body;

    // 检查素材是否存在
    const [existing] = await pool.execute(
      'SELECT id FROM material WHERE id = ? AND is_delete = 0',
      [id]
    );

    if (existing.length === 0) {
      return error(res, '素材不存在', 404);
    }

    // 如果有新上传的文件，使用新文件URL
    const preview_url = req.file ? req.file.path : null;
    const finalFileUrl = file_url || (preview_url ? preview_url : undefined);

    const [result] = await pool.execute(
      `UPDATE material SET
       material_name = COALESCE(?, material_name),
       material_type = COALESCE(?, material_type),
       category = COALESCE(?, category),
       preview_url = COALESCE(?, preview_url),
       file_url = COALESCE(?, file_url),
       description = COALESCE(?, description),
       prompt_template = COALESCE(?, prompt_template),
       sort = COALESCE(?, sort),
       is_enabled = COALESCE(?, is_enabled),
       update_time = NOW()
       WHERE id = ?`,
      [
        material_name || null,
        material_type !== undefined ? material_type : null,
        category !== undefined ? category : null,
        preview_url,
        finalFileUrl !== undefined ? finalFileUrl : null,
        description !== undefined ? description : null,
        prompt_template !== undefined ? prompt_template : null,
        sort !== undefined ? sort : null,
        is_enabled !== undefined ? is_enabled : null,
        id
      ]
    );

    return success(res, null, '更新成功');
  } catch (err) {
    console.error('编辑素材失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 逻辑删除素材
 */
export const deleteMaterial = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute(
      'UPDATE material SET is_delete = 1, update_time = NOW() WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return error(res, '素材不存在', 404);
    }

    return success(res, null, '删除成功');
  } catch (err) {
    console.error('删除素材失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 启用/禁用素材
 */
export const toggleMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_enabled } = req.body;

    if (is_enabled === undefined || ![0, 1].includes(is_enabled)) {
      return error(res, 'is_enabled值无效', 400);
    }

    const [result] = await pool.execute(
      'UPDATE material SET is_enabled = ?, update_time = NOW() WHERE id = ? AND is_delete = 0',
      [is_enabled, id]
    );

    if (result.affectedRows === 0) {
      return error(res, '素材不存在', 404);
    }

    return success(res, null, is_enabled === 1 ? '已启用' : '已禁用');
  } catch (err) {
    console.error('切换素材状态失败:', err);
    return error(res, '服务器错误', 500);
  }
};

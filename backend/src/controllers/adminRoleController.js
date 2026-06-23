import pool from '../config/database.js';
import { success, error } from '../utils/response.js';

/**
 * 角色列表
 */
export const getRoleList = async (req, res) => {
  try {
    const [roles] = await pool.execute(
      'SELECT * FROM role WHERE is_delete = 0 ORDER BY sort ASC, id ASC'
    );
    return success(res, roles);
  } catch (err) {
    console.error('获取角色列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 新增角色
 */
export const createRole = async (req, res) => {
  try {
    const { role_name, role_key, description, sort, status } = req.body;

    if (!role_name || !role_key) {
      return error(res, '角色名称和角色标识不能为空', 400);
    }

    // 检查角色标识是否重复
    const [existing] = await pool.execute(
      'SELECT id FROM role WHERE role_key = ? AND is_delete = 0',
      [role_key]
    );

    if (existing.length > 0) {
      return error(res, '角色标识已存在', 400);
    }

    const [result] = await pool.execute(
      `INSERT INTO role (role_name, role_key, description, sort, status, create_time, update_time, is_delete)
       VALUES (?, ?, ?, ?, ?, NOW(), NOW(), 0)`,
      [role_name, role_key, description || '', sort || 0, status !== undefined ? status : 1]
    );

    return success(res, { id: result.insertId }, '创建成功');
  } catch (err) {
    console.error('新增角色失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 编辑角色
 */
export const updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role_name, role_key, description, sort, status } = req.body;

    // 检查角色标识是否与其他角色重复
    if (role_key) {
      const [existing] = await pool.execute(
        'SELECT id FROM role WHERE role_key = ? AND id != ? AND is_delete = 0',
        [role_key, id]
      );

      if (existing.length > 0) {
        return error(res, '角色标识已存在', 400);
      }
    }

    const [result] = await pool.execute(
      `UPDATE role SET role_name = COALESCE(?, role_name), role_key = COALESCE(?, role_key),
       description = COALESCE(?, description), sort = COALESCE(?, sort),
       status = COALESCE(?, status), update_time = NOW()
       WHERE id = ? AND is_delete = 0`,
      [role_name || null, role_key || null, description !== undefined ? description : null, sort !== undefined ? sort : null, status !== undefined ? status : null, id]
    );

    if (result.affectedRows === 0) {
      return error(res, '角色不存在', 404);
    }

    return success(res, null, '更新成功');
  } catch (err) {
    console.error('编辑角色失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 删除角色
 */
export const deleteRole = async (req, res) => {
  try {
    const { id } = req.params;

    // 检查是否有管理员使用此角色
    const [admins] = await pool.execute(
      'SELECT COUNT(*) as count FROM admin WHERE role_id = ? AND is_delete = 0',
      [id]
    );

    if (admins[0].count > 0) {
      return error(res, '该角色下存在管理员，无法删除', 400);
    }

    const [result] = await pool.execute(
      'UPDATE role SET is_delete = 1, update_time = NOW() WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return error(res, '角色不存在', 404);
    }

    return success(res, null, '删除成功');
  } catch (err) {
    console.error('删除角色失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 分配角色菜单权限（先删后插）
 */
export const assignRoleMenus = async (req, res) => {
  try {
    const { id } = req.params;
    const { menu_ids } = req.body;

    if (!Array.isArray(menu_ids)) {
      return error(res, 'menu_ids必须为数组', 400);
    }

    // 使用事务
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 先删除该角色的所有菜单权限
      await connection.execute('DELETE FROM role_menu WHERE role_id = ?', [id]);

      // 批量插入新的菜单权限
      if (menu_ids.length > 0) {
        const values = menu_ids.map(menuId => [id, menuId]);
        const placeholders = values.map(() => '(?, ?)').join(', ');
        const flatValues = values.flat();

        await connection.execute(
          `INSERT INTO role_menu (role_id, menu_id) VALUES ${placeholders}`,
          flatValues
        );
      }

      await connection.commit();
      return success(res, null, '菜单权限分配成功');
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (err) {
    console.error('分配角色菜单权限失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 获取角色已有菜单权限
 */
export const getRoleMenus = async (req, res) => {
  try {
    const { id } = req.params;

    const [menus] = await pool.execute(
      `SELECT m.id FROM menu m
       INNER JOIN role_menu rm ON m.id = rm.menu_id
       WHERE rm.role_id = ? AND m.is_delete = 0`,
      [id]
    );

    const menuIds = menus.map(m => m.id);
    return success(res, menuIds);
  } catch (err) {
    console.error('获取角色菜单权限失败:', err);
    return error(res, '服务器错误', 500);
  }
};

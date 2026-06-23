import pool from '../config/database.js';
import { success, error } from '../utils/response.js';

/**
 * 递归构建树形结构
 */
const buildTree = (items, parentId = 0) => {
  const tree = [];
  for (const item of items) {
    if (item.parent_id === parentId) {
      const children = buildTree(items, item.id);
      const node = { ...item };
      if (children.length > 0) {
        node.children = children;
      }
      tree.push(node);
    }
  }
  return tree;
};

/**
 * 菜单树形列表
 */
export const getMenuTree = async (req, res) => {
  try {
    const [menus] = await pool.execute(
      'SELECT * FROM menu WHERE is_delete = 0 ORDER BY sort ASC, id ASC'
    );

    const tree = buildTree(menus, 0);
    return success(res, tree);
  } catch (err) {
    console.error('获取菜单树失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 新增菜单
 */
export const createMenu = async (req, res) => {
  try {
    const {
      parent_id, menu_name, menu_type, path, component, icon,
      permission_key, sort, visible, status
    } = req.body;

    if (!menu_name) {
      return error(res, '菜单名称不能为空', 400);
    }

    const [result] = await pool.execute(
      `INSERT INTO menu (parent_id, menu_name, menu_type, path, component, icon, permission_key, sort, visible, status, create_time, update_time, is_delete)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), 0)`,
      [
        parent_id || 0, menu_name, menu_type || 0, path || null, component || null,
        icon || null, permission_key || null, sort || 0,
        visible !== undefined ? visible : 1, status !== undefined ? status : 1
      ]
    );

    return success(res, { id: result.insertId }, '创建成功');
  } catch (err) {
    console.error('新增菜单失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 编辑菜单
 */
export const updateMenu = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      parent_id, menu_name, menu_type, path, component, icon,
      permission_key, sort, visible, status
    } = req.body;

    const [result] = await pool.execute(
      `UPDATE menu SET
       parent_id = COALESCE(?, parent_id),
       menu_name = COALESCE(?, menu_name),
       menu_type = COALESCE(?, menu_type),
       path = COALESCE(?, path),
       component = COALESCE(?, component),
       icon = COALESCE(?, icon),
       permission_key = COALESCE(?, permission_key),
       sort = COALESCE(?, sort),
       visible = COALESCE(?, visible),
       status = COALESCE(?, status),
       update_time = NOW()
       WHERE id = ? AND is_delete = 0`,
      [
        parent_id !== undefined ? parent_id : null,
        menu_name || null,
        menu_type !== undefined ? menu_type : null,
        path !== undefined ? path : null,
        component !== undefined ? component : null,
        icon !== undefined ? icon : null,
        permission_key !== undefined ? permission_key : null,
        sort !== undefined ? sort : null,
        visible !== undefined ? visible : null,
        status !== undefined ? status : null,
        id
      ]
    );

    if (result.affectedRows === 0) {
      return error(res, '菜单不存在', 404);
    }

    return success(res, null, '更新成功');
  } catch (err) {
    console.error('编辑菜单失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 删除菜单（检查子菜单）
 */
export const deleteMenu = async (req, res) => {
  try {
    const { id } = req.params;

    // 检查是否有子菜单
    const [children] = await pool.execute(
      'SELECT COUNT(*) as count FROM menu WHERE parent_id = ? AND is_delete = 0',
      [id]
    );

    if (children[0].count > 0) {
      return error(res, '存在子菜单，无法删除', 400);
    }

    const [result] = await pool.execute(
      'UPDATE menu SET is_delete = 1, update_time = NOW() WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return error(res, '菜单不存在', 404);
    }

    return success(res, null, '删除成功');
  } catch (err) {
    console.error('删除菜单失败:', err);
    return error(res, '服务器错误', 500);
  }
};

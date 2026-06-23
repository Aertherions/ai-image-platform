import pool from '../config/database.js';
import { success, error } from '../utils/response.js';

/**
 * 获取所有配置
 */
export const getAllConfigs = async (req, res) => {
  try {
    const [configs] = await pool.execute(
      'SELECT * FROM system_config WHERE is_delete = 0 ORDER BY id ASC'
    );

    // 转换为key-value对象格式
    const configMap = {};
    for (const config of configs) {
      configMap[config.config_key] = config.config_value;
    }

    return success(res, configMap);
  } catch (err) {
    console.error('获取配置列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 批量更新配置（接收{key: value}对象）
 */
export const batchUpdateConfigs = async (req, res) => {
  try {
    const configs = req.body;

    if (!configs || typeof configs !== 'object' || Array.isArray(configs)) {
      return error(res, '参数格式错误，需要{key: value}对象', 400);
    }

    const entries = Object.entries(configs);
    if (entries.length === 0) {
      return error(res, '没有需要更新的配置', 400);
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      for (const [key, value] of entries) {
        // 先尝试更新，如果不存在则插入
        const [updateResult] = await connection.execute(
          'UPDATE system_config SET config_value = ?, update_time = NOW() WHERE config_key = ? AND is_delete = 0',
          [String(value), key]
        );

        if (updateResult.affectedRows === 0) {
          await connection.execute(
            `INSERT INTO system_config (config_key, config_value, create_time, update_time, is_delete)
             VALUES (?, ?, NOW(), NOW(), 0)`,
            [key, String(value)]
          );
        }
      }

      await connection.commit();
      return success(res, null, '配置更新成功');
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (err) {
    console.error('批量更新配置失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 获取单个配置
 */
export const getConfigByKey = async (req, res) => {
  try {
    const { key } = req.params;

    const [configs] = await pool.execute(
      'SELECT * FROM system_config WHERE config_key = ? AND is_delete = 0',
      [key]
    );

    if (configs.length === 0) {
      return error(res, '配置不存在', 404);
    }

    return success(res, configs[0]);
  } catch (err) {
    console.error('获取配置失败:', err);
    return error(res, '服务器错误', 500);
  }
};

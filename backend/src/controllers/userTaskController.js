import pool from '../config/database.js';
import { success, error, paginate } from '../utils/response.js';
import { generateImage } from '../utils/aiService.js';

/**
 * 提交生成任务
 * 检查用户点数、每日限额、获取风格参数、组装完整提示词、调用AI服务、扣减点数、创建任务记录
 */
export const createTask = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const userId = req.user.id;
    const { style_id, custom_prompt, task_type = 1 } = req.body;

    if (!style_id) {
      return error(res, '风格ID不能为空', 400);
    }

    await connection.beginTransaction();

    // 1. 查询用户信息（加锁防并发）
    const [users] = await connection.execute(
      'SELECT * FROM user WHERE id = ? AND is_delete = 0 FOR UPDATE',
      [userId]
    );

    if (users.length === 0) {
      await connection.rollback();
      return error(res, '用户不存在', 404);
    }

    const user = users[0];

    // 2. 检查每日限额
    const [todayTasks] = await connection.execute(
      'SELECT COUNT(*) as count FROM ai_task WHERE user_id = ? AND DATE(create_time) = CURDATE() AND is_delete = 0',
      [userId]
    );

    if (todayTasks[0].count >= user.daily_upload_limit) {
      await connection.rollback();
      return error(res, '今日生成次数已达上限', 400);
    }

    // 3. 查询风格参数
    const [styles] = await connection.execute(
      'SELECT * FROM ai_style WHERE id = ? AND is_delete = 0 AND is_enabled = 1',
      [style_id]
    );

    if (styles.length === 0) {
      await connection.rollback();
      return error(res, '风格不存在或未启用', 404);
    }

    const style = styles[0];

    // 4. 组装完整提示词
    let fullPrompt = style.positive_prompt || '';
    if (custom_prompt) {
      fullPrompt += ', ' + custom_prompt;
    }

    const negativePrompt = style.negative_prompt || '';

    // 5. 计算消耗点数
    const pointsCost = task_type === 2 ? 5 : 2; // 视频消耗更多点数

    // 6. 检查用户点数
    if (user.points < pointsCost) {
      await connection.rollback();
      return error(res, '点数不足，请先充值', 400);
    }

    // 7. 创建任务记录
    const [taskResult] = await connection.execute(
      `INSERT INTO ai_task (user_id, style_id, task_type, custom_prompt, full_prompt, task_status, points_cost, priority, create_time, update_time, is_delete)
       VALUES (?, ?, ?, ?, ?, 0, ?, 0, NOW(), NOW(), 0)`,
      [userId, style_id, task_type, custom_prompt || null, fullPrompt, pointsCost]
    );

    const taskId = taskResult.insertId;

    // 8. 扣减用户点数
    await connection.execute(
      'UPDATE user SET points = points - ? WHERE id = ?',
      [pointsCost, userId]
    );

    // 9. 更新任务状态为生成中
    await connection.execute(
      'UPDATE ai_task SET task_status = 1, update_time = NOW() WHERE id = ?',
      [taskId]
    );

    await connection.commit();

    // 10. 异步调用AI服务（不阻塞响应）
    try {
      const aiResult = await generateImage({
        taskId,
        prompt: fullPrompt,
        negativePrompt,
        style,
        taskType: task_type
      });

      // 更新任务结果
      if (aiResult && aiResult.success) {
        await pool.execute(
          `UPDATE ai_task SET task_status = 2, result_url = ?, generation_time = ?, update_time = NOW() WHERE id = ?`,
          [aiResult.url, aiResult.generationTime || null, taskId]
        );
      } else {
        await pool.execute(
          `UPDATE ai_task SET task_status = 3, fail_log = ?, update_time = NOW() WHERE id = ?`,
          [aiResult?.error || '生成失败', taskId]
        );
      }
    } catch (aiErr) {
      console.error('AI服务调用失败:', aiErr);
      await pool.execute(
        `UPDATE ai_task SET task_status = 3, fail_log = ?, update_time = NOW() WHERE id = ?`,
        [aiErr.message || 'AI服务异常', taskId]
      );
    }

    return success(res, {
      task_id: taskId,
      points_cost: pointsCost,
      points_remaining: user.points - pointsCost
    }, '任务提交成功');
  } catch (err) {
    await connection.rollback();
    console.error('创建任务失败:', err);
    return error(res, '服务器错误', 500);
  } finally {
    connection.release();
  }
};

/**
 * 我的任务列表（分页）
 */
export const getMyTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, pageSize = 10, task_status, task_type } = req.query;
    const offset = (page - 1) * pageSize;

    let whereSql = 'WHERE t.user_id = ? AND t.is_delete = 0';
    const params = [userId];

    if (task_status !== undefined && task_status !== '') {
      whereSql += ' AND t.task_status = ?';
      params.push(Number(task_status));
    }

    if (task_type !== undefined && task_type !== '') {
      whereSql += ' AND t.task_type = ?';
      params.push(Number(task_type));
    }

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM ai_task t ${whereSql}`,
      params
    );
    const total = countResult[0].total;

    const [rows] = await pool.execute(
      `SELECT t.*, s.style_name, s.category
       FROM ai_task t
       LEFT JOIN ai_style s ON t.style_id = s.id
       ${whereSql} ORDER BY t.id DESC LIMIT ? OFFSET ?`,
      [...params, Number(pageSize), Number(offset)]
    );

    return success(res, paginate(rows, total, Number(page), Number(pageSize)));
  } catch (err) {
    console.error('获取任务列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 任务详情（含状态和结果）
 */
export const getTaskDetail = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const [tasks] = await pool.execute(
      `SELECT t.*, s.style_name, s.category, s.resolution, s.aspect_ratio
       FROM ai_task t
       LEFT JOIN ai_style s ON t.style_id = s.id
       WHERE t.id = ? AND t.user_id = ? AND t.is_delete = 0`,
      [id, userId]
    );

    if (tasks.length === 0) {
      return error(res, '任务不存在', 404);
    }

    return success(res, tasks[0]);
  } catch (err) {
    console.error('获取任务详情失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 取消任务
 */
export const cancelTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // 查询任务
    const [tasks] = await pool.execute(
      'SELECT * FROM ai_task WHERE id = ? AND user_id = ? AND is_delete = 0',
      [id, userId]
    );

    if (tasks.length === 0) {
      return error(res, '任务不存在', 404);
    }

    const task = tasks[0];

    // 只有待处理和生成中的任务可以取消
    if (task.task_status !== 0 && task.task_status !== 1) {
      return error(res, '当前状态无法取消', 400);
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 更新任务状态为失败（取消）
      await connection.execute(
        'UPDATE ai_task SET task_status = 3, fail_log = ?, update_time = NOW() WHERE id = ?',
        ['用户取消任务', id]
      );

      // 退还点数
      if (task.points_cost > 0) {
        await connection.execute(
          'UPDATE user SET points = points + ? WHERE id = ?',
          [task.points_cost, userId]
        );
      }

      await connection.commit();
      return success(res, null, '任务已取消，点数已退还');
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (err) {
    console.error('取消任务失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 重试失败任务
 */
export const retryTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // 查询任务
    const [tasks] = await pool.execute(
      'SELECT * FROM ai_task WHERE id = ? AND user_id = ? AND is_delete = 0',
      [id, userId]
    );

    if (tasks.length === 0) {
      return error(res, '任务不存在', 404);
    }

    const task = tasks[0];

    // 只有失败的任务可以重试
    if (task.task_status !== 3) {
      return error(res, '只有失败的任务才能重试', 400);
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 检查用户点数
      const [users] = await connection.execute(
        'SELECT points FROM user WHERE id = ? FOR UPDATE',
        [userId]
      );

      if (users[0].points < task.points_cost) {
        await connection.rollback();
        return error(res, '点数不足，请先充值', 400);
      }

      // 扣减点数
      await connection.execute(
        'UPDATE user SET points = points - ? WHERE id = ?',
        [task.points_cost, userId]
      );

      // 重置任务状态
      await connection.execute(
        `UPDATE ai_task SET task_status = 1, fail_log = NULL, result_url = NULL,
         update_time = NOW() WHERE id = ?`,
        [id]
      );

      await connection.commit();

      // 异步调用AI服务
      try {
        const [styles] = await pool.execute(
          'SELECT * FROM ai_style WHERE id = ? AND is_delete = 0',
          [task.style_id]
        );

        const style = styles[0] || {};
        const aiResult = await generateImage({
          taskId: id,
          prompt: task.full_prompt,
          negativePrompt: style.negative_prompt || '',
          style,
          taskType: task.task_type
        });

        if (aiResult && aiResult.success) {
          await pool.execute(
            `UPDATE ai_task SET task_status = 2, result_url = ?, generation_time = ?, update_time = NOW() WHERE id = ?`,
            [aiResult.url, aiResult.generationTime || null, id]
          );
        } else {
          await pool.execute(
            `UPDATE ai_task SET task_status = 3, fail_log = ?, update_time = NOW() WHERE id = ?`,
            [aiResult?.error || '生成失败', id]
          );
        }
      } catch (aiErr) {
        console.error('AI服务调用失败:', aiErr);
        await pool.execute(
          `UPDATE ai_task SET task_status = 3, fail_log = ?, update_time = NOW() WHERE id = ?`,
          [aiErr.message || 'AI服务异常', id]
        );
      }

      return success(res, {
        points_cost: task.points_cost,
        points_remaining: users[0].points - task.points_cost
      }, '任务已重新提交');
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (err) {
    console.error('重试任务失败:', err);
    return error(res, '服务器错误', 500);
  }
};

import pool from '../config/database.js';
import { success, error, paginate } from '../utils/response.js';
import { generateOrderNo } from '../utils/encryption.js';

/**
 * 获取充值套餐列表（从system_config读取）
 */
export const getPackages = async (req, res) => {
  try {
    const [configs] = await pool.execute(
      "SELECT config_value FROM system_config WHERE config_key = 'recharge_packages' AND is_delete = 0"
    );

    if (configs.length === 0) {
      // 返回默认套餐
      return success(res, [
        { id: 'basic', name: '基础套餐', amount: 9.9, points: 100, bonus_points: 0, vip_days: 0 },
        { id: 'standard', name: '标准套餐', amount: 29.9, points: 350, bonus_points: 50, vip_days: 30 },
        { id: 'premium', name: '高级套餐', amount: 99.9, points: 1500, bonus_points: 300, vip_days: 90 }
      ]);
    }

    try {
      const packages = JSON.parse(configs[0].config_value);
      return success(res, packages);
    } catch (parseErr) {
      console.error('解析套餐配置失败:', parseErr);
      return error(res, '套餐配置格式错误', 500);
    }
  } catch (err) {
    console.error('获取套餐列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 创建充值订单
 */
export const createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { package_type, pay_channel = 'wechat' } = req.body;

    if (!package_type) {
      return error(res, '套餐类型不能为空', 400);
    }

    // 获取套餐信息
    const [configs] = await pool.execute(
      "SELECT config_value FROM system_config WHERE config_key = 'recharge_packages' AND is_delete = 0"
    );

    let packages = [];
    if (configs.length > 0) {
      try {
        packages = JSON.parse(configs[0].config_value);
      } catch (e) {
        console.error('解析套餐配置失败:', e);
      }
    }

    // 如果配置为空，使用默认套餐
    if (packages.length === 0) {
      packages = [
        { id: 'basic', name: '基础套餐', amount: 9.9, points: 100, bonus_points: 0, vip_days: 0 },
        { id: 'standard', name: '标准套餐', amount: 29.9, points: 350, bonus_points: 50, vip_days: 30 },
        { id: 'premium', name: '高级套餐', amount: 99.9, points: 1500, bonus_points: 300, vip_days: 90 }
      ];
    }

    const pkg = packages.find(p => p.id === package_type);
    if (!pkg) {
      return error(res, '套餐不存在', 400);
    }

    // 生成订单号
    const orderNo = generateOrderNo();

    // 设置过期时间（30分钟）
    const expireTime = new Date(Date.now() + 30 * 60 * 1000);

    const [result] = await pool.execute(
      `INSERT INTO pay_order (order_no, user_id, package_type, amount, pay_channel, pay_status, points_granted, bonus_points, expire_time, remark, create_time, update_time, is_delete)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, NOW(), NOW(), 0)`,
      [
        orderNo, userId, package_type, pkg.amount, pay_channel,
        pkg.points, pkg.bonus_points || 0, expireTime,
        `购买${pkg.name}`
      ]
    );

    return success(res, {
      id: result.insertId,
      order_no: orderNo,
      amount: pkg.amount,
      expire_time: expireTime
    }, '订单创建成功');
  } catch (err) {
    console.error('创建订单失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 模拟支付成功
 * 更新pay_status、增加用户点数、设置VIP到期时间
 */
export const payOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { pay_channel = 'wechat' } = req.body;

    // 查询订单
    const [orders] = await pool.execute(
      'SELECT * FROM pay_order WHERE id = ? AND user_id = ? AND is_delete = 0',
      [id, userId]
    );

    if (orders.length === 0) {
      return error(res, '订单不存在', 404);
    }

    const order = orders[0];

    if (order.pay_status !== 0) {
      return error(res, '订单状态异常', 400);
    }

    // 检查订单是否过期
    if (new Date(order.expire_time) < new Date()) {
      await pool.execute(
        'UPDATE pay_order SET pay_status = 2, remark = ?, update_time = NOW() WHERE id = ?',
        ['订单已过期', id]
      );
      return error(res, '订单已过期', 400);
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 更新订单状态为已支付
      await connection.execute(
        'UPDATE pay_order SET pay_status = 1, pay_channel = ?, pay_time = NOW(), update_time = NOW() WHERE id = ?',
        [pay_channel, id]
      );

      // 增加用户点数
      const totalPoints = (order.points_granted || 0) + (order.bonus_points || 0);
      if (totalPoints > 0) {
        await connection.execute(
          'UPDATE user SET points = points + ? WHERE id = ?',
          [totalPoints, userId]
        );
      }

      // 获取套餐VIP天数，设置VIP到期时间
      const [configs] = await connection.execute(
        "SELECT config_value FROM system_config WHERE config_key = 'recharge_packages' AND is_delete = 0"
      );

      let packages = [];
      if (configs.length > 0) {
        try {
          packages = JSON.parse(configs[0].config_value);
        } catch (e) { /* ignore */ }
      }

      if (packages.length === 0) {
        packages = [
          { id: 'basic', name: '基础套餐', amount: 9.9, points: 100, bonus_points: 0, vip_days: 0 },
          { id: 'standard', name: '标准套餐', amount: 29.9, points: 350, bonus_points: 50, vip_days: 30 },
          { id: 'premium', name: '高级套餐', amount: 99.9, points: 1500, bonus_points: 300, vip_days: 90 }
        ];
      }

      const pkg = packages.find(p => p.id === order.package_type);
      if (pkg && pkg.vip_days > 0) {
        // 获取当前VIP到期时间，如果已过期则从当前时间开始计算
        const [userRows] = await connection.execute(
          'SELECT vip_expire_time FROM user WHERE id = ?',
          [userId]
        );

        let baseTime = new Date();
        if (userRows[0].vip_expire_time && new Date(userRows[0].vip_expire_time) > baseTime) {
          baseTime = new Date(userRows[0].vip_expire_time);
        }

        const vipExpireTime = new Date(baseTime.getTime() + pkg.vip_days * 24 * 60 * 60 * 1000);

        // 设置VIP等级（根据套餐设置）
        let vipLevel = 1;
        if (order.package_type === 'premium') vipLevel = 3;
        else if (order.package_type === 'standard') vipLevel = 2;

        await connection.execute(
          'UPDATE user SET vip_level = ?, vip_expire_time = ? WHERE id = ?',
          [vipLevel, vipExpireTime, userId]
        );
      }

      await connection.commit();
      return success(res, null, '支付成功');
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (err) {
    console.error('支付处理失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 我的订单列表
 */
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, pageSize = 10, pay_status } = req.query;
    const offset = (page - 1) * pageSize;

    let whereSql = 'WHERE user_id = ? AND is_delete = 0';
    const params = [userId];

    if (pay_status !== undefined && pay_status !== '') {
      whereSql += ' AND pay_status = ?';
      params.push(Number(pay_status));
    }

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM pay_order ${whereSql}`,
      params
    );
    const total = countResult[0].total;

    const [rows] = await pool.execute(
      `SELECT * FROM pay_order ${whereSql} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, Number(pageSize), Number(offset)]
    );

    return success(res, paginate(rows, total, Number(page), Number(pageSize)));
  } catch (err) {
    console.error('获取订单列表失败:', err);
    return error(res, '服务器错误', 500);
  }
};

/**
 * 订单详情
 */
export const getOrderDetail = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const [orders] = await pool.execute(
      'SELECT * FROM pay_order WHERE id = ? AND user_id = ? AND is_delete = 0',
      [id, userId]
    );

    if (orders.length === 0) {
      return error(res, '订单不存在', 404);
    }

    return success(res, orders[0]);
  } catch (err) {
    console.error('获取订单详情失败:', err);
    return error(res, '服务器错误', 500);
  }
};

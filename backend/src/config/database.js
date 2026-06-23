/**
 * 数据库连接池配置
 * 使用 mysql2/promise 创建连接池，支持连接错误处理和自动重连
 */
import mysql from 'mysql2/promise';
import config from './index.js';

// 创建数据库连接池
const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  // 连接池配置
  waitForConnections: true,       // 无可用连接时等待
  connectionLimit: 10,            // 最大连接数
  queueLimit: 0,                  // 连接队列无限制
  enableKeepAlive: true,          // 启用 TCP Keep-Alive，防止连接超时断开
  keepAliveInitialDelay: 10000,   // Keep-Alive 初始延迟（毫秒）
  // 字符集配置
  charset: 'utf8mb4',
  // 时区配置
  timezone: '+08:00',
});

/**
 * 监听连接池连接错误事件
 * 当连接池中的某个连接发生错误时触发
 */
pool.on('connection', (connection) => {
  console.log('[DB] 新连接已建立，连接ID:', connection.threadId);
});

/**
 * 连接错误处理
 * 捕获连接池级别的错误（如连接断开、网络异常等）
 */
pool.on('error', (err) => {
  console.error('[DB] 连接池错误:', err.message);

  // 如果是连接断开类错误，记录日志
  // mysql2 连接池会自动管理重连，无需手动处理
  if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    console.error('[DB] 连接丢失，连接池将自动重建连接');
  } else if (err.code === 'ECONNREFUSED') {
    console.error('[DB] 数据库连接被拒绝，请检查数据库服务是否启动');
  } else if (err.code === 'ER_ACCESS_DENIED_ERROR') {
    console.error('[DB] 数据库访问被拒绝，请检查用户名和密码');
  }
});

/**
 * 测试数据库连接是否正常
 * 应用启动时调用，确保数据库可用
 */
export async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('[DB] 数据库连接测试成功');
    connection.release();
    return true;
  } catch (err) {
    console.error('[DB] 数据库连接测试失败:', err.message);
    return false;
  }
}

export default pool;

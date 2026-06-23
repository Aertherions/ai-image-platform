/**
 * 统一响应工具模块
 * 封装标准的 API 响应格式，确保所有接口返回一致的数据结构
 *
 * 响应格式:
 * {
 *   code: number,     // 状态码，200 表示成功
 *   message: string,  // 响应消息
 *   data: any         // 响应数据
 * }
 */

/**
 * 成功响应
 * @param {Object} res - Express response 对象
 * @param {any} data - 响应数据
 * @param {string} message - 响应消息
 * @param {number} code - HTTP 状态码，默认 200
 */
export const success = (res, data = null, message = '操作成功', code = 200) => {
  return res.status(code).json({
    code,
    message,
    data,
  });
};

/**
 * 错误响应
 * @param {Object} res - Express response 对象
 * @param {string} message - 错误消息
 * @param {number} code - HTTP 状态码，默认 400
 * @param {any} data - 附加错误数据（可选）
 */
export const error = (res, message = '操作失败', code = 400, data = null) => {
  return res.status(code).json({
    code,
    message,
    data,
  });
};

/**
 * 分页响应
 * @param {Object} res - Express response 对象
 * @param {Array} list - 当前页数据列表
 * @param {number} total - 总记录数
 * @param {number} page - 当前页码
 * @param {number} pageSize - 每页条数
 */
export const paginate = (res, list, total, page, pageSize) => {
  const totalPages = Math.ceil(total / pageSize);

  return res.status(200).json({
    code: 200,
    message: '查询成功',
    data: {
      list,
      pagination: {
        total,           // 总记录数
        page,            // 当前页码
        pageSize,        // 每页条数
        totalPages,      // 总页数
        hasNext: page < totalPages,   // 是否有下一页
        hasPrev: page > 1,            // 是否有上一页
      },
    },
  });
};

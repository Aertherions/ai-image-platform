/**
 * AI 绘图 API 调用封装模块
 * 封装与 AI 绘图服务的交互逻辑，包含重试机制和错误处理
 */
import config from '../config/index.js';

// 最大重试次数
const MAX_RETRIES = 3;
// 重试间隔（毫秒）
const RETRY_DELAY = 2000;

/**
 * 延迟函数
 * @param {number} ms - 延迟毫秒数
 */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 通用 HTTP 请求封装
 * 使用原生 fetch 发起请求，避免额外依赖
 * @param {string} url - 请求地址
 * @param {Object} options - 请求配置
 * @param {number} retries - 剩余重试次数
 * @returns {Promise<Object>} 响应数据
 */
async function httpRequest(url, options, retries = MAX_RETRIES) {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      // 设置请求超时（通过 AbortController）
      signal: AbortSignal.timeout(120000), // 120秒超时
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`AI API 请求失败 [${response.status}]: ${errorBody}`);
    }

    const data = await response.json();
    return data;
  } catch (err) {
    // 如果是超时或网络错误，进行重试
    if (retries > 0 && (err.name === 'AbortError' || err.message.includes('fetch'))) {
      console.warn(`[AI Service] 请求失败，${RETRY_DELAY / 1000}秒后重试（剩余${retries}次）: ${err.message}`);
      await sleep(RETRY_DELAY);
      return httpRequest(url, options, retries - 1);
    }
    throw err;
  }
}

/**
 * generateImage - 调用 AI 绘图 API 生成图片
 *
 * @param {Object} params - 绘图参数
 * @param {string} params.prompt - 正向提示词（描述想要生成的内容）
 * @param {string} [params.negative_prompt] - 反向提示词（描述不想出现的内容）
 * @param {string} [params.resolution] - 图片分辨率，如 "1024x1024"
 * @param {number} [params.num_images] - 生成图片数量，默认 1
 * @param {number} [params.steps] - 推理步数
 * @param {number} [params.cfg_scale] - CFG 引导系数
 * @param {string} [params.seed] - 随机种子
 * @param {string} [params.style] - 风格预设
 * @returns {Promise<Object>} 生成结果，包含图片 URL 等信息
 *
 * 返回示例:
 * {
 *   success: true,
 *   data: {
 *     taskId: "xxx",
 *     images: [{ url: "https://..." }]
 *   }
 * }
 */
export async function generateImage(params) {
  const { apiUrl, apiKey, modelName } = config.ai;

  if (!apiUrl || !apiKey) {
    throw new Error('AI API 配置不完整，请检查环境变量 AI_API_URL 和 AI_API_KEY');
  }

  // 构建请求体
  const requestBody = {
    model: modelName,
    prompt: params.prompt,
    negative_prompt: params.negative_prompt || '',
    resolution: params.resolution || '1024x1024',
    num_images: params.num_images || 1,
  };

  // 可选参数，有值才传入
  if (params.steps) requestBody.steps = params.steps;
  if (params.cfg_scale) requestBody.cfg_scale = params.cfg_scale;
  if (params.seed) requestBody.seed = params.seed;
  if (params.style) requestBody.style = params.style;

  console.log(`[AI Service] 发起绘图请求，模型: ${modelName}，分辨率: ${requestBody.resolution}`);

  const result = await httpRequest(apiUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(requestBody),
  });

  console.log('[AI Service] 绘图请求完成');

  return {
    success: true,
    data: result,
  };
}

/**
 * activateWorldPrompt - World 激活工具自动填入提示词逻辑
 *
 * 调用 World API 获取智能提示词建议，用于辅助用户生成图片
 *
 * @param {Object} params - 参数
 * @param {string} params.input - 用户输入的原始描述
 * @param {string} [params.style] - 当前选择的风格
 * @param {string} [params.language] - 语言，默认 zh
 * @returns {Promise<Object>} 包含优化后的提示词
 *
 * 返回示例:
 * {
 *   success: true,
 *   data: {
 *     prompt: "优化后的英文提示词",
 *     negative_prompt: "建议的反向提示词",
 *     suggestions: ["建议1", "建议2"]
 *   }
 * }
 */
export async function activateWorldPrompt(params) {
  const { apiKey } = config.world;

  if (!apiKey) {
    throw new Error('World API 配置不完整，请检查环境变量 WORLD_API_KEY');
  }

  // World API 端点（基于 AI API URL 拼接）
  const worldApiUrl = config.ai.apiUrl
    ? `${config.ai.apiUrl.replace(/\/[^/]*$/, '')}/world/prompt`
    : '';

  if (!worldApiUrl) {
    throw new Error('World API 地址无法确定，请检查 AI_API_URL 配置');
  }

  const requestBody = {
    input: params.input,
    style: params.style || '',
    language: params.language || 'zh',
  };

  console.log('[World Service] 发起提示词激活请求');

  const result = await httpRequest(worldApiUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(requestBody),
  });

  console.log('[World Service] 提示词激活完成');

  return {
    success: true,
    data: result,
  };
}

/**
 * queryTaskStatus - 查询异步绘图任务状态
 * 部分 AI 服务采用异步模式，提交任务后返回 taskId，需轮询查询结果
 *
 * @param {string} taskId - 任务 ID
 * @returns {Promise<Object>} 任务状态和结果
 */
export async function queryTaskStatus(taskId) {
  const { apiUrl, apiKey } = config.ai;

  if (!apiUrl || !apiKey) {
    throw new Error('AI API 配置不完整');
  }

  // 查询状态的 URL（基于 API URL 拼接）
  const statusUrl = `${apiUrl.replace(/\/[^/]*$/, '')}/task/${taskId}`;

  const result = await httpRequest(statusUrl, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });

  return {
    success: true,
    data: result,
  };
}

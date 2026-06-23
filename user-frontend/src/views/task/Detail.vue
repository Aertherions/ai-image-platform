<template>
  <div class="task-detail-page">
    <div class="container">
      <!-- 面包屑 -->
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/works' }">我的作品</el-breadcrumb-item>
        <el-breadcrumb-item>任务详情</el-breadcrumb-item>
      </el-breadcrumb>

      <!-- 任务信息卡片 -->
      <div class="task-info-card">
        <div class="task-info-header">
          <h2 class="task-title">
            <el-icon :size="20"><VideoPlay /></el-icon>
            任务 #{{ taskInfo.id || route.params.id }}
          </h2>
          <el-tag :type="statusType" size="large">{{ statusText }}</el-tag>
        </div>
        <div class="task-meta">
          <div class="meta-item">
            <span class="meta-label">风格</span>
            <span class="meta-value">{{ taskInfo.styleName || '-' }}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">类型</span>
            <span class="meta-value">{{ taskInfo.generateType === 'video' ? '短视频' : '图片' }}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">提交时间</span>
            <span class="meta-value">{{ taskInfo.createdAt || '-' }}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">消耗点数</span>
            <span class="meta-value text-primary">{{ taskInfo.costPoints || '-' }}</span>
          </div>
        </div>
      </div>

      <!-- 进度展示 -->
      <div class="progress-section">
        <!-- 步骤条 -->
        <TaskProgress :status="taskInfo.status" />

        <!-- 待处理 -->
        <div v-if="taskInfo.status === 'pending'" class="status-content pending">
          <el-icon :size="48" color="#d97757"><Clock /></el-icon>
          <h3>任务排队中</h3>
          <p>当前排队位置：第 {{ taskInfo.queuePosition || '?' }} 位</p>
          <p class="hint">请耐心等待，系统将按照顺序处理</p>
        </div>

        <!-- 生成中 -->
        <div v-else-if="taskInfo.status === 'processing'" class="status-content processing">
          <div class="progress-animation">
            <div class="progress-ring">
              <el-icon :size="40" color="#d97757"><Loading /></el-icon>
            </div>
          </div>
          <h3>正在生成中...</h3>
          <el-progress
            :percentage="taskInfo.progress || 50"
            :stroke-width="12"
            class="task-progress"
            :color="'#d97757'"
          />
          <p class="hint">预计还需等待 {{ taskInfo.estimatedTime || '1-3' }} 分钟</p>
          <el-button type="info" plain @click="handleCancel">取消任务</el-button>
        </div>

        <!-- 成功 -->
        <div v-else-if="taskInfo.status === 'success'" class="status-content success">
          <div class="result-image">
            <el-image
              :src="taskInfo.resultUrl"
              fit="contain"
              class="result-img"
              :preview-src-list="[taskInfo.resultUrl]"
            >
              <template #error>
                <div class="result-placeholder">
                  <el-icon :size="64" color="#d97757"><Picture /></el-icon>
                  <span>生成完成</span>
                </div>
              </template>
            </el-image>
          </div>
          <div class="result-actions">
            <el-button type="primary" size="large" @click="handleDownload">
              <el-icon><Download /></el-icon> 下载作品
            </el-button>
            <el-button size="large" @click="handleShare">
              <el-icon><Share /></el-icon> 分享
            </el-button>
            <el-button size="large" plain @click="handleViewWork">
              <el-icon><View /></el-icon> 查看详情
            </el-button>
          </div>
        </div>

        <!-- 失败 -->
        <div v-else-if="taskInfo.status === 'failed'" class="status-content failed">
          <el-icon :size="48" color="#f56c6c"><CircleCloseFilled /></el-icon>
          <h3>生成失败</h3>
          <p class="error-msg">{{ taskInfo.errorMessage || '生成过程中出现错误，请重试' }}</p>
          <div class="fail-actions">
            <el-button type="primary" @click="handleRetry">
              <el-icon><RefreshRight /></el-icon> 重新生成
            </el-button>
            <el-button @click="$router.push('/styles')">
              选择其他风格
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { tasksApi } from '@/api'
import TaskProgress from '@/components/TaskProgress.vue'

const route = useRoute()
const router = useRouter()

const taskInfo = ref({})
let pollTimer = null

// 状态相关
const statusMap = {
  pending: { text: '待处理', type: 'warning' },
  processing: { text: '生成中', type: '' },
  success: { text: '已完成', type: 'success' },
  failed: { text: '失败', type: 'danger' },
  cancelled: { text: '已取消', type: 'info' }
}

const statusText = computed(() => statusMap[taskInfo.value.status]?.text || '未知')
const statusType = computed(() => statusMap[taskInfo.value.status]?.type || 'info')

// 加载任务详情
async function loadTaskDetail() {
  try {
    const res = await tasksApi.getDetail(route.params.id)
    taskInfo.value = res.data || res

    // 如果任务还在进行中，继续轮询
    if (['pending', 'processing'].includes(taskInfo.value.status)) {
      startPolling()
    } else {
      stopPolling()
    }
  } catch (e) {
    // 模拟数据
    taskInfo.value = {
      id: route.params.id,
      styleName: '游戏CG风格',
      generateType: 'image',
      createdAt: new Date().toLocaleString(),
      costPoints: 10,
      status: 'success',
      resultUrl: '',
      progress: 100
    }
    stopPolling()
  }
}

// 轮询任务状态
function startPolling() {
  stopPolling()
  pollTimer = setInterval(() => {
    loadTaskDetail()
  }, 3000)
}

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

// 取消任务
async function handleCancel() {
  try {
    await tasksApi.cancel(route.params.id)
    ElMessage.success('任务已取消')
    loadTaskDetail()
  } catch (e) {
    // 错误已处理
  }
}

// 重试任务
async function handleRetry() {
  try {
    const res = await tasksApi.retry(route.params.id)
    const data = res.data || res
    ElMessage.success('任务已重新提交')
    router.push(`/task/${data.id || data.taskId || route.params.id}`)
  } catch (e) {
    // 错误已处理
  }
}

// 下载作品
function handleDownload() {
  if (taskInfo.value.resultUrl) {
    const link = document.createElement('a')
    link.href = taskInfo.value.resultUrl
    link.download = `ai-work-${route.params.id}.png`
    link.click()
    ElMessage.success('开始下载')
  }
}

// 分享
function handleShare() {
  navigator.clipboard?.writeText(window.location.href)
  ElMessage.success('链接已复制到剪贴板')
}

// 查看作品详情
function handleViewWork() {
  if (taskInfo.value.workId) {
    router.push(`/gallery/${taskInfo.value.workId}`)
  }
}

onMounted(() => {
  loadTaskDetail()
})

onUnmounted(() => {
  stopPolling()
})
</script>

<style lang="scss" scoped>
.task-detail-page {
  padding: 32px 0 60px;
}

.el-breadcrumb {
  margin-bottom: 24px;
}

/* 任务信息卡片 */
.task-info-card {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 28px;
  box-shadow: var(--shadow-sm);
  margin-bottom: 24px;
}

.task-info-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color);
}

.task-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}

.task-meta {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.meta-label {
  font-size: 13px;
  color: var(--text-muted);
}

.meta-value {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
}

/* 进度区域 */
.progress-section {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 48px 32px;
  box-shadow: var(--shadow-sm);
  text-align: center;
}

.status-content {
  padding: 32px 0;

  h3 {
    font-size: 20px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 16px 0 8px;
  }

  .hint {
    font-size: 14px;
    color: var(--text-muted);
    margin-bottom: 20px;
  }
}

/* 生成中动画 */
.progress-animation {
  margin-bottom: 8px;
}

.progress-ring {
  animation: spin 2s linear infinite;
  display: inline-block;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.task-progress {
  max-width: 400px;
  margin: 16px auto;
}

/* 成功结果 */
.result-image {
  max-width: 600px;
  margin: 0 auto 24px;
  border-radius: var(--radius-md);
  overflow: hidden;
}

.result-img {
  width: 100%;
  display: block;
}

.result-placeholder {
  width: 100%;
  min-height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: linear-gradient(135deg, #fae8df, #f5d9ce);
  font-size: 16px;
  color: var(--primary-color);
}

.result-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
}

/* 失败状态 */
.error-msg {
  font-size: 14px;
  color: #f56c6c;
  margin-bottom: 24px;
}

.fail-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
}
</style>

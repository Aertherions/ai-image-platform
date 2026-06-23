<template>
  <!-- 任务进度步骤条组件 -->
  <div class="task-progress-component">
    <el-steps :active="activeStep" finish-status="success" align-center>
      <el-step title="已提交" description="任务已创建">
        <template #icon>
          <el-icon color="#d97757"><CircleCheck /></el-icon>
        </template>
      </el-step>
      <el-step title="生成中" description="AI正在创作">
        <template #icon>
          <el-icon v-if="status === 'processing'" class="rotating" color="#d97757"><Loading /></el-icon>
        </template>
      </el-step>
      <el-step :title="status === 'failed' ? '生成失败' : '已完成'" :description="status === 'failed' ? '请重试' : '作品已生成'">
        <template #icon>
          <el-icon v-if="status === 'failed'" color="#f56c6c"><CircleCloseFilled /></el-icon>
          <el-icon v-else-if="status === 'success'" color="#67c23a"><CircleCheckFilled /></el-icon>
        </template>
      </el-step>
    </el-steps>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  // 任务状态: pending | processing | success | failed | cancelled
  status: {
    type: String,
    default: 'pending'
  }
})

// 根据状态计算步骤条激活位置
const activeStep = computed(() => {
  switch (props.status) {
    case 'pending':
      return 0
    case 'processing':
      return 1
    case 'success':
      return 3
    case 'failed':
      return 2
    case 'cancelled':
      return 0
    default:
      return 0
  }
})
</script>

<style lang="scss" scoped>
.task-progress-component {
  margin-bottom: 32px;
  padding: 0 40px;

  :deep(.el-step__title) {
    font-size: 14px;
    font-weight: 600;
  }

  :deep(.el-step__description) {
    font-size: 12px;
    color: var(--text-muted);
  }
}

.rotating {
  animation: spin 1.5s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>

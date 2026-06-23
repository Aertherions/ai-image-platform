<template>
  <!-- 作品卡片组件 -->
  <div class="work-card" @click="handleClick">
    <div class="card-cover">
      <el-image :src="data.coverImage" fit="cover" class="cover-img" lazy>
        <template #error>
          <div class="cover-placeholder">
            <el-icon :size="32" color="#d97757"><Picture /></el-icon>
          </div>
        </template>
      </el-image>
      <div class="card-overlay">
        <el-icon :size="24" color="#fff"><View /></el-icon>
      </div>
    </div>
    <div class="card-info">
      <h4 class="card-title">{{ data.title || '未命名作品' }}</h4>
      <div class="card-stats">
        <span class="stat-item">
          <el-icon :size="14"><View /></el-icon>
          {{ data.viewCount || 0 }}
        </span>
        <span class="stat-item">
          <el-icon :size="14"><Star /></el-icon>
          {{ data.likeCount || 0 }}
        </span>
        <span class="stat-item">
          <el-icon :size="14"><Collection /></el-icon>
          {{ data.collectCount || 0 }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  }
})

const router = useRouter()

function handleClick() {
  if (props.data.id) {
    router.push(`/gallery/${props.data.id}`)
  }
}
</script>

<style lang="scss" scoped>
.work-card {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-md);

    .card-overlay {
      opacity: 1;
    }
  }
}

.card-cover {
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
}

.cover-img {
  width: 100%;
  height: 100%;
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #fae8df, #f5d9ce);
}

.card-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.card-info {
  padding: 12px 14px;
}

.card-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-stats {
  display: flex;
  gap: 14px;
  font-size: 12px;
  color: var(--text-muted);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 3px;
}
</style>

<template>
  <!-- 风格卡片组件 -->
  <div class="style-card" @click="handleClick">
    <div class="card-cover">
      <el-image :src="data.coverImage" fit="cover" class="cover-img" lazy>
        <template #error>
          <div class="cover-placeholder">
            <el-icon :size="40" color="#d97757"><Brush /></el-icon>
            <span class="placeholder-name">{{ data.name }}</span>
          </div>
        </template>
      </el-image>
      <div class="card-overlay">
        <el-button type="primary" size="small" round @click.stop="handleUse">
          使用此风格
        </el-button>
      </div>
      <!-- 分辨率标签 -->
      <el-tag class="resolution-tag" size="small" type="info" effect="dark">
        {{ data.resolution || '2K' }}
      </el-tag>
    </div>
    <div class="card-info">
      <h3 class="card-title">{{ data.name }}</h3>
      <p class="card-desc">{{ data.description }}</p>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['click', 'use'])

function handleClick() {
  emit('click', props.data)
}

function handleUse() {
  emit('use', props.data)
}
</script>

<style lang="scss" scoped>
.style-card {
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
  aspect-ratio: 4/3;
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
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: linear-gradient(135deg, #fae8df 0%, #f5d9ce 100%);
}

.placeholder-name {
  font-size: 14px;
  color: var(--primary-color);
  font-weight: 600;
}

.card-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.resolution-tag {
  position: absolute;
  top: 10px;
  right: 10px;
}

.card-info {
  padding: 16px;
}

.card-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 6px;
}

.card-desc {
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>

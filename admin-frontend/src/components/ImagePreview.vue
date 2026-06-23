<template>
  <div class="image-preview-component" v-if="visible" @click.self="handleClose">
    <!-- 遮罩层 -->
    <div class="preview-mask"></div>
    <!-- 预览内容 -->
    <div class="preview-body">
      <!-- 关闭按钮 -->
      <el-icon class="close-btn" @click="handleClose"><Close /></el-icon>
      <!-- 图片 -->
      <div class="preview-image-wrap">
        <el-image
          :src="currentImage"
          fit="contain"
          class="preview-image"
          :initial-index="0"
        />
      </div>
      <!-- 左右切换 -->
      <div class="preview-nav" v-if="imageList.length > 1">
        <el-icon class="nav-btn" @click="handlePrev" :class="{ disabled: currentIndex <= 0 }">
          <ArrowLeft />
        </el-icon>
        <span class="nav-indicator">{{ currentIndex + 1 }} / {{ imageList.length }}</span>
        <el-icon class="nav-btn" @click="handleNext" :class="{ disabled: currentIndex >= imageList.length - 1 }">
          <ArrowRight />
        </el-icon>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { Close, ArrowLeft, ArrowRight } from '@element-plus/icons-vue'

const props = defineProps({
  /** 是否显示 */
  visible: { type: Boolean, default: false },
  /** 当前图片URL */
  src: { type: String, default: '' },
  /** 图片列表（支持左右切换） */
  imageList: { type: Array, default: () => [] }
})

const emit = defineEmits(['update:visible', 'change'])

const currentIndex = ref(0)

// 当前显示的图片
const currentImage = computed(() => {
  if (props.imageList.length > 0) {
    return props.imageList[currentIndex.value]
  }
  return props.src
})

// 监听src变化，重置索引
watch(() => props.src, () => {
  if (props.imageList.length > 0) {
    const idx = props.imageList.indexOf(props.src)
    currentIndex.value = idx >= 0 ? idx : 0
  }
})

/**
 * 关闭预览
 */
function handleClose() {
  emit('update:visible', false)
}

/**
 * 上一张
 */
function handlePrev() {
  if (currentIndex.value > 0) {
    currentIndex.value--
    emit('change', currentImage.value)
  }
}

/**
 * 下一张
 */
function handleNext() {
  if (currentIndex.value < props.imageList.length - 1) {
    currentIndex.value++
    emit('change', currentImage.value)
  }
}

/**
 * 键盘事件
 */
function handleKeydown(e) {
  if (!props.visible) return
  if (e.key === 'Escape') handleClose()
  if (e.key === 'ArrowLeft') handlePrev()
  if (e.key === 'ArrowRight') handleNext()
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.image-preview-component {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
}

.preview-body {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 90%;
  max-height: 90%;
}

.close-btn {
  position: absolute;
  top: -40px;
  right: -40px;
  font-size: 28px;
  color: #fff;
  cursor: pointer;
  transition: transform 0.2s;
  z-index: 2;
}

.close-btn:hover {
  transform: scale(1.2);
}

.preview-image-wrap {
  max-width: 80vw;
  max-height: 75vh;
}

.preview-image {
  max-width: 80vw;
  max-height: 75vh;
  border-radius: 8px;
}

.preview-nav {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-top: 16px;
}

.nav-btn {
  font-size: 24px;
  color: #fff;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  transition: background 0.2s;
}

.nav-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.nav-btn.disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.nav-indicator {
  color: #fff;
  font-size: 14px;
}
</style>

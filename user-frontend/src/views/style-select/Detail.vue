<template>
  <div class="style-detail-page">
    <div class="container">
      <!-- 面包屑导航 -->
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/styles' }">风格选择</el-breadcrumb-item>
        <el-breadcrumb-item>{{ styleInfo.name || '风格详情' }}</el-breadcrumb-item>
      </el-breadcrumb>

      <div class="detail-layout">
        <!-- 左侧：风格参数展示区 -->
        <div class="detail-left">
          <div class="style-preview">
            <div class="preview-image">
              <el-image
                :src="styleInfo.coverImage"
                fit="cover"
                class="preview-img"
              >
                <template #error>
                  <div class="image-placeholder">
                    <el-icon :size="48" color="#d97757"><Picture /></el-icon>
                    <span>{{ styleInfo.name }}</span>
                  </div>
                </template>
              </el-image>
            </div>
            <h1 class="style-name">{{ styleInfo.name }}</h1>
            <p class="style-desc">{{ styleInfo.description }}</p>
            <el-tag type="info" size="small">{{ styleInfo.resolution || '2048x2048' }}</el-tag>
          </div>

          <!-- 参数配置展示 -->
          <div class="params-section">
            <h3 class="section-label">风格参数配置</h3>
            <div class="params-list">
              <div class="param-item" v-for="param in styleParams" :key="param.label">
                <span class="param-label">{{ param.label }}</span>
                <span class="param-value">{{ param.value }}</span>
              </div>
            </div>
          </div>

          <!-- 历史记录 -->
          <div class="history-section">
            <h3 class="section-label">历史生成记录</h3>
            <div class="history-grid" v-if="historyList.length > 0">
              <div class="history-item" v-for="item in historyList" :key="item.id">
                <el-image :src="item.imageUrl" fit="cover" class="history-img">
                  <template #error>
                    <div class="history-placeholder">
                      <el-icon :size="24"><Picture /></el-icon>
                    </div>
                  </template>
                </el-image>
              </div>
            </div>
            <el-empty v-else description="暂无历史记录" :image-size="80" />
          </div>
        </div>

        <!-- 右侧：提示词编辑面板 -->
        <div class="detail-right">
          <div class="edit-panel">
            <h2 class="panel-title">创作设置</h2>

            <!-- 默认提示词 -->
            <div class="form-group">
              <label class="form-label">提示词（Prompt）</label>
              <el-input
                v-model="formData.prompt"
                type="textarea"
                :rows="5"
                placeholder="描述你想要生成的画面内容..."
                resize="vertical"
              />
              <p class="form-hint">描述越详细，生成效果越好</p>
            </div>

            <!-- 负面提示词 -->
            <div class="form-group">
              <label class="form-label">负面提示词（Negative Prompt）</label>
              <el-input
                v-model="formData.negativePrompt"
                type="textarea"
                :rows="3"
                placeholder="描述你不希望出现的元素..."
                resize="vertical"
              />
            </div>

            <!-- 自定义修改区 -->
            <div class="form-group">
              <label class="form-label">自定义补充描述</label>
              <el-input
                v-model="formData.customPrompt"
                type="textarea"
                :rows="2"
                placeholder="添加额外的描述信息，将追加到提示词末尾..."
                resize="vertical"
              />
            </div>

            <!-- 生成类型选择 -->
            <div class="form-group">
              <label class="form-label">生成类型</label>
              <el-radio-group v-model="formData.generateType" class="type-radio-group">
                <el-radio-button value="image">
                  <el-icon><Picture /></el-icon> 图片
                </el-radio-button>
                <el-radio-button value="video">
                  <el-icon><VideoCamera /></el-icon> 短视频
                </el-radio-button>
              </el-radio-group>
            </div>

            <!-- 分辨率选择 -->
            <div class="form-group" v-if="styleInfo.allowResolutionChange">
              <label class="form-label">输出分辨率</label>
              <el-select v-model="formData.resolution" placeholder="选择分辨率" style="width: 100%">
                <el-option label="1024 x 1024" value="1024x1024" />
                <el-option label="1536 x 1024 (横版)" value="1536x1024" />
                <el-option label="1024 x 1536 (竖版)" value="1024x1536" />
                <el-option label="2048 x 2048 (高清)" value="2048x2048" />
              </el-select>
            </div>
            <div class="form-group" v-else>
              <label class="form-label">输出分辨率</label>
              <div class="resolution-display">{{ styleInfo.resolution || '2048x2048' }}</div>
            </div>

            <!-- 消耗点数提示 -->
            <div class="cost-info">
              <el-icon color="#d97757"><InfoFilled /></el-icon>
              <span>本次生成将消耗 <strong>{{ costPoints }}</strong> 点数</span>
              <span class="user-points">（当前剩余：{{ userStore.points }} 点）</span>
            </div>

            <!-- 开始生成按钮 -->
            <el-button
              type="primary"
              size="large"
              class="generate-btn"
              :loading="generating"
              @click="handleGenerate"
            >
              <el-icon><MagicStick /></el-icon>
              开始生成
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { stylesApi, tasksApi } from '@/api'
import { useUserStore } from '@/store/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const styleInfo = ref({})
const styleParams = ref([])
const historyList = ref([])
const generating = ref(false)

const formData = reactive({
  prompt: '',
  negativePrompt: '',
  customPrompt: '',
  generateType: 'image',
  resolution: '2048x2048'
})

// 消耗点数计算
const costPoints = computed(() => {
  if (formData.generateType === 'video') return 30
  if (formData.resolution === '2048x2048') return 15
  return 10
})

// 加载风格详情
async function loadStyleDetail() {
  const id = route.params.id
  try {
    const res = await stylesApi.getDetail(id)
    const data = res.data || res
    styleInfo.value = data

    // 自动填充提示词
    if (data.defaultPrompt) {
      formData.prompt = data.defaultPrompt
    }
    if (data.negativePrompt) {
      formData.negativePrompt = data.negativePrompt
    }
    if (data.resolution) {
      formData.resolution = data.resolution
    }

    // 构建参数展示
    styleParams.value = [
      { label: '采样方法', value: data.sampler || 'Euler a' },
      { label: '采样步数', value: data.steps || 30 },
      { label: 'CFG Scale', value: data.cfgScale || 7 },
      { label: '默认分辨率', value: data.resolution || '2048x2048' },
      { label: 'VAE', value: data.vae || 'Automatic' },
      { label: '风格权重', value: data.styleWeight || '0.8' }
    ]

    // 历史记录
    historyList.value = data.history || []
  } catch (e) {
    // 模拟数据
    styleInfo.value = {
      id,
      name: '游戏CG风格',
      description: '高品质游戏概念艺术风格，适合角色设计与场景创作，呈现精美的游戏画面效果',
      coverImage: '',
      resolution: '2048x2048',
      allowResolutionChange: true,
      defaultPrompt: 'masterpiece, best quality, a beautiful landscape, game CG style, detailed, vibrant colors',
      negativePrompt: 'lowres, bad anatomy, bad hands, text, error, missing fingers, extra digit'
    }
    formData.prompt = styleInfo.value.defaultPrompt
    formData.negativePrompt = styleInfo.value.negativePrompt

    styleParams.value = [
      { label: '采样方法', value: 'Euler a' },
      { label: '采样步数', value: 30 },
      { label: 'CFG Scale', value: 7 },
      { label: '默认分辨率', value: '2048x2048' },
      { label: 'VAE', value: 'Automatic' },
      { label: '风格权重', value: '0.8' }
    ]
  }
}

// 开始生成
async function handleGenerate() {
  if (!formData.prompt.trim()) {
    ElMessage.warning('请输入提示词')
    return
  }

  generating.value = true
  try {
    const res = await tasksApi.create({
      styleId: route.params.id,
      prompt: formData.prompt + (formData.customPrompt ? ', ' + formData.customPrompt : ''),
      negativePrompt: formData.negativePrompt,
      generateType: formData.generateType,
      resolution: formData.resolution
    })
    const data = res.data || res
    ElMessage.success('任务已提交')
    router.push(`/task/${data.id || data.taskId}`)
  } catch (e) {
    // 错误已在拦截器中处理
  } finally {
    generating.value = false
  }
}

onMounted(() => {
  loadStyleDetail()
})
</script>

<style lang="scss" scoped>
.style-detail-page {
  padding: 32px 0 60px;
}

.el-breadcrumb {
  margin-bottom: 24px;
}

.detail-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  align-items: start;
}

/* 左侧样式 */
.detail-left {
  position: sticky;
  top: 88px;
}

.style-preview {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 24px;
  box-shadow: var(--shadow-sm);
  margin-bottom: 24px;
}

.preview-image {
  border-radius: var(--radius-sm);
  overflow: hidden;
  margin-bottom: 20px;
  aspect-ratio: 4/3;
}

.preview-img {
  width: 100%;
  height: 100%;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  min-height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: linear-gradient(135deg, #fae8df, #f5d9ce);
  color: var(--primary-color);
  font-size: 14px;
}

.style-name {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.style-desc {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 12px;
  line-height: 1.6;
}

/* 参数展示 */
.params-section,
.history-section {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 24px;
  box-shadow: var(--shadow-sm);
  margin-bottom: 24px;
}

.section-label {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-color);
}

.params-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.param-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.param-label {
  font-size: 14px;
  color: var(--text-muted);
}

.param-value {
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 500;
}

/* 历史记录 */
.history-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.history-item {
  aspect-ratio: 1;
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.history-img {
  width: 100%;
  height: 100%;
}

.history-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f0;
  color: var(--text-muted);
}

/* 右侧编辑面板 */
.edit-panel {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 32px;
  box-shadow: var(--shadow-sm);
}

.panel-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 28px;
}

.form-group {
  margin-bottom: 24px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.form-hint {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 4px;
}

.type-radio-group {
  width: 100%;

  .el-radio-button {
    flex: 1;
  }
}

.resolution-display {
  padding: 10px 16px;
  background: #f8f7f4;
  border-radius: var(--radius-sm);
  font-size: 14px;
  color: var(--text-secondary);
}

.cost-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 16px;
  background: rgba(217, 119, 87, 0.06);
  border-radius: var(--radius-sm);
  margin-bottom: 24px;
  font-size: 14px;
  color: var(--text-secondary);

  strong {
    color: var(--primary-color);
    font-size: 16px;
  }

  .user-points {
    color: var(--text-muted);
    font-size: 13px;
  }
}

.generate-btn {
  width: 100%;
  height: 52px;
  font-size: 16px;
  font-weight: 600;
  border-radius: var(--radius-sm);
}
</style>

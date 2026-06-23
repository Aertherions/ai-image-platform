<template>
  <div class="gallery-page">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">作品广场</h1>
        <p class="page-desc">探索社区创作者的精彩作品</p>
      </div>

      <!-- 筛选栏 -->
      <div class="filter-bar">
        <div class="filter-left">
          <el-check-tag
            v-for="cat in styleCategories"
            :key="cat.value"
            :checked="currentCategory === cat.value"
            @change="handleCategoryChange(cat.value)"
            class="filter-tag"
          >
            {{ cat.label }}
          </el-check-tag>
        </div>
        <div class="filter-right">
          <el-radio-group v-model="filterType" size="small" @change="handleFilterChange">
            <el-radio-button value="all">全部</el-radio-button>
            <el-radio-button value="image">图片</el-radio-button>
            <el-radio-button value="video">视频</el-radio-button>
          </el-radio-group>
        </div>
      </div>

      <!-- 瀑布流作品列表 -->
      <div class="waterfall" v-loading="loading">
        <div
          class="waterfall-item"
          v-for="work in worksList"
          :key="work.id"
          @click="handlePreview(work)"
        >
          <div class="waterfall-cover">
            <el-image :src="work.coverImage" fit="cover" class="waterfall-img" lazy>
              <template #error>
                <div class="waterfall-placeholder">
                  <el-icon :size="36"><Picture /></el-icon>
                </div>
              </template>
            </el-image>
            <div class="waterfall-overlay">
              <div class="overlay-info">
                <span class="author-name">{{ work.authorName || '匿名' }}</span>
              </div>
            </div>
          </div>
          <div class="waterfall-info">
            <h4 class="waterfall-title">{{ work.title }}</h4>
            <div class="waterfall-stats">
              <span><el-icon><View /></el-icon> {{ work.viewCount || 0 }}</span>
              <span><el-icon><Star /></el-icon> {{ work.likeCount || 0 }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <el-empty v-if="!loading && worksList.length === 0" description="暂无作品" />

      <!-- 加载更多 -->
      <div class="load-more" v-if="hasMore">
        <el-button :loading="loadingMore" @click="loadMore">
          加载更多
        </el-button>
      </div>

      <!-- 作品预览弹窗 -->
      <el-dialog
        v-model="previewVisible"
        :title="previewWork.title"
        width="800px"
        class="preview-dialog"
      >
        <div class="preview-content" v-if="previewWork.id">
          <div class="preview-image">
            <el-image :src="previewWork.coverImage" fit="contain" style="max-height: 500px; width: 100%;">
              <template #error>
                <div class="preview-placeholder">
                  <el-icon :size="64" color="#d97757"><Picture /></el-icon>
                </div>
              </template>
            </el-image>
          </div>
          <div class="preview-details">
            <div class="detail-row">
              <span class="detail-label">作者</span>
              <span class="detail-value">{{ previewWork.authorName || '匿名' }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">风格</span>
              <span class="detail-value">{{ previewWork.styleName || '-' }}</span>
            </div>
            <div class="detail-row" v-if="previewWork.description">
              <span class="detail-label">描述</span>
              <span class="detail-value">{{ previewWork.description }}</span>
            </div>
            <div class="preview-actions">
              <el-button :type="previewWork.isLiked ? 'danger' : 'default'" @click="handleLike">
                <el-icon><Star /></el-icon>
                {{ previewWork.isLiked ? '已点赞' : '点赞' }}
                ({{ previewWork.likeCount || 0 }})
              </el-button>
              <el-button :type="previewWork.isCollected ? 'warning' : 'default'" @click="handleCollect">
                <el-icon><Collection /></el-icon>
                {{ previewWork.isCollected ? '已收藏' : '收藏' }}
                ({{ previewWork.collectCount || 0 }})
              </el-button>
            </div>
          </div>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { worksApi } from '@/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const loading = ref(false)
const loadingMore = ref(false)
const currentPage = ref(1)
const pageSize = ref(16)
const hasMore = ref(true)
const worksList = ref([])
const currentCategory = ref('all')
const filterType = ref('all')

// 预览弹窗
const previewVisible = ref(false)
const previewWork = ref({})

// 风格分类
const styleCategories = [
  { label: '全部', value: 'all' },
  { label: '游戏CG', value: 'game_cg' },
  { label: '日系动漫', value: 'anime' },
  { label: '宫崎骏', value: 'ghibli' },
  { label: '韩系画报', value: 'korean' },
  { label: '纯欲风', value: 'pure' },
  { label: '日系清新', value: 'japanese_fresh' },
  { label: '简约高级', value: 'minimal' }
]

// 加载作品列表
async function loadWorks(append = false) {
  if (!append) {
    loading.value = true
    currentPage.value = 1
    hasMore.value = true
  } else {
    loadingMore.value = true
  }

  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    if (currentCategory.value !== 'all') {
      params.category = currentCategory.value
    }
    if (filterType.value !== 'all') {
      params.type = filterType.value
    }

    const res = await worksApi.getPublicList(params)
    const data = res.data || res
    const list = data.list || data.records || []

    if (append) {
      worksList.value = [...worksList.value, ...list]
    } else {
      worksList.value = list
    }

    hasMore.value = list.length >= pageSize.value
  } catch (e) {
    // 模拟数据
    const mockList = Array.from({ length: 12 }, (_, i) => ({
      id: (currentPage.value - 1) * 12 + i + 1,
      title: `精彩作品 ${(currentPage.value - 1) * 12 + i + 1}`,
      coverImage: '',
      authorName: ['创作者A', '创作者B', '艺术家C', '设计师D'][i % 4],
      styleName: ['游戏CG', '日系动漫', '宫崎骏风', '韩系画报'][i % 4],
      description: '这是一段作品描述，展示了AI创作的精美画面效果。',
      viewCount: Math.floor(Math.random() * 2000),
      likeCount: Math.floor(Math.random() * 500),
      collectCount: Math.floor(Math.random() * 100),
      isLiked: false,
      isCollected: false
    }))
    if (append) {
      worksList.value = [...worksList.value, ...mockList]
    } else {
      worksList.value = mockList
    }
    hasMore.value = currentPage.value < 3
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

// 加载更多
function loadMore() {
  currentPage.value++
  loadWorks(true)
}

// 分类切换
function handleCategoryChange(value) {
  currentCategory.value = value
  loadWorks()
}

// 筛选变更
function handleFilterChange() {
  loadWorks()
}

// 预览作品
function handlePreview(work) {
  previewWork.value = { ...work }
  previewVisible.value = true
}

// 点赞
async function handleLike() {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    return
  }
  try {
    await worksApi.like(previewWork.value.id)
    previewWork.value.isLiked = !previewWork.value.isLiked
    previewWork.value.likeCount += previewWork.value.isLiked ? 1 : -1
    ElMessage.success(previewWork.value.isLiked ? '点赞成功' : '已取消点赞')
  } catch (e) {
    // 错误已处理
  }
}

// 收藏
async function handleCollect() {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    return
  }
  try {
    await worksApi.collect(previewWork.value.id)
    previewWork.value.isCollected = !previewWork.value.isCollected
    previewWork.value.collectCount += previewWork.value.isCollected ? 1 : -1
    ElMessage.success(previewWork.value.isCollected ? '收藏成功' : '已取消收藏')
  } catch (e) {
    // 错误已处理
  }
}

onMounted(() => {
  loadWorks()
})
</script>

<style lang="scss" scoped>
.gallery-page {
  padding: 40px 0 60px;
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.page-desc {
  font-size: 16px;
  color: var(--text-muted);
}

/* 筛选栏 */
.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
}

.filter-left {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-tag {
  cursor: pointer;
  border-radius: 20px;
  padding: 6px 16px;
  font-size: 13px;
}

/* 瀑布流布局 */
.waterfall {
  columns: 4;
  column-gap: 20px;
}

.waterfall-item {
  break-inside: avoid;
  margin-bottom: 20px;
  background: var(--bg-card);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-md);

    .waterfall-overlay {
      opacity: 1;
    }
  }
}

.waterfall-cover {
  position: relative;
  overflow: hidden;
}

.waterfall-img {
  width: 100%;
  display: block;
}

.waterfall-placeholder {
  width: 100%;
  aspect-ratio: 3/4;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f5f5f0, #eae8e3);
  color: var(--text-muted);
}

.waterfall-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.5), transparent);
  display: flex;
  align-items: flex-end;
  padding: 16px;
  opacity: 0;
  transition: opacity 0.3s;
}

.author-name {
  color: #fff;
  font-size: 13px;
  font-weight: 500;
}

.waterfall-info {
  padding: 14px 16px;
}

.waterfall-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.waterfall-stats {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: var(--text-muted);

  span {
    display: flex;
    align-items: center;
    gap: 4px;
  }
}

/* 加载更多 */
.load-more {
  text-align: center;
  margin-top: 32px;
}

/* 预览弹窗 */
.preview-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.preview-image {
  text-align: center;
}

.preview-placeholder {
  width: 100%;
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f0;
  border-radius: var(--radius-sm);
}

.preview-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-row {
  display: flex;
  gap: 12px;
}

.detail-label {
  font-size: 14px;
  color: var(--text-muted);
  min-width: 50px;
}

.detail-value {
  font-size: 14px;
  color: var(--text-primary);
}

.preview-actions {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}
</style>

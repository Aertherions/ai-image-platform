<template>
  <div class="my-works-page">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">我的作品</h1>
        <p class="page-desc">管理你生成的所有作品</p>
      </div>

      <!-- 统计信息 -->
      <div class="stats-cards">
        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(217, 119, 87, 0.1);">
            <el-icon :size="24" color="#d97757"><Picture /></el-icon>
          </div>
          <div class="stat-info">
            <span class="stat-num">{{ stats.totalWorks }}</span>
            <span class="stat-label">总作品数</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(64, 158, 255, 0.1);">
            <el-icon :size="24" color="#409eff"><View /></el-icon>
          </div>
          <div class="stat-info">
            <span class="stat-num">{{ stats.totalViews }}</span>
            <span class="stat-label">总浏览量</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(245, 108, 108, 0.1);">
            <el-icon :size="24" color="#f56c6c"><Star /></el-icon>
          </div>
          <div class="stat-info">
            <span class="stat-num">{{ stats.totalLikes }}</span>
            <span class="stat-label">总点赞数</span>
          </div>
        </div>
      </div>

      <!-- 筛选栏 -->
      <div class="filter-bar">
        <div class="filter-left">
          <el-radio-group v-model="filterType" @change="handleFilterChange">
            <el-radio-button value="all">全部</el-radio-button>
            <el-radio-button value="image">图片</el-radio-button>
            <el-radio-button value="video">视频</el-radio-button>
          </el-radio-group>
        </div>
        <div class="filter-right">
          <el-select v-model="sortBy" @change="handleFilterChange" style="width: 120px">
            <el-option label="最新" value="newest" />
            <el-option label="最热" value="hottest" />
          </el-select>
        </div>
      </div>

      <!-- 作品网格列表 -->
      <div class="works-grid" v-loading="loading">
        <div class="work-item" v-for="work in worksList" :key="work.id">
          <div class="work-cover">
            <el-image :src="work.coverImage" fit="cover" class="cover-img">
              <template #error>
                <div class="cover-placeholder">
                  <el-icon :size="32"><Picture /></el-icon>
                </div>
              </template>
            </el-image>
            <div class="work-overlay">
              <el-button type="primary" size="small" circle @click.stop="handleView(work)">
                <el-icon><View /></el-icon>
              </el-button>
              <el-button size="small" circle @click.stop="handleEdit(work)">
                <el-icon><Edit /></el-icon>
              </el-button>
              <el-button size="small" circle @click.stop="handleTogglePublic(work)">
                <el-icon><component :is="work.isPublic ? 'Lock' : 'Unlock'" /></el-icon>
              </el-button>
              <el-button type="danger" size="small" circle @click.stop="handleDelete(work)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
            <el-tag class="work-type-tag" size="small" :type="work.type === 'video' ? 'warning' : ''">
              {{ work.type === 'video' ? '视频' : '图片' }}
            </el-tag>
          </div>
          <div class="work-info">
            <h4 class="work-title">{{ work.title || '未命名作品' }}</h4>
            <div class="work-stats">
              <span><el-icon><View /></el-icon> {{ work.viewCount || 0 }}</span>
              <span><el-icon><Star /></el-icon> {{ work.likeCount || 0 }}</span>
              <span><el-icon><Collection /></el-icon> {{ work.collectCount || 0 }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <el-empty v-if="!loading && worksList.length === 0" description="暂无作品，去创作吧">
        <el-button type="primary" @click="$router.push('/styles')">去创作</el-button>
      </el-empty>

      <!-- 分页 -->
      <div class="pagination-wrap" v-if="total > pageSize">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="total"
          layout="prev, pager, next"
          @current-change="loadWorks"
        />
      </div>

      <!-- 编辑弹窗 -->
      <el-dialog v-model="editDialogVisible" title="编辑作品" width="500px">
        <el-form :model="editForm" label-width="80px">
          <el-form-item label="标题">
            <el-input v-model="editForm.title" placeholder="请输入作品标题" />
          </el-form-item>
          <el-form-item label="描述">
            <el-input v-model="editForm.description" type="textarea" :rows="3" placeholder="请输入作品描述" />
          </el-form-item>
          <el-form-item label="公开">
            <el-switch v-model="editForm.isPublic" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveEdit" :loading="saving">保存</el-button>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { worksApi } from '@/api'

const router = useRouter()

const loading = ref(false)
const saving = ref(false)
const currentPage = ref(1)
const pageSize = ref(12)
const total = ref(0)
const worksList = ref([])
const filterType = ref('all')
const sortBy = ref('newest')

const stats = ref({
  totalWorks: 0,
  totalViews: 0,
  totalLikes: 0
})

// 编辑弹窗
const editDialogVisible = ref(false)
const editingWorkId = ref(null)
const editForm = reactive({
  title: '',
  description: '',
  isPublic: false
})

// 加载作品列表
async function loadWorks() {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      sortBy: sortBy.value
    }
    if (filterType.value !== 'all') {
      params.type = filterType.value
    }
    const res = await worksApi.getMyList(params)
    const data = res.data || res
    worksList.value = data.list || data.records || []
    total.value = data.total || 0

    // 统计信息
    if (data.stats) {
      stats.value = data.stats
    }
  } catch (e) {
    // 模拟数据
    worksList.value = Array.from({ length: 6 }, (_, i) => ({
      id: i + 1,
      title: `我的作品 ${i + 1}`,
      coverImage: '',
      type: i % 3 === 0 ? 'video' : 'image',
      viewCount: Math.floor(Math.random() * 500),
      likeCount: Math.floor(Math.random() * 100),
      collectCount: Math.floor(Math.random() * 30),
      isPublic: i % 2 === 0
    }))
    total.value = 6
    stats.value = { totalWorks: 6, totalViews: 1280, totalLikes: 356 }
  } finally {
    loading.value = false
  }
}

// 筛选变更
function handleFilterChange() {
  currentPage.value = 1
  loadWorks()
}

// 查看作品
function handleView(work) {
  router.push(`/gallery/${work.id}`)
}

// 编辑作品
function handleEdit(work) {
  editingWorkId.value = work.id
  editForm.title = work.title
  editForm.description = work.description || ''
  editForm.isPublic = work.isPublic
  editDialogVisible.value = true
}

// 保存编辑
async function saveEdit() {
  saving.value = true
  try {
    await worksApi.update(editingWorkId.value, editForm)
    ElMessage.success('保存成功')
    editDialogVisible.value = false
    loadWorks()
  } catch (e) {
    // 错误已处理
  } finally {
    saving.value = false
  }
}

// 切换公开/私密
async function handleTogglePublic(work) {
  try {
    await worksApi.update(work.id, { isPublic: !work.isPublic })
    ElMessage.success(work.isPublic ? '已设为私密' : '已设为公开')
    loadWorks()
  } catch (e) {
    // 错误已处理
  }
}

// 删除作品
async function handleDelete(work) {
  try {
    await ElMessageBox.confirm('确定要删除这个作品吗？删除后无法恢复', '确认删除', {
      type: 'warning'
    })
    await worksApi.remove(work.id)
    ElMessage.success('删除成功')
    loadWorks()
  } catch (e) {
    if (e !== 'cancel') {
      // 错误已处理
    }
  }
}

onMounted(() => {
  loadWorks()
})
</script>

<style lang="scss" scoped>
.my-works-page {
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

/* 统计卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: var(--shadow-sm);
}

.stat-icon {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-num {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
}

.stat-label {
  font-size: 13px;
  color: var(--text-muted);
}

/* 筛选栏 */
.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

/* 作品网格 */
.works-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  min-height: 200px;
}

.work-item {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-md);

    .work-overlay {
      opacity: 1;
    }
  }
}

.work-cover {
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
  background: linear-gradient(135deg, #f5f5f0, #eae8e3);
  color: var(--text-muted);
}

.work-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s;
}

.work-type-tag {
  position: absolute;
  top: 8px;
  left: 8px;
}

.work-info {
  padding: 14px 16px;
}

.work-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.work-stats {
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

.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: 40px;
}
</style>

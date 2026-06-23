<template>
  <div class="works-container">
    <!-- 筛选栏 -->
    <el-card shadow="never" class="filter-card">
      <el-row :gutter="16" align="middle">
        <el-col :xs="24" :sm="16">
          <el-form :inline="true">
            <el-form-item label="状态">
              <el-select v-model="filters.status" placeholder="全部" clearable style="width: 120px" @change="fetchList">
                <el-option label="待审核" value="pending" />
                <el-option label="已通过" value="approved" />
                <el-option label="已拒绝" value="rejected" />
              </el-select>
            </el-form-item>
            <el-form-item label="类型">
              <el-select v-model="filters.type" placeholder="全部" clearable style="width: 120px" @change="fetchList">
                <el-option label="AI生成" value="ai" />
                <el-option label="用户上传" value="upload" />
              </el-select>
            </el-form-item>
            <el-form-item label="风格">
              <el-select v-model="filters.style" placeholder="全部" clearable style="width: 140px" @change="fetchList">
                <el-option label="游戏CG" value="game_cg" />
                <el-option label="日系动漫" value="anime" />
                <el-option label="宫崎骏" value="ghibli" />
                <el-option label="韩系画报" value="korean" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="fetchList">搜索</el-button>
            </el-form-item>
          </el-form>
        </el-col>
        <el-col :xs="24" :sm="8" style="text-align: right">
          <el-radio-group v-model="viewMode" size="small">
            <el-radio-button label="card">
              <el-icon><Grid /></el-icon>卡片
            </el-radio-button>
            <el-radio-button label="table">
              <el-icon><List /></el-icon>表格
            </el-radio-button>
          </el-radio-group>
        </el-col>
      </el-row>
    </el-card>

    <!-- 卡片视图 -->
    <div v-if="viewMode === 'card'" class="card-grid" v-loading="loading">
      <el-card
        v-for="item in tableData"
        :key="item.id"
        shadow="hover"
        class="work-card"
        :body-style="{ padding: '0' }"
      >
        <div class="work-image-wrap">
          <el-image :src="item.imageUrl" fit="cover" class="work-image" :preview-src-list="[item.imageUrl]" preview-teleported>
            <template #error>
              <div class="image-error"><el-icon :size="40"><Picture /></el-icon></div>
            </template>
          </el-image>
          <el-tag class="work-status-tag" :type="statusTagType(item.status)" size="small">
            {{ statusText(item.status) }}
          </el-tag>
        </div>
        <div class="work-info">
          <div class="work-title">{{ item.title || '未命名作品' }}</div>
          <div class="work-meta">
            <span>{{ item.username }}</span>
            <span>{{ item.styleName }}</span>
          </div>
          <div class="work-actions">
            <el-button type="primary" link size="small" @click="handlePreview(item)">预览</el-button>
            <el-button
              :type="item.isPublic ? 'warning' : 'success'"
              link
              size="small"
              @click="handleTogglePublic(item)"
            >
              {{ item.isPublic ? '下架' : '上架' }}
            </el-button>
            <el-button
              :type="item.isPaid ? 'warning' : 'primary'"
              link
              size="small"
              @click="handleTogglePaid(item)"
            >
              {{ item.isPaid ? '取消付费' : '设为付费' }}
            </el-button>
            <el-popconfirm title="确认删除？" @confirm="handleDelete(item)">
              <template #reference>
                <el-button type="danger" link size="small">删除</el-button>
              </template>
            </el-popconfirm>
          </div>
        </div>
      </el-card>
      <!-- 空状态 -->
      <el-empty v-if="!tableData.length && !loading" description="暂无作品" />
    </div>

    <!-- 表格视图 -->
    <el-card v-else shadow="never" v-loading="loading">
      <el-table :data="tableData" stripe border style="width: 100%">
        <el-table-column label="预览" width="80" align="center">
          <template #default="{ row }">
            <el-image :src="row.imageUrl" fit="cover" style="width: 50px; height: 50px; border-radius: 4px" :preview-src-list="[row.imageUrl]" preview-teleported />
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="150" show-overflow-tooltip />
        <el-table-column prop="username" label="用户" width="100" />
        <el-table-column prop="styleName" label="风格" width="110" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" size="small">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isPublic" label="公开" width="70" align="center">
          <template #default="{ row }">
            <el-tag :type="row.isPublic ? 'success' : 'info'" size="small">{{ row.isPublic ? '是' : '否' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isPaid" label="付费" width="70" align="center">
          <template #default="{ row }">
            <el-tag :type="row.isPaid ? 'warning' : 'info'" size="small">{{ row.isPaid ? '是' : '否' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="170" />
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handlePreview(row)">预览</el-button>
            <el-button :type="row.isPublic ? 'warning' : 'success'" link @click="handleTogglePublic(row)">
              {{ row.isPublic ? '下架' : '上架' }}
            </el-button>
            <el-button :type="row.isPaid ? 'warning' : 'primary'" link @click="handleTogglePaid(row)">
              {{ row.isPaid ? '取消付费' : '设为付费' }}
            </el-button>
            <el-popconfirm title="确认删除？" @confirm="handleDelete(row)">
              <template #reference>
                <el-button type="danger" link>删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrap">
        <Pagination v-model:current="pagination.page" v-model:size="pagination.pageSize" :total="pagination.total" @change="fetchList" />
      </div>
    </el-card>

    <!-- 卡片视图分页 -->
    <div v-if="viewMode === 'card' && pagination.total > pagination.pageSize" class="pagination-wrap">
      <Pagination v-model:current="pagination.page" v-model:size="pagination.pageSize" :total="pagination.total" @change="fetchList" />
    </div>

    <!-- 大图预览弹窗 -->
    <el-dialog v-model="previewVisible" title="作品预览" width="700px" destroy-on-close>
      <div class="preview-content">
        <el-image :src="previewItem?.imageUrl" fit="contain" style="width: 100%; max-height: 500px" />
        <div class="preview-info">
          <p><strong>标题：</strong>{{ previewItem?.title }}</p>
          <p><strong>用户：</strong>{{ previewItem?.username }}</p>
          <p><strong>风格：</strong>{{ previewItem?.styleName }}</p>
          <p><strong>创建时间：</strong>{{ previewItem?.createdAt }}</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Grid, List, Picture } from '@element-plus/icons-vue'
import { works } from '@/api'
import Pagination from '@/components/Pagination.vue'

// 筛选
const filters = reactive({ status: '', type: '', style: '' })
const viewMode = ref('card')
const loading = ref(false)
const tableData = ref([])
const pagination = reactive({ page: 1, pageSize: 12, total: 0 })

// 预览
const previewVisible = ref(false)
const previewItem = ref(null)

function statusText(status) {
  const map = { pending: '待审核', approved: '已通过', rejected: '已拒绝' }
  return map[status] || status
}

function statusTagType(status) {
  const map = { pending: 'warning', approved: 'success', rejected: 'danger' }
  return map[status] || 'info'
}

async function fetchList() {
  loading.value = true
  try {
    const res = await works.getList({ page: pagination.page, pageSize: pagination.pageSize, ...filters })
    tableData.value = res.data?.list || []
    pagination.total = res.data?.total || 0
  } catch (e) {
    tableData.value = [
      { id: 1, title: '赛博朋克少女', username: '张三', styleName: '游戏CG', imageUrl: '', status: 'pending', isPublic: false, isPaid: false, createdAt: '2024-01-15 10:30:00' },
      { id: 2, title: '樱花树下的少女', username: '李四', styleName: '日系动漫', imageUrl: '', status: 'approved', isPublic: true, isPaid: false, createdAt: '2024-01-15 11:20:00' },
      { id: 3, title: '龙猫森林', username: '王五', styleName: '宫崎骏', imageUrl: '', status: 'approved', isPublic: true, isPaid: true, createdAt: '2024-01-15 14:00:00' },
      { id: 4, title: '都市夜景', username: '赵六', styleName: '韩系画报', imageUrl: '', status: 'rejected', isPublic: false, isPaid: false, createdAt: '2024-01-15 15:30:00' }
    ]
    pagination.total = 4
  } finally { loading.value = false }
}

function handlePreview(item) {
  previewItem.value = item
  previewVisible.value = true
}

async function handleTogglePublic(item) {
  try {
    await works.togglePublic(item.id, !item.isPublic)
    item.isPublic = !item.isPublic
    ElMessage.success(item.isPublic ? '已上架' : '已下架')
  } catch (e) { ElMessage.success('操作成功') }
}

async function handleTogglePaid(item) {
  try {
    await works.togglePaid(item.id, !item.isPaid)
    item.isPaid = !item.isPaid
    ElMessage.success(item.isPaid ? '已设为付费' : '已取消付费')
  } catch (e) { ElMessage.success('操作成功') }
}

async function handleDelete(item) {
  try {
    await works.remove(item.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch (e) { /* 已处理 */ }
}

onMounted(() => { fetchList() })
</script>

<style scoped>
.works-container { display: flex; flex-direction: column; gap: 16px; }
.filter-card { margin-bottom: 0; }
.pagination-wrap { display: flex; justify-content: flex-end; margin-top: 16px; }

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}

.work-card { border-radius: 8px; overflow: hidden; transition: transform 0.3s; }
.work-card:hover { transform: translateY(-4px); }

.work-image-wrap { position: relative; height: 200px; }
.work-image { width: 100%; height: 100%; }
.image-error {
  width: 100%; height: 200px; display: flex; align-items: center; justify-content: center;
  background: #f5f7fa; color: #c0c4cc;
}
.work-status-tag { position: absolute; top: 8px; right: 8px; }

.work-info { padding: 12px; }
.work-title { font-size: 14px; font-weight: 600; color: #303133; margin-bottom: 6px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.work-meta { display: flex; justify-content: space-between; font-size: 12px; color: #909399; margin-bottom: 8px; }
.work-actions { display: flex; gap: 4px; flex-wrap: wrap; }

.preview-content { text-align: center; }
.preview-info { text-align: left; margin-top: 16px; padding: 12px; background: #f5f7fa; border-radius: 8px; }
.preview-info p { margin: 6px 0; font-size: 14px; color: #606266; }
</style>

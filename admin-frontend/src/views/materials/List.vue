<template>
  <div class="materials-container">
    <!-- 工具栏 -->
    <el-card shadow="never" class="toolbar-card">
      <el-row :gutter="16" align="middle">
        <el-col :xs="24" :sm="8">
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>新增素材
          </el-button>
        </el-col>
        <el-col :xs="24" :sm="16" style="text-align: right">
          <el-select v-model="filterType" placeholder="素材类型" clearable style="width: 130px; margin-right: 10px" @change="fetchList">
            <el-option label="图片" value="image" />
            <el-option label="视频" value="video" />
            <el-option label="模板" value="template" />
          </el-select>
          <el-input
            v-model="searchKey"
            placeholder="搜索素材名称"
            clearable
            style="width: 220px"
            @clear="fetchList"
            @keyup.enter="fetchList"
          >
            <template #append>
              <el-button @click="fetchList"><el-icon><Search /></el-icon></el-button>
            </template>
          </el-input>
        </el-col>
      </el-row>
    </el-card>

    <!-- 素材卡片列表 -->
    <div class="material-grid" v-loading="loading">
      <el-card
        v-for="item in tableData"
        :key="item.id"
        shadow="hover"
        class="material-card"
        :body-style="{ padding: '0' }"
      >
        <div class="material-preview">
          <el-image :src="item.previewUrl" fit="cover" class="preview-image" :preview-src-list="[item.previewUrl]" preview-teleported>
            <template #error>
              <div class="preview-error">
                <el-icon :size="36"><Files /></el-icon>
                <span>{{ typeText(item.type) }}</span>
              </div>
            </template>
          </el-image>
          <el-tag class="type-tag" size="small" :type="typeTagColor(item.type)">{{ typeText(item.type) }}</el-tag>
        </div>
        <div class="material-info">
          <div class="material-name">{{ item.name }}</div>
          <div class="material-category">{{ item.category }}</div>
          <div class="material-status">
            <el-tag :type="item.enabled ? 'success' : 'info'" size="small">
              {{ item.enabled ? '启用' : '禁用' }}
            </el-tag>
          </div>
          <div class="material-actions">
            <el-button type="primary" link size="small" @click="handleEdit(item)">编辑</el-button>
            <el-button :type="item.enabled ? 'warning' : 'success'" link size="small" @click="handleToggle(item)">
              {{ item.enabled ? '禁用' : '启用' }}
            </el-button>
            <el-popconfirm title="确认删除此素材？" @confirm="handleDelete(item)">
              <template #reference>
                <el-button type="danger" link size="small">删除</el-button>
              </template>
            </el-popconfirm>
          </div>
        </div>
      </el-card>
      <el-empty v-if="!tableData.length && !loading" description="暂无素材" />
    </div>

    <!-- 分页 -->
    <div class="pagination-wrap" v-if="pagination.total > 0">
      <Pagination v-model:current="pagination.page" v-model:size="pagination.pageSize" :total="pagination.total" @change="fetchList" />
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑素材' : '新增素材'"
      width="600px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="素材名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入素材名称" />
        </el-form-item>
        <el-form-item label="素材类型" prop="type">
          <el-select v-model="formData.type" style="width: 100%">
            <el-option label="图片" value="image" />
            <el-option label="视频" value="video" />
            <el-option label="模板" value="template" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-select v-model="formData.category" style="width: 100%">
            <el-option label="背景素材" value="背景素材" />
            <el-option label="人物素材" value="人物素材" />
            <el-option label="特效素材" value="特效素材" />
            <el-option label="模板素材" value="模板素材" />
          </el-select>
        </el-form-item>
        <el-form-item label="预览图">
          <el-input v-model="formData.previewUrl" placeholder="预览图URL或上传" />
        </el-form-item>
        <el-form-item label="文件地址">
          <el-input v-model="formData.fileUrl" placeholder="素材文件URL" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入素材描述" />
        </el-form-item>
        <el-form-item label="提示词模板">
          <el-input
            v-model="formData.promptTemplate"
            type="textarea"
            :rows="4"
            placeholder="使用该素材时的默认提示词模板，支持变量：{subject}, {style}, {scene}"
          />
        </el-form-item>
        <el-form-item label="启用状态">
          <el-switch v-model="formData.enabled" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Search, Files } from '@element-plus/icons-vue'
import { materials } from '@/api'
import Pagination from '@/components/Pagination.vue'

// 列表相关
const loading = ref(false)
const tableData = ref([])
const searchKey = ref('')
const filterType = ref('')
const pagination = reactive({ page: 1, pageSize: 12, total: 0 })

// 弹窗相关
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)

const formData = reactive({
  id: null, name: '', type: 'image', category: '',
  previewUrl: '', fileUrl: '', description: '',
  promptTemplate: '', enabled: true
})

const formRules = {
  name: [{ required: true, message: '请输入素材名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择素材类型', trigger: 'change' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

function typeText(type) {
  const map = { image: '图片', video: '视频', template: '模板' }
  return map[type] || type
}

function typeTagColor(type) {
  const map = { image: '', video: 'success', template: 'warning' }
  return map[type] || 'info'
}

/**
 * 获取素材列表
 */
async function fetchList() {
  loading.value = true
  try {
    const res = await materials.getList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchKey.value,
      type: filterType.value
    })
    tableData.value = res.data?.list || []
    pagination.total = res.data?.total || 0
  } catch (e) {
    tableData.value = [
      { id: 1, name: '赛博朋克城市背景', type: 'image', category: '背景素材', previewUrl: '', enabled: true },
      { id: 2, name: '樱花飘落特效', type: 'video', category: '特效素材', previewUrl: '', enabled: true },
      { id: 3, name: '日系校园模板', type: 'template', category: '模板素材', previewUrl: '', enabled: true },
      { id: 4, name: '古风山水背景', type: 'image', category: '背景素材', previewUrl: '', enabled: false },
      { id: 5, name: '光斑粒子特效', type: 'video', category: '特效素材', previewUrl: '', enabled: true },
      { id: 6, name: '人物写真模板', type: 'template', category: '模板素材', previewUrl: '', enabled: true }
    ]
    pagination.total = 6
  } finally { loading.value = false }
}

function handleAdd() {
  isEdit.value = false
  Object.assign(formData, {
    id: null, name: '', type: 'image', category: '',
    previewUrl: '', fileUrl: '', description: '',
    promptTemplate: '', enabled: true
  })
  dialogVisible.value = true
}

async function handleEdit(row) {
  isEdit.value = true
  Object.assign(formData, row)
  dialogVisible.value = true
}

async function handleSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  try {
    if (isEdit.value) {
      await materials.update(formData.id, formData)
      ElMessage.success('更新成功')
    } else {
      await materials.create(formData)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchList()
  } catch (e) { /* 已处理 */ }
  finally { submitLoading.value = false }
}

async function handleToggle(item) {
  try {
    await materials.toggle(item.id, !item.enabled)
    item.enabled = !item.enabled
    ElMessage.success(item.enabled ? '已启用' : '已禁用')
  } catch (e) { /* 已处理 */ }
}

async function handleDelete(item) {
  try {
    await materials.remove(item.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch (e) { /* 已处理 */ }
}

onMounted(() => { fetchList() })
</script>

<style scoped>
.materials-container { display: flex; flex-direction: column; gap: 16px; }
.toolbar-card { margin-bottom: 0; }
.pagination-wrap { display: flex; justify-content: flex-end; }

.material-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

.material-card { border-radius: 8px; overflow: hidden; transition: transform 0.3s; }
.material-card:hover { transform: translateY(-4px); }

.material-preview { position: relative; height: 160px; }
.preview-image { width: 100%; height: 100%; }
.preview-error {
  width: 100%; height: 160px; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 8px;
  background: #f5f7fa; color: #c0c4cc; font-size: 13px;
}
.type-tag { position: absolute; top: 8px; right: 8px; }

.material-info { padding: 12px; }
.material-name { font-size: 14px; font-weight: 600; color: #303133; margin-bottom: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.material-category { font-size: 12px; color: #909399; margin-bottom: 6px; }
.material-status { margin-bottom: 8px; }
.material-actions { display: flex; gap: 4px; }
</style>

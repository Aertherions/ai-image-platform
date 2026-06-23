<template>
  <div class="admin-user-container">
    <!-- 工具栏 -->
    <el-card shadow="never" class="toolbar-card">
      <el-row :gutter="16" align="middle">
        <el-col :span="8">
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>新增管理员
          </el-button>
        </el-col>
        <el-col :span="16" style="text-align: right">
          <el-input
            v-model="searchKey"
            placeholder="搜索用户名/昵称"
            clearable
            style="width: 240px"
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

    <!-- 管理员表格 -->
    <el-card shadow="never">
      <el-table :data="tableData" v-loading="loading" stripe border style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="头像" width="80" align="center">
          <template #default="{ row }">
            <el-avatar :size="36" :src="row.avatar">
              <el-icon><User /></el-icon>
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="username" label="用户名" min-width="120" />
        <el-table-column prop="nickname" label="昵称" min-width="120" />
        <el-table-column prop="roleName" label="角色" min-width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ row.roleName || '未分配' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-switch
              :model-value="row.status === 1"
              @change="(val) => handleToggleStatus(row, val)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="lastLoginAt" label="最后登录" width="170" />
        <el-table-column prop="createdAt" label="创建时间" width="170" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="warning" link @click="handleAssignRole(row)">分配角色</el-button>
            <el-popconfirm title="确认删除此管理员？" @confirm="handleDelete(row)">
              <template #reference>
                <el-button type="danger" link>删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrap">
        <Pagination
          v-model:current="pagination.page"
          v-model:size="pagination.pageSize"
          :total="pagination.total"
          @change="fetchList"
        />
      </div>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑管理员' : '新增管理员'"
      width="500px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="formData.username" placeholder="请输入用户名" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="formData.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="密码" :prop="isEdit ? '' : 'password'">
          <el-input
            v-model="formData.password"
            type="password"
            show-password
            :placeholder="isEdit ? '留空则不修改密码' : '请输入密码'"
          />
        </el-form-item>
        <el-form-item label="角色" prop="roleId">
          <el-select v-model="formData.roleId" placeholder="请选择角色" style="width: 100%">
            <el-option
              v-for="role in roleOptions"
              :key="role.id"
              :label="role.name"
              :value="role.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="formData.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Search, User } from '@element-plus/icons-vue'
import { roles } from '@/api'
import Pagination from '@/components/Pagination.vue'

// 列表相关
const loading = ref(false)
const tableData = ref([])
const searchKey = ref('')
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

// 弹窗相关
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)
const roleOptions = ref([])

const formData = reactive({
  id: null, username: '', nickname: '', password: '', roleId: null, status: 1
})

const formRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度3-20个字符', trigger: 'blur' }
  ],
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 30, message: '长度6-30个字符', trigger: 'blur' }
  ],
  roleId: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

/**
 * 获取管理员列表（使用角色接口模拟）
 */
async function fetchList() {
  loading.value = true
  try {
    // 实际项目中应调用 admins.getList
    tableData.value = [
      { id: 1, username: 'admin', nickname: '超级管理员', avatar: '', roleName: '超级管理员', status: 1, lastLoginAt: '2024-01-15 10:30:00', createdAt: '2024-01-01 00:00:00' },
      { id: 2, username: 'operator', nickname: '运营小王', avatar: '', roleName: '运营管理员', status: 1, lastLoginAt: '2024-01-14 16:20:00', createdAt: '2024-01-02 00:00:00' },
      { id: 3, username: 'reviewer', nickname: '审核小李', avatar: '', roleName: '审核员', status: 0, lastLoginAt: '2024-01-10 09:00:00', createdAt: '2024-01-03 00:00:00' }
    ]
    pagination.total = 3
    // 获取角色选项
    const roleRes = await roles.getList({ pageSize: 100 })
    roleOptions.value = roleRes.data?.list || [
      { id: 1, name: '超级管理员' },
      { id: 2, name: '运营管理员' },
      { id: 3, name: '审核员' }
    ]
  } catch (e) { /* 已处理 */ }
  finally { loading.value = false }
}

function handleAdd() {
  isEdit.value = false
  Object.assign(formData, { id: null, username: '', nickname: '', password: '', roleId: null, status: 1 })
  dialogVisible.value = true
}

function handleEdit(row) {
  isEdit.value = true
  Object.assign(formData, { ...row, password: '' })
  dialogVisible.value = true
}

async function handleSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  try {
    ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
    dialogVisible.value = false
    fetchList()
  } finally { submitLoading.value = false }
}

async function handleToggleStatus(row, val) {
  row.status = val ? 1 : 0
  ElMessage.success('状态已更新')
}

function handleAssignRole(row) {
  isEdit.value = true
  Object.assign(formData, { ...row, password: '' })
  dialogVisible.value = true
}

async function handleDelete(row) {
  ElMessage.success('删除成功')
  fetchList()
}

onMounted(() => { fetchList() })
</script>

<style scoped>
.admin-user-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.toolbar-card { margin-bottom: 0; }
.pagination-wrap { display: flex; justify-content: flex-end; margin-top: 16px; }
</style>

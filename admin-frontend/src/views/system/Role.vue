<template>
  <div class="role-container">
    <!-- 工具栏 -->
    <el-card shadow="never" class="toolbar-card">
      <el-row :gutter="16" align="middle">
        <el-col :span="12">
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>新增角色
          </el-button>
        </el-col>
        <el-col :span="12" style="text-align: right">
          <el-input
            v-model="searchKey"
            placeholder="搜索角色名称"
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

    <!-- 角色列表表格 -->
    <el-card shadow="never" class="table-card">
      <el-table :data="tableData" v-loading="loading" stripe border style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="角色名称" min-width="120" />
        <el-table-column prop="code" label="角色标识" min-width="120" />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="sort" label="排序" width="80" align="center" />
        <el-table-column prop="createdAt" label="创建时间" width="170" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="warning" link @click="handleAssignPerm(row)">分配权限</el-button>
            <el-popconfirm title="确认删除此角色？" @confirm="handleDelete(row)">
              <template #reference>
                <el-button type="danger" link>删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页 -->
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
      :title="isEdit ? '编辑角色' : '新增角色'"
      width="500px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="80px">
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色标识" prop="code">
          <el-input v-model="formData.code" placeholder="请输入角色标识（如：admin）" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入角色描述" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="formData.sort" :min="0" :max="999" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 分配权限弹窗 -->
    <el-dialog v-model="permDialogVisible" title="分配权限" width="500px" destroy-on-close>
      <div class="perm-role-name">当前角色：{{ currentRole?.name }}</div>
      <el-tree
        ref="treeRef"
        :data="menuTree"
        :props="{ label: 'name', children: 'children' }"
        show-checkbox
        node-key="id"
        :default-checked-keys="checkedMenuIds"
        check-strictly
        class="perm-tree"
      />
      <template #footer>
        <el-button @click="permDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="permLoading" @click="handleSavePerm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { roles, menus } from '@/api'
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
const formData = reactive({ id: null, name: '', code: '', description: '', sort: 0 })
const formRules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入角色标识', trigger: 'blur' }]
}

// 权限分配弹窗
const permDialogVisible = ref(false)
const permLoading = ref(false)
const currentRole = ref(null)
const treeRef = ref(null)
const menuTree = ref([])
const checkedMenuIds = ref([])

/**
 * 获取角色列表
 */
async function fetchList() {
  loading.value = true
  try {
    const res = await roles.getList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchKey.value
    })
    tableData.value = res.data?.list || []
    pagination.total = res.data?.total || 0
  } catch (e) {
    // 模拟数据
    tableData.value = [
      { id: 1, name: '超级管理员', code: 'super_admin', description: '拥有所有权限', sort: 1, createdAt: '2024-01-01 00:00:00' },
      { id: 2, name: '运营管理员', code: 'operator', description: '负责内容和用户管理', sort: 2, createdAt: '2024-01-02 00:00:00' },
      { id: 3, name: '审核员', code: 'reviewer', description: '负责作品审核', sort: 3, createdAt: '2024-01-03 00:00:00' }
    ]
    pagination.total = 3
  } finally {
    loading.value = false
  }
}

/**
 * 新增角色
 */
function handleAdd() {
  isEdit.value = false
  Object.assign(formData, { id: null, name: '', code: '', description: '', sort: 0 })
  dialogVisible.value = true
}

/**
 * 编辑角色
 */
function handleEdit(row) {
  isEdit.value = true
  Object.assign(formData, { ...row })
  dialogVisible.value = true
}

/**
 * 提交表单
 */
async function handleSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  try {
    if (isEdit.value) {
      await roles.update(formData.id, formData)
      ElMessage.success('更新成功')
    } else {
      await roles.create(formData)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchList()
  } catch (e) {
    // 错误已在拦截器处理
  } finally {
    submitLoading.value = false
  }
}

/**
 * 删除角色
 */
async function handleDelete(row) {
  try {
    await roles.remove(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch (e) { /* 已处理 */ }
}

/**
 * 打开分配权限弹窗
 */
async function handleAssignPerm(row) {
  currentRole.value = row
  permDialogVisible.value = true
  try {
    // 并行获取菜单树和已有权限
    const [menuRes, permRes] = await Promise.all([
      menus.getTree(),
      roles.getMenus(row.id)
    ])
    menuTree.value = menuRes.data || []
    checkedMenuIds.value = permRes.data || []
  } catch (e) {
    // 模拟菜单树
    menuTree.value = [
      { id: 1, name: '仪表盘', children: [] },
      { id: 2, name: '用户管理', children: [] },
      { id: 3, name: 'AI风格管理', children: [] },
      { id: 4, name: '作品管理', children: [] },
      { id: 5, name: '订单管理', children: [] },
      { id: 6, name: '系统管理', children: [
        { id: 61, name: '角色管理', children: [] },
        { id: 62, name: '菜单管理', children: [] },
        { id: 63, name: '管理员列表', children: [] },
        { id: 64, name: '系统配置', children: [] }
      ]}
    ]
    checkedMenuIds.value = [1, 2, 3]
  }
}

/**
 * 保存权限
 */
async function handleSavePerm() {
  permLoading.value = true
  try {
    const checkedIds = treeRef.value.getCheckedKeys()
    const halfCheckedIds = treeRef.value.getHalfCheckedKeys()
    const allIds = [...checkedIds, ...halfCheckedIds]
    await roles.assignMenus(currentRole.value.id, allIds)
    ElMessage.success('权限分配成功')
    permDialogVisible.value = false
  } catch (e) { /* 已处理 */ }
  finally { permLoading.value = false }
}

onMounted(() => {
  fetchList()
})
</script>

<style scoped>
.role-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.toolbar-card {
  margin-bottom: 0;
}

.table-card {
  margin-bottom: 0;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.perm-role-name {
  font-size: 14px;
  color: #606266;
  margin-bottom: 16px;
  padding: 8px 12px;
  background: #f5f7fa;
  border-radius: 4px;
}

.perm-tree {
  max-height: 400px;
  overflow-y: auto;
}
</style>

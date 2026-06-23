<template>
  <div class="menu-container">
    <!-- 工具栏 -->
    <el-card shadow="never" class="toolbar-card">
      <el-button type="primary" @click="handleAdd(null)">
        <el-icon><Plus /></el-icon>新增顶级菜单
      </el-button>
      <el-button @click="toggleAllRows">
        {{ expandAll ? '全部收起' : '全部展开' }}
      </el-button>
    </el-card>

    <!-- 菜单树形表格 -->
    <el-card shadow="never">
      <el-table
        ref="tableRef"
        :data="menuTree"
        v-loading="loading"
        row-key="id"
        border
        :default-expand-all="expandAll"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        style="width: 100%"
      >
        <el-table-column prop="name" label="菜单名称" min-width="180" />
        <el-table-column prop="icon" label="图标" width="80" align="center">
          <template #default="{ row }">
            <el-icon v-if="row.icon"><component :is="row.icon" /></el-icon>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="typeTagMap[row.type]" size="small">{{ typeTextMap[row.type] }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="path" label="路由路径" min-width="150" show-overflow-tooltip />
        <el-table-column prop="component" label="组件路径" min-width="180" show-overflow-tooltip />
        <el-table-column prop="permission" label="权限标识" min-width="150" show-overflow-tooltip />
        <el-table-column prop="sort" label="排序" width="70" align="center" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleAdd(row)" v-if="row.type !== 3">
              新增子级
            </el-button>
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-popconfirm title="确认删除此菜单？（将同时删除子菜单）" @confirm="handleDelete(row)">
              <template #reference>
                <el-button type="danger" link>删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑菜单' : '新增菜单'"
      width="600px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="上级菜单">
          <el-tree-select
            v-model="formData.parentId"
            :data="parentMenuOptions"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            placeholder="无（顶级菜单）"
            check-strictly
            clearable
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="菜单类型" prop="type">
          <el-radio-group v-model="formData.type">
            <el-radio :value="1">目录</el-radio>
            <el-radio :value="2">菜单</el-radio>
            <el-radio :value="3">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="菜单名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入菜单名称" />
        </el-form-item>
        <el-form-item label="路由路径" prop="path" v-if="formData.type !== 3">
          <el-input v-model="formData.path" placeholder="如：/system/role" />
        </el-form-item>
        <el-form-item label="组件路径" prop="component" v-if="formData.type === 2">
          <el-input v-model="formData.component" placeholder="如：system/Role" />
        </el-form-item>
        <el-form-item label="图标" v-if="formData.type !== 3">
          <el-input v-model="formData.icon" placeholder="Element Plus图标名称，如 Setting" />
        </el-form-item>
        <el-form-item label="权限标识" v-if="formData.type === 3">
          <el-input v-model="formData.permission" placeholder="如：system:role:create" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="formData.sort" :min="0" :max="999" />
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
import { Plus } from '@element-plus/icons-vue'
import { menus } from '@/api'

// 类型映射
const typeTextMap = { 1: '目录', 2: '菜单', 3: '按钮' }
const typeTagMap = { 1: '', 2: 'success', 3: 'warning' }

// 列表相关
const loading = ref(false)
const menuTree = ref([])
const expandAll = ref(true)
const tableRef = ref(null)

// 弹窗相关
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)
const parentMenuOptions = ref([])

const defaultFormData = {
  id: null, parentId: null, type: 2, name: '', path: '',
  component: '', icon: '', permission: '', sort: 0, status: 1
}
const formData = reactive({ ...defaultFormData })

const formRules = {
  name: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择菜单类型', trigger: 'change' }]
}

/**
 * 获取菜单树
 */
async function fetchMenuTree() {
  loading.value = true
  try {
    const res = await menus.getTree()
    menuTree.value = res.data || []
  } catch (e) {
    // 模拟数据
    menuTree.value = [
      {
        id: 1, name: '仪表盘', type: 2, path: '/dashboard', component: 'dashboard/Index',
        icon: 'Odometer', sort: 1, status: 1, children: []
      },
      {
        id: 2, name: '用户管理', type: 2, path: '/user/list', component: 'user-mgmt/Index',
        icon: 'User', sort: 2, status: 1, children: []
      },
      {
        id: 3, name: '系统管理', type: 1, path: '/system', icon: 'Setting', sort: 10, status: 1,
        children: [
          { id: 31, name: '角色管理', type: 2, path: '/system/role', component: 'system/Role', icon: 'UserFilled', sort: 1, status: 1, children: [] },
          { id: 32, name: '菜单管理', type: 2, path: '/system/menu', component: 'system/Menu', icon: 'Menu', sort: 2, status: 1, children: [] },
          { id: 33, name: '管理员列表', type: 2, path: '/system/user', component: 'system/User', icon: 'Avatar', sort: 3, status: 1, children: [] },
          { id: 34, name: '系统配置', type: 2, path: '/system/config', component: 'system/Config', icon: 'Operation', sort: 4, status: 1, children: [] }
        ]
      }
    ]
  } finally {
    loading.value = false
  }
}

/**
 * 切换全部展开/收起
 */
function toggleAllRows() {
  expandAll.value = !expandAll.value
  // 重新渲染表格
  const data = menuTree.value
  menuTree.value = []
  setTimeout(() => { menuTree.value = data }, 0)
}

/**
 * 新增菜单
 */
function handleAdd(parentRow) {
  isEdit.value = false
  Object.assign(formData, { ...defaultFormData })
  if (parentRow) {
    formData.parentId = parentRow.id
  }
  parentMenuOptions.value = menuTree.value
  dialogVisible.value = true
}

/**
 * 编辑菜单
 */
function handleEdit(row) {
  isEdit.value = true
  Object.assign(formData, { ...row })
  parentMenuOptions.value = menuTree.value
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
      await menus.update(formData.id, formData)
      ElMessage.success('更新成功')
    } else {
      await menus.create(formData)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchMenuTree()
  } catch (e) { /* 已处理 */ }
  finally { submitLoading.value = false }
}

/**
 * 删除菜单
 */
async function handleDelete(row) {
  try {
    await menus.remove(row.id)
    ElMessage.success('删除成功')
    fetchMenuTree()
  } catch (e) { /* 已处理 */ }
}

onMounted(() => {
  fetchMenuTree()
})
</script>

<style scoped>
.menu-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.toolbar-card {
  margin-bottom: 0;
}
</style>

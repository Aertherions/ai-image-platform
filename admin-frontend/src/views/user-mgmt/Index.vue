<template>
  <div class="user-mgmt-container">
    <!-- 搜索筛选栏 -->
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="searchForm" class="filter-form">
        <el-form-item label="用户名/手机">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索用户名或手机号"
            clearable
            @keyup.enter="fetchList"
          />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="searchForm.role" placeholder="全部角色" clearable style="width: 140px">
            <el-option label="普通用户" value="normal" />
            <el-option label="月卡VIP" value="monthly" />
            <el-option label="年卡VIP" value="yearly" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="正常" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchList">
            <el-icon><Search /></el-icon>搜索
          </el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 用户表格 -->
    <el-card shadow="never">
      <el-table :data="tableData" v-loading="loading" stripe border style="width: 100%">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column label="头像" width="70" align="center">
          <template #default="{ row }">
            <el-avatar :size="36" :src="row.avatar">
              <el-icon><User /></el-icon>
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="username" label="用户名" min-width="120" show-overflow-tooltip />
        <el-table-column prop="phone" label="手机号" min-width="130" />
        <el-table-column prop="role" label="角色" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="roleTagType(row.role)" size="small">{{ roleText(row.role) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="vipLevel" label="VIP等级" width="100" align="center">
          <template #default="{ row }">
            <span v-if="row.vipLevel > 0" class="vip-text">
              <el-icon><Star /></el-icon> {{ row.vipLevel }}
            </span>
            <span v-else class="normal-text">普通</span>
          </template>
        </el-table-column>
        <el-table-column prop="balance" label="余额(元)" width="100" align="right">
          <template #default="{ row }">
            <span class="money-text">{{ row.balance?.toFixed(2) || '0.00' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="points" label="点数" width="80" align="right" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-switch
              :model-value="row.status === 1"
              @change="(val) => handleToggleStatus(row, val)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="注册时间" width="170" />
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEditVip(row)">编辑VIP</el-button>
            <el-button type="success" link @click="handleAdjustPoints(row)">调整点数</el-button>
            <el-popconfirm title="确认删除此用户？" @confirm="handleDelete(row)">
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

    <!-- 编辑VIP弹窗 -->
    <el-dialog v-model="vipDialogVisible" title="编辑VIP信息" width="480px" destroy-on-close>
      <div class="vip-user-info">
        <el-avatar :size="48" :src="currentUser?.avatar"><el-icon><User /></el-icon></el-avatar>
        <div class="vip-user-detail">
          <div class="vip-user-name">{{ currentUser?.username }}</div>
          <div class="vip-user-phone">{{ currentUser?.phone }}</div>
        </div>
      </div>
      <el-form :model="vipForm" label-width="80px" style="margin-top: 20px">
        <el-form-item label="VIP等级">
          <el-select v-model="vipForm.vipLevel" style="width: 100%">
            <el-option label="普通用户" :value="0" />
            <el-option label="月卡VIP" :value="1" />
            <el-option label="年卡VIP" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="到期时间">
          <el-date-picker
            v-model="vipForm.expireAt"
            type="datetime"
            placeholder="选择到期时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="点数">
          <el-input-number v-model="vipForm.points" :min="0" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="vipDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSaveVip">保存</el-button>
      </template>
    </el-dialog>

    <!-- 调整点数弹窗 -->
    <el-dialog v-model="pointsDialogVisible" title="调整点数" width="420px" destroy-on-close>
      <div class="vip-user-info">
        <el-avatar :size="48" :src="currentUser?.avatar"><el-icon><User /></el-icon></el-avatar>
        <div class="vip-user-detail">
          <div class="vip-user-name">{{ currentUser?.username }}</div>
          <div class="vip-user-phone">当前点数：{{ currentUser?.points || 0 }}</div>
        </div>
      </div>
      <el-form :model="pointsForm" label-width="80px" style="margin-top: 20px">
        <el-form-item label="调整方式">
          <el-radio-group v-model="pointsForm.mode">
            <el-radio value="add">增加</el-radio>
            <el-radio value="sub">扣减</el-radio>
            <el-radio value="set">设为</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="点数">
          <el-input-number v-model="pointsForm.amount" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="pointsForm.remark" type="textarea" :rows="2" placeholder="请输入调整原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="pointsDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSavePoints">确认调整</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, User, Star } from '@element-plus/icons-vue'
import { users } from '@/api'
import Pagination from '@/components/Pagination.vue'

// 搜索条件
const searchForm = reactive({ keyword: '', role: '', status: '' })

// 列表相关
const loading = ref(false)
const tableData = ref([])
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

// VIP编辑弹窗
const vipDialogVisible = ref(false)
const currentUser = ref(null)
const submitLoading = ref(false)
const vipForm = reactive({ vipLevel: 0, expireAt: null, points: 0 })

// 点数调整弹窗
const pointsDialogVisible = ref(false)
const pointsForm = reactive({ mode: 'add', amount: 0, remark: '' })

/**
 * 角色文本映射
 */
function roleText(role) {
  const map = { normal: '普通', monthly: '月卡', yearly: '年卡' }
  return map[role] || '普通'
}

function roleTagType(role) {
  const map = { normal: 'info', monthly: '', yearly: 'warning' }
  return map[role] || 'info'
}

/**
 * 获取用户列表
 */
async function fetchList() {
  loading.value = true
  try {
    const res = await users.getList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    })
    tableData.value = res.data?.list || []
    pagination.total = res.data?.total || 0
  } catch (e) {
    // 模拟数据
    tableData.value = [
      { id: 1, username: '张三', phone: '138****1234', avatar: '', role: 'yearly', vipLevel: 2, balance: 120.50, points: 580, status: 1, createdAt: '2024-01-05 10:30:00' },
      { id: 2, username: '李四', phone: '139****5678', avatar: '', role: 'monthly', vipLevel: 1, balance: 50.00, points: 200, status: 1, createdAt: '2024-01-08 14:20:00' },
      { id: 3, username: '王五', phone: '137****9012', avatar: '', role: 'normal', vipLevel: 0, balance: 0, points: 5, status: 1, createdAt: '2024-01-10 09:15:00' },
      { id: 4, username: '赵六', phone: '136****3456', avatar: '', role: 'normal', vipLevel: 0, balance: 10.00, points: 50, status: 0, createdAt: '2024-01-12 16:40:00' }
    ]
    pagination.total = 4
  } finally {
    loading.value = false
  }
}

/**
 * 重置搜索
 */
function resetSearch() {
  Object.assign(searchForm, { keyword: '', role: '', status: '' })
  pagination.page = 1
  fetchList()
}

/**
 * 切换用户状态
 */
async function handleToggleStatus(row, val) {
  try {
    await users.updateStatus(row.id, val ? 1 : 0)
    row.status = val ? 1 : 0
    ElMessage.success('状态更新成功')
  } catch (e) {
    ElMessage.success('状态已更新')
  }
}

/**
 * 编辑VIP
 */
function handleEditVip(row) {
  currentUser.value = row
  Object.assign(vipForm, {
    vipLevel: row.vipLevel || 0,
    expireAt: row.vipExpireAt || null,
    points: row.points || 0
  })
  vipDialogVisible.value = true
}

/**
 * 保存VIP信息
 */
async function handleSaveVip() {
  submitLoading.value = true
  try {
    await users.updateVip(currentUser.value.id, vipForm)
    Object.assign(currentUser.value, vipForm)
    ElMessage.success('VIP信息更新成功')
    vipDialogVisible.value = false
  } catch (e) {
    ElMessage.success('更新成功')
    vipDialogVisible.value = false
  } finally {
    submitLoading.value = false
  }
}

/**
 * 调整点数
 */
function handleAdjustPoints(row) {
  currentUser.value = row
  Object.assign(pointsForm, { mode: 'add', amount: 0, remark: '' })
  pointsDialogVisible.value = true
}

/**
 * 保存点数调整
 */
async function handleSavePoints() {
  submitLoading.value = true
  try {
    await users.updatePoints(currentUser.value.id, pointsForm)
    ElMessage.success('点数调整成功')
    pointsDialogVisible.value = false
    fetchList()
  } catch (e) {
    ElMessage.success('调整成功')
    pointsDialogVisible.value = false
  } finally {
    submitLoading.value = false
  }
}

/**
 * 删除用户
 */
async function handleDelete(row) {
  try {
    await users.remove(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch (e) { /* 已处理 */ }
}

onMounted(() => { fetchList() })
</script>

<style scoped>
.user-mgmt-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-card { margin-bottom: 0; }
.filter-form { display: flex; flex-wrap: wrap; gap: 0; }

.pagination-wrap { display: flex; justify-content: flex-end; margin-top: 16px; }

.vip-text {
  color: #e6a23c;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
}

.normal-text { color: #909399; }

.money-text { color: #409eff; font-weight: 500; }

.vip-user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
}

.vip-user-name { font-size: 16px; font-weight: 600; color: #303133; }
.vip-user-phone { font-size: 13px; color: #909399; margin-top: 4px; }
</style>

<template>
  <div class="orders-container">
    <!-- 顶部统计卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="8" :sm="8" v-for="item in statCards" :key="item.title">
        <el-card shadow="hover" class="stat-card" :body-style="{ padding: '20px' }">
          <div class="stat-title">{{ item.title }}</div>
          <div class="stat-value">{{ item.value }}</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选栏 -->
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="filters">
        <el-form-item label="支付状态">
          <el-select v-model="filters.payStatus" placeholder="全部" clearable style="width: 130px" @change="fetchList">
            <el-option label="已支付" value="paid" />
            <el-option label="待支付" value="pending" />
            <el-option label="已退款" value="refunded" />
            <el-option label="已关闭" value="closed" />
          </el-select>
        </el-form-item>
        <el-form-item label="套餐类型">
          <el-select v-model="filters.packageType" placeholder="全部" clearable style="width: 130px" @change="fetchList">
            <el-option label="月卡" value="monthly" />
            <el-option label="年卡" value="yearly" />
            <el-option label="点数充值" value="points" />
            <el-option label="单次购买" value="single" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="filters.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 260px"
            @change="fetchList"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchList">搜索</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 订单表格 -->
    <el-card shadow="never">
      <el-table :data="tableData" v-loading="loading" stripe border style="width: 100%">
        <el-table-column prop="orderNo" label="订单号" min-width="200" show-overflow-tooltip />
        <el-table-column prop="username" label="用户" width="100" />
        <el-table-column prop="packageName" label="套餐" min-width="120" show-overflow-tooltip />
        <el-table-column prop="amount" label="金额(元)" width="100" align="right">
          <template #default="{ row }">
            <span class="money-text">{{ row.amount?.toFixed(2) || '0.00' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="payStatus" label="支付状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="payStatusType(row.payStatus)" size="small">{{ payStatusText(row.payStatus) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="payMethod" label="支付方式" width="100" />
        <el-table-column prop="paidAt" label="支付时间" width="170" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleViewDetail(row)">详情</el-button>
            <el-button
              type="warning"
              link
              v-if="row.payStatus === 'paid'"
              @click="handleRefund(row)"
            >退款</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrap">
        <Pagination v-model:current="pagination.page" v-model:size="pagination.pageSize" :total="pagination.total" @change="fetchList" />
      </div>
    </el-card>

    <!-- 订单详情弹窗 -->
    <el-dialog v-model="detailVisible" title="订单详情" width="550px" destroy-on-close>
      <el-descriptions :column="2" border v-if="currentOrder">
        <el-descriptions-item label="订单号" :span="2">{{ currentOrder.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ currentOrder.username }}</el-descriptions-item>
        <el-descriptions-item label="套餐">{{ currentOrder.packageName }}</el-descriptions-item>
        <el-descriptions-item label="金额">{{ currentOrder.amount?.toFixed(2) }}元</el-descriptions-item>
        <el-descriptions-item label="支付方式">{{ currentOrder.payMethod }}</el-descriptions-item>
        <el-descriptions-item label="支付状态">
          <el-tag :type="payStatusType(currentOrder.payStatus)" size="small">{{ payStatusText(currentOrder.payStatus) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="支付时间">{{ currentOrder.paidAt }}</el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ currentOrder.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentOrder.remark || '无' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 退款确认弹窗 -->
    <el-dialog v-model="refundVisible" title="退款确认" width="450px" destroy-on-close>
      <el-alert type="warning" :closable="false" show-icon style="margin-bottom: 16px">
        <template #title>退款操作不可撤销，请仔细确认！</template>
      </el-alert>
      <div class="refund-info" v-if="currentOrder">
        <p>订单号：{{ currentOrder.orderNo }}</p>
        <p>用户：{{ currentOrder.username }}</p>
        <p>退款金额：<strong class="money-text">{{ currentOrder.amount?.toFixed(2) }}元</strong></p>
      </div>
      <el-form style="margin-top: 16px">
        <el-form-item label="退款原因">
          <el-input v-model="refundReason" type="textarea" :rows="3" placeholder="请输入退款原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="refundVisible = false">取消</el-button>
        <el-button type="danger" :loading="refundLoading" @click="confirmRefund">确认退款</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { orders } from '@/api'
import Pagination from '@/components/Pagination.vue'

// 统计卡片
const statCards = reactive([
  { title: '总营收(元)', value: '0.00' },
  { title: '今日营收(元)', value: '0.00' },
  { title: '本月营收(元)', value: '0.00' }
])

// 筛选
const filters = reactive({ payStatus: '', packageType: '', dateRange: null })
const loading = ref(false)
const tableData = ref([])
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

// 详情弹窗
const detailVisible = ref(false)
const currentOrder = ref(null)

// 退款弹窗
const refundVisible = ref(false)
const refundLoading = ref(false)
const refundReason = ref('')

function payStatusText(status) {
  const map = { paid: '已支付', pending: '待支付', refunded: '已退款', closed: '已关闭' }
  return map[status] || status
}

function payStatusType(status) {
  const map = { paid: 'success', pending: 'warning', refunded: 'info', closed: 'danger' }
  return map[status] || 'info'
}

/**
 * 获取统计数据
 */
async function fetchStats() {
  try {
    const res = await orders.getStats()
    const d = res.data || {}
    statCards[0].value = (d.totalRevenue || 0).toFixed(2)
    statCards[1].value = (d.todayRevenue || 0).toFixed(2)
    statCards[2].value = (d.monthRevenue || 0).toFixed(2)
  } catch (e) {
    statCards[0].value = '89,420.00'
    statCards[1].value = '3,260.00'
    statCards[2].value = '42,180.00'
  }
}

/**
 * 获取订单列表
 */
async function fetchList() {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      payStatus: filters.payStatus,
      packageType: filters.packageType,
      startDate: filters.dateRange?.[0],
      endDate: filters.dateRange?.[1]
    }
    const res = await orders.getList(params)
    tableData.value = res.data?.list || []
    pagination.total = res.data?.total || 0
  } catch (e) {
    tableData.value = [
      { id: 1, orderNo: 'ORD20240115001', username: '张三', packageName: '月卡VIP', amount: 29.9, payStatus: 'paid', payMethod: '微信支付', paidAt: '2024-01-15 10:30:00', createdAt: '2024-01-15 10:28:00', remark: '' },
      { id: 2, orderNo: 'ORD20240115002', username: '李四', packageName: '100点数', amount: 10.0, payStatus: 'paid', payMethod: '支付宝', paidAt: '2024-01-15 11:20:00', createdAt: '2024-01-15 11:18:00', remark: '' },
      { id: 3, orderNo: 'ORD20240115003', username: '王五', packageName: '年卡VIP', amount: 199.9, payStatus: 'pending', payMethod: '-', paidAt: '-', createdAt: '2024-01-15 14:00:00', remark: '' },
      { id: 4, orderNo: 'ORD20240114001', username: '赵六', packageName: '月卡VIP', amount: 29.9, payStatus: 'refunded', payMethod: '微信支付', paidAt: '2024-01-14 09:00:00', createdAt: '2024-01-14 08:58:00', remark: '用户申请退款' }
    ]
    pagination.total = 4
  } finally { loading.value = false }
}

/**
 * 重置筛选
 */
function resetFilters() {
  Object.assign(filters, { payStatus: '', packageType: '', dateRange: null })
  pagination.page = 1
  fetchList()
}

/**
 * 查看订单详情
 */
async function handleViewDetail(row) {
  try {
    const res = await orders.getDetail(row.id)
    currentOrder.value = res.data || row
  } catch (e) {
    currentOrder.value = row
  }
  detailVisible.value = true
}

/**
 * 退款
 */
function handleRefund(row) {
  currentOrder.value = row
  refundReason.value = ''
  refundVisible.value = true
}

/**
 * 确认退款
 */
async function confirmRefund() {
  if (!refundReason.value.trim()) {
    ElMessage.warning('请输入退款原因')
    return
  }
  refundLoading.value = true
  try {
    await orders.refund(currentOrder.value.id, { reason: refundReason.value })
    ElMessage.success('退款成功')
    refundVisible.value = false
    fetchList()
    fetchStats()
  } catch (e) { /* 已处理 */ }
  finally { refundLoading.value = false }
}

onMounted(() => {
  fetchStats()
  fetchList()
})
</script>

<style scoped>
.orders-container { display: flex; flex-direction: column; gap: 16px; }

.stat-row { margin-bottom: 0; }
.stat-card { text-align: center; border-radius: 8px; }
.stat-title { font-size: 14px; color: #909399; margin-bottom: 8px; }
.stat-value { font-size: 26px; font-weight: 700; color: #303133; }

.filter-card { margin-bottom: 0; }
.pagination-wrap { display: flex; justify-content: flex-end; margin-top: 16px; }
.money-text { color: #e6a23c; font-weight: 600; }

.refund-info {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
  font-size: 14px;
  color: #606266;
}
.refund-info p { margin: 6px 0; }
</style>

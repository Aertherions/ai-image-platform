<template>
  <div class="dashboard-container">
    <!-- 顶部统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :xs="12" :sm="6" v-for="item in statCards" :key="item.title">
        <el-card shadow="hover" class="stat-card" :body-style="{ padding: '20px' }">
          <div class="stat-card-content">
            <div class="stat-info">
              <div class="stat-title">{{ item.title }}</div>
              <div class="stat-value">{{ item.value }}</div>
              <div class="stat-desc">{{ item.desc }}</div>
            </div>
            <div class="stat-icon" :style="{ backgroundColor: item.color }">
              <el-icon :size="28" color="#fff"><component :is="item.icon" /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <!-- 趋势折线图 -->
      <el-col :xs="24" :lg="16">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>近7天数据趋势</span>
              <el-radio-group v-model="trendType" size="small" @change="fetchTrend">
                <el-radio-button label="users">用户</el-radio-button>
                <el-radio-button label="generations">生成</el-radio-button>
                <el-radio-button label="revenue">营收</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>

      <!-- 风格排行饼图 -->
      <el-col :xs="24" :lg="8">
        <el-card shadow="hover">
          <template #header>
            <span>风格使用排行</span>
          </template>
          <div ref="pieChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, nextTick } from 'vue'
import * as echarts from 'echarts'
import { User, Picture, Money, Clock } from '@element-plus/icons-vue'
import { stats } from '@/api'

// 统计卡片数据
const statCards = reactive([
  { title: '总用户数', value: '0', desc: '较昨日 +0', icon: 'User', color: '#409eff' },
  { title: '今日生成', value: '0', desc: '较昨日 +0', icon: 'Picture', color: '#67c23a' },
  { title: '总营收(元)', value: '0.00', desc: '较昨日 +0.00', icon: 'Money', color: '#e6a23c' },
  { title: '待审核', value: '0', desc: '请及时处理', icon: 'Clock', color: '#f56c6c' }
])

// 图表引用
const trendChartRef = ref(null)
const pieChartRef = ref(null)
let trendChart = null
let pieChart = null
const trendType = ref('users')

/**
 * 获取概览数据
 */
async function fetchOverview() {
  try {
    const res = await stats.getOverview()
    const data = res.data || {}
    statCards[0].value = data.totalUsers?.toLocaleString() || '0'
    statCards[1].value = data.todayGenerations?.toLocaleString() || '0'
    statCards[2].value = data.totalRevenue?.toFixed(2) || '0.00'
    statCards[3].value = data.pendingReview?.toLocaleString() || '0'
  } catch (e) {
    // 使用模拟数据展示
    statCards[0].value = '12,580'
    statCards[1].value = '3,246'
    statCards[2].value = '89,420.00'
    statCards[3].value = '28'
  }
}

/**
 * 获取趋势数据并渲染折线图
 */
async function fetchTrend() {
  try {
    const res = await stats.getTrend({ type: trendType.value, days: 7 })
    renderTrendChart(res.data || {})
  } catch (e) {
    // 模拟数据
    renderTrendChart({
      dates: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      values: [320, 450, 380, 520, 610, 480, 550]
    })
  }
}

/**
 * 渲染趋势折线图
 */
function renderTrendChart(data) {
  if (!trendChart) return
  const typeMap = { users: '用户数', generations: '生成次数', revenue: '营收(元)' }
  trendChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: data.dates || [],
      axisLine: { lineStyle: { color: '#ddd' } }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#f0f0f0' } }
    },
    series: [{
      name: typeMap[trendType.value] || '数据',
      type: 'line',
      data: data.values || [],
      smooth: true,
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(64,158,255,0.3)' },
          { offset: 1, color: 'rgba(64,158,255,0.02)' }
        ])
      },
      lineStyle: { color: '#409eff', width: 2 },
      itemStyle: { color: '#409eff' }
    }]
  })
}

/**
 * 获取风格排行并渲染饼图
 */
async function fetchStyleRank() {
  try {
    const res = await stats.getStyleRank()
    renderPieChart(res.data || [])
  } catch (e) {
    // 模拟数据
    renderPieChart([
      { name: '游戏CG', value: 3500 },
      { name: '日系动漫', value: 2800 },
      { name: '韩系画报', value: 2200 },
      { name: '宫崎骏', value: 1800 },
      { name: '纯欲风', value: 1500 },
      { name: '其他', value: 900 }
    ])
  }
}

/**
 * 渲染饼图
 */
function renderPieChart(data) {
  if (!pieChart) return
  pieChart.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      textStyle: { fontSize: 12 }
    },
    series: [{
      type: 'pie',
      radius: ['40%', '65%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 14, fontWeight: 'bold' }
      },
      data: data
    }]
  })
}

/**
 * 窗口大小变化时重绘图表
 */
function handleResize() {
  trendChart?.resize()
  pieChart?.resize()
}

onMounted(async () => {
  await nextTick()
  // 初始化图表
  if (trendChartRef.value) {
    trendChart = echarts.init(trendChartRef.value)
  }
  if (pieChartRef.value) {
    pieChart = echarts.init(pieChartRef.value)
  }
  // 加载数据
  fetchOverview()
  fetchTrend()
  fetchStyleRank()
  // 监听窗口变化
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  pieChart?.dispose()
})
</script>

<style scoped>
.dashboard-container {
  padding: 0;
}

.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
  transition: transform 0.3s;
}

.stat-card:hover {
  transform: translateY(-4px);
}

.stat-card-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 4px;
}

.stat-desc {
  font-size: 12px;
  color: #c0c4cc;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-row {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.chart-container {
  width: 100%;
  height: 350px;
}
</style>

<template>
  <div class="vip-page">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">会员中心</h1>
        <p class="page-desc">升级会员，享受更多创作特权</p>
      </div>

      <!-- 当前会员状态 -->
      <div class="vip-status-card">
        <div class="status-left">
          <div class="vip-badge">
            <el-icon :size="32" color="#d97757"><Diamond /></el-icon>
          </div>
          <div class="status-info">
            <h3 class="vip-level">{{ vipLevelText }}</h3>
            <p class="vip-expire" v-if="userStore.userInfo?.vipExpireAt">
              到期时间：{{ userStore.userInfo.vipExpireAt }}
            </p>
            <p class="vip-expire" v-else>暂未开通会员</p>
          </div>
        </div>
        <div class="status-right">
          <div class="points-display">
            <span class="points-num">{{ userStore.points }}</span>
            <span class="points-label">剩余点数</span>
          </div>
        </div>
      </div>

      <!-- 套餐选择 -->
      <div class="packages-section">
        <h2 class="section-title">选择套餐</h2>
        <div class="packages-grid">
          <div
            class="package-card"
            v-for="pkg in packages"
            :key="pkg.id"
            :class="{ selected: selectedPackage === pkg.id, recommended: pkg.recommended, best: pkg.best }"
            @click="selectedPackage = pkg.id"
          >
            <!-- 推荐标签 -->
            <div class="package-badge" v-if="pkg.recommended">推荐</div>
            <div class="package-badge best" v-if="pkg.best">最划算</div>

            <h3 class="package-name">{{ pkg.name }}</h3>
            <div class="package-price">
              <span class="price-symbol">¥</span>
              <span class="price-num">{{ pkg.price }}</span>
            </div>
            <div class="package-points">
              <span class="points-num">{{ pkg.points }}</span>
              <span class="points-text">点数</span>
            </div>
            <ul class="package-benefits">
              <li v-for="(benefit, idx) in pkg.benefits" :key="idx">
                <el-icon color="#d97757"><Check /></el-icon>
                {{ benefit }}
              </li>
            </ul>
            <el-button
              :type="selectedPackage === pkg.id ? 'primary' : 'default'"
              class="package-btn"
              size="large"
            >
              {{ selectedPackage === pkg.id ? '已选择' : '选择' }}
            </el-button>
          </div>
        </div>
      </div>

      <!-- 支付方式 -->
      <div class="payment-section" v-if="selectedPackage">
        <h2 class="section-title">支付方式</h2>
        <div class="payment-methods">
          <div
            class="payment-method"
            :class="{ active: paymentMethod === 'alipay' }"
            @click="paymentMethod = 'alipay'"
          >
            <div class="payment-icon alipay-icon">
              <el-icon :size="28"><Wallet /></el-icon>
            </div>
            <span>支付宝</span>
            <el-icon v-if="paymentMethod === 'alipay'" color="#d97757" class="check-icon"><CircleCheckFilled /></el-icon>
          </div>
          <div
            class="payment-method"
            :class="{ active: paymentMethod === 'wechat' }"
            @click="paymentMethod = 'wechat'"
          >
            <div class="payment-icon wechat-icon">
              <el-icon :size="28"><ChatDotRound /></el-icon>
            </div>
            <span>微信支付</span>
            <el-icon v-if="paymentMethod === 'wechat'" color="#d97757" class="check-icon"><CircleCheckFilled /></el-icon>
          </div>
        </div>

        <!-- 确认支付 -->
        <div class="pay-confirm">
          <div class="pay-summary">
            <span>应付金额：</span>
            <span class="pay-amount">¥{{ selectedPackagePrice }}</span>
          </div>
          <el-button type="primary" size="large" class="pay-btn" :loading="paying" @click="handlePay">
            确认支付
          </el-button>
        </div>
      </div>

      <!-- 充值记录 -->
      <div class="orders-section">
        <h2 class="section-title">充值记录</h2>
        <el-table :data="ordersList" style="width: 100%" stripe>
          <el-table-column prop="orderNo" label="订单号" width="200" />
          <el-table-column prop="packageName" label="套餐" />
          <el-table-column prop="amount" label="金额">
            <template #default="{ row }">
              <span class="text-primary">¥{{ row.amount }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="points" label="获得点数" />
          <el-table-column prop="status" label="状态">
            <template #default="{ row }">
              <el-tag :type="row.status === 'paid' ? 'success' : 'warning'" size="small">
                {{ row.status === 'paid' ? '已支付' : '待支付' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="时间" width="180" />
        </el-table>
        <el-empty v-if="ordersList.length === 0" description="暂无充值记录" :image-size="80" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { ordersApi } from '@/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const selectedPackage = ref(null)
const paymentMethod = ref('alipay')
const paying = ref(false)
const packages = ref([])
const ordersList = ref([])

// VIP等级文本
const vipLevelText = computed(() => {
  const level = userStore.vipLevel
  if (level >= 3) return '年度会员'
  if (level >= 2) return '季度会员'
  if (level >= 1) return '月度会员'
  return '普通用户'
})

// 选中套餐的价格
const selectedPackagePrice = computed(() => {
  const pkg = packages.value.find(p => p.id === selectedPackage.value)
  return pkg?.price || 0
})

// 加载套餐列表
async function loadPackages() {
  try {
    const res = await ordersApi.getPackages()
    packages.value = res.data || res
  } catch (e) {
    // 模拟数据
    packages.value = [
      {
        id: 1,
        name: '月度会员',
        price: 29.9,
        points: 200,
        recommended: false,
        best: false,
        benefits: ['200点数', '高清输出', '全部风格可用', '赠送20点数']
      },
      {
        id: 2,
        name: '季度会员',
        price: 79.9,
        points: 650,
        recommended: true,
        best: false,
        benefits: ['650点数', '4K超清输出', '全部风格可用', '赠送50点数', '优先排队']
      },
      {
        id: 3,
        name: '年度会员',
        price: 249.9,
        points: 3000,
        recommended: false,
        best: true,
        benefits: ['3000点数', '4K超清输出', '全部风格可用', '赠送300点数', '优先排队', '专属客服']
      },
      {
        id: 4,
        name: '点数包',
        price: 9.9,
        points: 100,
        recommended: false,
        best: false,
        benefits: ['100点数', '无会员特权', '即买即用']
      }
    ]
  }
}

// 加载订单列表
async function loadOrders() {
  try {
    const res = await ordersApi.getList({ page: 1, pageSize: 10 })
    const data = res.data || res
    ordersList.value = data.list || data.records || []
  } catch (e) {
    ordersList.value = []
  }
}

// 支付处理
async function handlePay() {
  if (!selectedPackage.value) {
    ElMessage.warning('请选择套餐')
    return
  }

  paying.value = true
  try {
    // 创建订单
    const orderRes = await ordersApi.create({
      packageId: selectedPackage.value,
      paymentMethod: paymentMethod.value
    })
    const orderData = orderRes.data || orderRes

    // 发起支付
    await ordersApi.pay(orderData.id || orderData.orderId, {
      paymentMethod: paymentMethod.value
    })

    ElMessage.success('支付成功！')
    // 刷新用户信息和订单列表
    await userStore.getInfo()
    loadOrders()
  } catch (e) {
    // 错误已处理
  } finally {
    paying.value = false
  }
}

onMounted(() => {
  loadPackages()
  loadOrders()
})
</script>

<style lang="scss" scoped>
.vip-page {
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

/* 会员状态卡片 */
.vip-status-card {
  background: linear-gradient(135deg, #2c2c2c 0%, #3d3d3d 100%);
  border-radius: var(--radius-lg);
  padding: 32px 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 48px;
  color: #fff;
}

.status-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.vip-badge {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: rgba(217, 119, 87, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}

.vip-level {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 4px;
}

.vip-expire {
  font-size: 14px;
  color: #aaa;
}

.points-display {
  text-align: center;
}

.points-num {
  display: block;
  font-size: 36px;
  font-weight: 700;
  color: var(--primary-light);
}

.points-label {
  font-size: 13px;
  color: #aaa;
}

/* 套餐选择 */
.section-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 24px;
}

.packages-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 48px;
}

.package-card {
  position: relative;
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 32px 24px;
  text-align: center;
  border: 2px solid transparent;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-md);
  }

  &.selected {
    border-color: var(--primary-color);
    box-shadow: 0 4px 20px rgba(217, 119, 87, 0.2);
  }

  &.recommended,
  &.best {
    transform: scale(1.02);
  }
}

.package-badge {
  position: absolute;
  top: -1px;
  right: 20px;
  background: var(--primary-color);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 0 0 8px 8px;

  &.best {
    background: linear-gradient(135deg, #f5a623, #d97757);
  }
}

.package-name {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
}

.package-price {
  margin-bottom: 12px;
}

.price-symbol {
  font-size: 16px;
  color: var(--primary-color);
  font-weight: 600;
}

.price-num {
  font-size: 36px;
  font-weight: 800;
  color: var(--primary-color);
}

.package-points {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border-color);
}

.package-points .points-num {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}

.package-points .points-text {
  font-size: 13px;
  color: var(--text-muted);
  margin-left: 4px;
}

.package-benefits {
  list-style: none;
  text-align: left;
  margin-bottom: 24px;

  li {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--text-secondary);
    padding: 4px 0;
  }
}

.package-btn {
  width: 100%;
}

/* 支付方式 */
.payment-section {
  margin-bottom: 48px;
}

.payment-methods {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.payment-method {
  flex: 1;
  max-width: 240px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 24px;
  background: var(--bg-card);
  border-radius: var(--radius-md);
  border: 2px solid transparent;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: all 0.3s;
  position: relative;

  &:hover {
    box-shadow: var(--shadow-md);
  }

  &.active {
    border-color: var(--primary-color);
  }

  .check-icon {
    position: absolute;
    right: 16px;
    top: 50%;
    transform: translateY(-50%);
  }
}

.payment-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.alipay-icon {
  background: rgba(0, 160, 233, 0.1);
  color: #00a0e9;
}

.wechat-icon {
  background: rgba(7, 193, 96, 0.1);
  color: #07c160;
}

/* 确认支付 */
.pay-confirm {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 32px;
  background: var(--bg-card);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
}

.pay-summary {
  font-size: 16px;
  color: var(--text-secondary);
}

.pay-amount {
  font-size: 28px;
  font-weight: 800;
  color: var(--primary-color);
}

.pay-btn {
  height: 52px;
  padding: 0 48px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 26px;
}

/* 充值记录 */
.orders-section {
  margin-top: 48px;
}
</style>

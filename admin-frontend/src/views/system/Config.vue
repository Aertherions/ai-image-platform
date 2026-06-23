<template>
  <div class="config-container">
    <el-form :model="configData" label-width="140px" v-loading="loading">
      <!-- 基础配置 -->
      <el-card shadow="hover" class="config-card">
        <template #header>
          <div class="card-title">
            <el-icon><InfoFilled /></el-icon>
            <span>基础配置</span>
          </div>
        </template>
        <el-form-item label="网站名称">
          <el-input v-model="configData.siteName" placeholder="请输入网站名称" />
        </el-form-item>
        <el-form-item label="网站域名">
          <el-input v-model="configData.siteDomain" placeholder="如：https://example.com" />
        </el-form-item>
        <el-form-item label="每日免费次数">
          <el-input-number v-model="configData.dailyFreeCount" :min="0" :max="999" />
          <span class="form-tip">普通用户每日免费生成次数</span>
        </el-form-item>
        <el-form-item label="网站Logo">
          <el-input v-model="configData.siteLogo" placeholder="Logo图片URL" />
        </el-form-item>
        <el-form-item label="网站描述">
          <el-input v-model="configData.siteDescription" type="textarea" :rows="2" placeholder="网站SEO描述" />
        </el-form-item>
      </el-card>

      <!-- 会员定价 -->
      <el-card shadow="hover" class="config-card">
        <template #header>
          <div class="card-title">
            <el-icon><VIPCard /></el-icon>
            <span>会员定价</span>
          </div>
        </template>
        <el-form-item label="月卡价格(元)">
          <el-input-number v-model="configData.monthlyPrice" :min="0" :precision="2" :step="1" />
        </el-form-item>
        <el-form-item label="年卡价格(元)">
          <el-input-number v-model="configData.yearlyPrice" :min="0" :precision="2" :step="10" />
        </el-form-item>
        <el-form-item label="点数单价(元)">
          <el-input-number v-model="configData.pointPrice" :min="0" :precision="2" :step="0.1" />
          <span class="form-tip">每点数对应的人民币价格</span>
        </el-form-item>
        <el-form-item label="VIP月卡点数">
          <el-input-number v-model="configData.monthlyPoints" :min="0" />
        </el-form-item>
        <el-form-item label="VIP年卡点数">
          <el-input-number v-model="configData.yearlyPoints" :min="0" />
        </el-form-item>
      </el-card>

      <!-- 存储配置 -->
      <el-card shadow="hover" class="config-card">
        <template #header>
          <div class="card-title">
            <el-icon><Upload /></el-icon>
            <span>存储配置 (OSS)</span>
          </div>
        </template>
        <el-form-item label="存储类型">
          <el-select v-model="configData.storageType" style="width: 200px">
            <el-option label="阿里云OSS" value="aliyun" />
            <el-option label="腾讯云COS" value="tencent" />
            <el-option label="七牛云" value="qiniu" />
          </el-select>
        </el-form-item>
        <el-form-item label="AccessKey ID">
          <el-input v-model="configData.ossAccessKey" placeholder="请输入AccessKey ID" />
        </el-form-item>
        <el-form-item label="AccessKey Secret">
          <el-input v-model="configData.ossAccessSecret" type="password" show-password placeholder="请输入AccessKey Secret" />
        </el-form-item>
        <el-form-item label="Bucket名称">
          <el-input v-model="configData.ossBucket" placeholder="请输入Bucket名称" />
        </el-form-item>
        <el-form-item label="Region/节点">
          <el-input v-model="configData.ossRegion" placeholder="如：oss-cn-hangzhou" />
        </el-form-item>
        <el-form-item label="CDN域名">
          <el-input v-model="configData.cdnDomain" placeholder="如：https://cdn.example.com" />
        </el-form-item>
      </el-card>

      <!-- AI接口配置 -->
      <el-card shadow="hover" class="config-card">
        <template #header>
          <div class="card-title">
            <el-icon><Cpu /></el-icon>
            <span>AI接口配置</span>
          </div>
        </template>
        <el-form-item label="API地址">
          <el-input v-model="configData.aiApiUrl" placeholder="AI接口地址" />
        </el-form-item>
        <el-form-item label="API密钥">
          <el-input v-model="configData.aiApiKey" type="password" show-password placeholder="AI接口密钥" />
        </el-form-item>
        <el-form-item label="模型名称">
          <el-input v-model="configData.aiModel" placeholder="如：stable-diffusion-v1-5" />
        </el-form-item>
        <el-form-item label="单次最大生成数">
          <el-input-number v-model="configData.aiMaxBatch" :min="1" :max="10" />
        </el-form-item>
        <el-form-item label="请求超时(秒)">
          <el-input-number v-model="configData.aiTimeout" :min="10" :max="300" />
        </el-form-item>
      </el-card>

      <!-- World/支付接口配置 -->
      <el-card shadow="hover" class="config-card">
        <template #header>
          <div class="card-title">
            <el-icon><Wallet /></el-icon>
            <span>支付接口配置</span>
          </div>
        </template>
        <el-form-item label="支付渠道">
          <el-select v-model="configData.payChannel" style="width: 200px">
            <el-option label="微信支付" value="wechat" />
            <el-option label="支付宝" value="alipay" />
            <el-option label="易支付" value="epay" />
          </el-select>
        </el-form-item>
        <el-form-item label="API密钥">
          <el-input v-model="configData.payApiKey" type="password" show-password placeholder="支付接口密钥" />
        </el-form-item>
        <el-form-item label="商户ID">
          <el-input v-model="configData.payMerchantId" placeholder="请输入商户ID" />
        </el-form-item>
        <el-form-item label="回调地址">
          <el-input v-model="configData.payNotifyUrl" placeholder="支付回调通知地址" />
        </el-form-item>
      </el-card>

      <!-- 保存按钮 -->
      <div class="save-btn-wrap">
        <el-button type="primary" size="large" :loading="saving" @click="handleSave">
          保存所有配置
        </el-button>
        <el-button size="large" @click="fetchConfig">重置</el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { InfoFilled, Upload, Cpu, Wallet } from '@element-plus/icons-vue'
import { system } from '@/api'

// VIPCard 图标兼容
const VIPCard = InfoFilled

const loading = ref(false)
const saving = ref(false)

// 配置数据
const configData = reactive({
  // 基础配置
  siteName: 'AI图文生成平台',
  siteDomain: 'https://ai-image.example.com',
  dailyFreeCount: 5,
  siteLogo: '',
  siteDescription: 'AI驱动的图文创作平台',
  // 会员定价
  monthlyPrice: 29.9,
  yearlyPrice: 199.9,
  pointPrice: 0.1,
  monthlyPoints: 500,
  yearlyPoints: 8000,
  // 存储配置
  storageType: 'aliyun',
  ossAccessKey: '',
  ossAccessSecret: '',
  ossBucket: '',
  ossRegion: 'oss-cn-hangzhou',
  cdnDomain: '',
  // AI接口
  aiApiUrl: '',
  aiApiKey: '',
  aiModel: 'stable-diffusion-v1-5',
  aiMaxBatch: 4,
  aiTimeout: 60,
  // 支付配置
  payChannel: 'wechat',
  payApiKey: '',
  payMerchantId: '',
  payNotifyUrl: ''
})

/**
 * 获取配置
 */
async function fetchConfig() {
  loading.value = true
  try {
    const res = await system.getAll()
    if (res.data) {
      Object.assign(configData, res.data)
    }
  } catch (e) {
    // 使用默认数据
  } finally {
    loading.value = false
  }
}

/**
 * 保存配置
 */
async function handleSave() {
  saving.value = true
  try {
    await system.update(configData)
    ElMessage.success('配置保存成功')
  } catch (e) { /* 已处理 */ }
  finally { saving.value = false }
}

onMounted(() => {
  fetchConfig()
})
</script>

<style scoped>
.config-container {
  max-width: 900px;
}

.config-card {
  margin-bottom: 20px;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
}

.form-tip {
  margin-left: 12px;
  font-size: 12px;
  color: #909399;
}

.save-btn-wrap {
  display: flex;
  justify-content: center;
  padding: 30px 0;
}
</style>

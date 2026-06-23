<template>
  <div class="profile-page">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">个人中心</h1>
        <p class="page-desc">管理你的账户信息</p>
      </div>

      <div class="profile-layout">
        <!-- 左侧：用户信息卡片 -->
        <div class="profile-sidebar">
          <div class="user-card">
            <div class="user-avatar">
              <el-avatar :size="80" :src="userStore.avatar || undefined">
                {{ userStore.username?.charAt(0)?.toUpperCase() || 'U' }}
              </el-avatar>
            </div>
            <h3 class="user-name">{{ userStore.username || '未登录' }}</h3>
            <p class="user-phone">{{ userStore.userInfo?.phone || '-' }}</p>
            <p class="user-email">{{ userStore.userInfo?.email || '未绑定邮箱' }}</p>
            <div class="user-since" v-if="userStore.userInfo?.createdAt">
              注册时间：{{ userStore.userInfo.createdAt }}
            </div>
          </div>

          <!-- 账户统计 -->
          <div class="account-stats">
            <div class="stat-item">
              <span class="stat-num">{{ accountStats.totalGenerations }}</span>
              <span class="stat-label">总生成次数</span>
            </div>
            <div class="stat-item">
              <span class="stat-num">{{ userStore.points }}</span>
              <span class="stat-label">剩余点数</span>
            </div>
            <div class="stat-item">
              <span class="stat-num">{{ accountStats.vipExpire || '无' }}</span>
              <span class="stat-label">会员到期</span>
            </div>
          </div>

          <!-- 快捷入口 -->
          <div class="quick-links">
            <div class="link-item" @click="$router.push('/works')">
              <el-icon :size="20"><Picture /></el-icon>
              <span>我的作品</span>
              <el-icon class="arrow"><ArrowRight /></el-icon>
            </div>
            <div class="link-item" @click="$router.push('/vip')">
              <el-icon :size="20"><Diamond /></el-icon>
              <span>我的订单</span>
              <el-icon class="arrow"><ArrowRight /></el-icon>
            </div>
          </div>
        </div>

        <!-- 右侧：编辑区域 -->
        <div class="profile-main">
          <!-- 编辑资料 -->
          <div class="form-section">
            <h2 class="section-title">编辑资料</h2>
            <el-form
              ref="profileFormRef"
              :model="profileForm"
              :rules="profileRules"
              label-width="80px"
              class="profile-form"
            >
              <el-form-item label="用户名" prop="username">
                <el-input v-model="profileForm.username" placeholder="请输入用户名" />
              </el-form-item>
              <el-form-item label="手机号" prop="phone">
                <el-input v-model="profileForm.phone" placeholder="请输入手机号" />
              </el-form-item>
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="profileForm.email" placeholder="请输入邮箱" />
              </el-form-item>
              <el-form-item label="个人简介" prop="bio">
                <el-input v-model="profileForm.bio" type="textarea" :rows="3" placeholder="介绍一下自己..." />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="savingProfile" @click="handleSaveProfile">
                  保存修改
                </el-button>
              </el-form-item>
            </el-form>
          </div>

          <!-- 修改密码 -->
          <div class="form-section">
            <h2 class="section-title">修改密码</h2>
            <el-form
              ref="passwordFormRef"
              :model="passwordForm"
              :rules="passwordRules"
              label-width="100px"
              class="profile-form"
            >
              <el-form-item label="当前密码" prop="oldPassword">
                <el-input v-model="passwordForm.oldPassword" type="password" show-password placeholder="请输入当前密码" />
              </el-form-item>
              <el-form-item label="新密码" prop="newPassword">
                <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="请输入新密码（至少6位）" />
              </el-form-item>
              <el-form-item label="确认新密码" prop="confirmPassword">
                <el-input v-model="passwordForm.confirmPassword" type="password" show-password placeholder="请再次输入新密码" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="savingPassword" @click="handleChangePassword">
                  修改密码
                </el-button>
              </el-form-item>
            </el-form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { profileApi } from '@/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const profileFormRef = ref(null)
const passwordFormRef = ref(null)
const savingProfile = ref(false)
const savingPassword = ref(false)

const accountStats = ref({
  totalGenerations: 0,
  vipExpire: '无'
})

// 资料表单
const profileForm = reactive({
  username: '',
  phone: '',
  email: '',
  bio: ''
})

const profileRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度为3-20个字符', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

// 密码表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入当前密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

// 初始化表单数据
function initFormData() {
  const info = userStore.userInfo
  if (info) {
    profileForm.username = info.username || ''
    profileForm.phone = info.phone || ''
    profileForm.email = info.email || ''
    profileForm.bio = info.bio || ''

    accountStats.value = {
      totalGenerations: info.totalGenerations || 0,
      vipExpire: info.vipExpireAt || '无'
    }
  }
}

// 保存资料
async function handleSaveProfile() {
  const valid = await profileFormRef.value.validate().catch(() => false)
  if (!valid) return

  savingProfile.value = true
  try {
    await profileApi.updateInfo(profileForm)
    ElMessage.success('资料更新成功')
    await userStore.getInfo()
  } catch (e) {
    // 错误已处理
  } finally {
    savingProfile.value = false
  }
}

// 修改密码
async function handleChangePassword() {
  const valid = await passwordFormRef.value.validate().catch(() => false)
  if (!valid) return

  savingPassword.value = true
  try {
    await profileApi.changePassword({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    })
    ElMessage.success('密码修改成功')
    // 清空表单
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
  } catch (e) {
    // 错误已处理
  } finally {
    savingPassword.value = false
  }
}

onMounted(async () => {
  if (!userStore.userInfo) {
    await userStore.getInfo()
  }
  initFormData()
})
</script>

<style lang="scss" scoped>
.profile-page {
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

.profile-layout {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 32px;
  align-items: start;
}

/* 左侧边栏 */
.profile-sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.user-card {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 32px 24px;
  text-align: center;
  box-shadow: var(--shadow-sm);
}

.user-avatar {
  margin-bottom: 16px;
}

.user-name {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.user-phone {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.user-email {
  font-size: 14px;
  color: var(--text-muted);
  margin-bottom: 12px;
}

.user-since {
  font-size: 12px;
  color: var(--text-muted);
  padding-top: 12px;
  border-top: 1px solid var(--border-color);
}

/* 账户统计 */
.account-stats {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 24px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  box-shadow: var(--shadow-sm);
}

.account-stats .stat-item {
  text-align: center;
}

.account-stats .stat-num {
  display: block;
  font-size: 20px;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 4px;
}

.account-stats .stat-label {
  font-size: 12px;
  color: var(--text-muted);
}

/* 快捷入口 */
.quick-links {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 8px;
  box-shadow: var(--shadow-sm);
}

.link-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background 0.3s;
  font-size: 14px;
  color: var(--text-primary);

  &:hover {
    background: rgba(217, 119, 87, 0.06);
    color: var(--primary-color);
  }

  .arrow {
    margin-left: auto;
    color: var(--text-muted);
  }
}

/* 右侧主区域 */
.profile-main {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-section {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 32px;
  box-shadow: var(--shadow-sm);
}

.section-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color);
}

.profile-form {
  max-width: 500px;
}
</style>

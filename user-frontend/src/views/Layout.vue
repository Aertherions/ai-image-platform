<template>
  <div class="layout">
    <!-- 顶部导航栏 -->
    <header class="navbar">
      <div class="navbar-inner container">
        <!-- Logo -->
        <div class="navbar-logo" @click="$router.push('/')">
          <el-icon :size="28" color="#d97757"><MagicStick /></el-icon>
          <span class="logo-text">AI创作平台</span>
        </div>

        <!-- 导航菜单 -->
        <nav class="navbar-menu">
          <router-link to="/" class="nav-item" active-class="active" :class="{ active: $route.path === '/' }">
            首页
          </router-link>
          <router-link to="/styles" class="nav-item" active-class="active">
            风格选择
          </router-link>
          <router-link to="/gallery" class="nav-item" active-class="active">
            作品广场
          </router-link>
          <router-link to="/vip" class="nav-item" active-class="active">
            会员中心
          </router-link>
        </nav>

        <!-- 右侧操作区 -->
        <div class="navbar-actions">
          <template v-if="userStore.isLoggedIn">
            <router-link to="/profile" class="user-area">
              <el-avatar :size="32" :src="userStore.avatar || undefined">
                {{ userStore.username?.charAt(0)?.toUpperCase() || 'U' }}
              </el-avatar>
              <span class="user-name">{{ userStore.username }}</span>
            </router-link>
            <el-dropdown trigger="click" @command="handleCommand">
              <el-button text>
                <el-icon><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="profile">
                    <el-icon><User /></el-icon>个人中心
                  </el-dropdown-item>
                  <el-dropdown-item command="works">
                    <el-icon><Picture /></el-icon>我的作品
                  </el-dropdown-item>
                  <el-dropdown-item command="vip">
                    <el-icon><Diamond /></el-icon>会员中心
                  </el-dropdown-item>
                  <el-dropdown-item divided command="logout">
                    <el-icon><SwitchButton /></el-icon>退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <template v-else>
            <el-button type="primary" plain @click="$router.push('/login')">登录</el-button>
            <el-button type="primary" @click="$router.push('/register')">注册</el-button>
          </template>
        </div>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="main-content">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <!-- 底部Footer -->
    <footer class="footer">
      <div class="container">
        <div class="footer-inner">
          <div class="footer-brand">
            <el-icon :size="24" color="#d97757"><MagicStick /></el-icon>
            <span>AI智能创作平台</span>
          </div>
          <div class="footer-links">
            <router-link to="/styles">风格选择</router-link>
            <router-link to="/gallery">作品广场</router-link>
            <router-link to="/vip">会员中心</router-link>
            <router-link to="/profile">个人中心</router-link>
          </div>
          <div class="footer-copyright">
            &copy; {{ new Date().getFullYear() }} AI创作平台. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { useUserStore } from '@/store/user'
import { useRouter } from 'vue-router'

const userStore = useUserStore()
const router = useRouter()

// 下拉菜单命令处理
function handleCommand(command) {
  switch (command) {
    case 'profile':
      router.push('/profile')
      break
    case 'works':
      router.push('/works')
      break
    case 'vip':
      router.push('/vip')
      break
    case 'logout':
      userStore.logout()
      break
  }
}
</script>

<style lang="scss" scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border-color);
  height: 64px;
}

.navbar-inner {
  display: flex;
  align-items: center;
  height: 64px;
  gap: 40px;
}

.navbar-logo {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  flex-shrink: 0;

  .logo-text {
    font-size: 18px;
    font-weight: 700;
    color: var(--text-primary);
  }
}

.navbar-menu {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;

  .nav-item {
    padding: 8px 16px;
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: 15px;
    font-weight: 500;
    transition: all 0.3s;

    &:hover {
      color: var(--primary-color);
      background: rgba(217, 119, 87, 0.06);
    }

    &.active {
      color: var(--primary-color);
      background: rgba(217, 119, 87, 0.1);
    }
  }
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.user-area {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  transition: background 0.3s;

  &:hover {
    background: rgba(0, 0, 0, 0.04);
  }

  .user-name {
    font-size: 14px;
    color: var(--text-primary);
    font-weight: 500;
  }
}

.main-content {
  flex: 1;
}

.footer {
  background: #2c2c2c;
  color: #ccc;
  padding: 40px 0 24px;
  margin-top: 60px;
}

.footer-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}

.footer-links {
  display: flex;
  gap: 24px;

  a {
    color: #aaa;
    font-size: 14px;
    transition: color 0.3s;

    &:hover {
      color: var(--primary-light);
    }
  }
}

.footer-copyright {
  font-size: 13px;
  color: #777;
}
</style>

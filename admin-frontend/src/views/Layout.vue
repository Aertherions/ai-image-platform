<template>
  <el-container class="layout-container">
    <!-- 左侧侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '220px'" class="layout-aside">
      <div class="aside-header">
        <img src="" alt="" class="logo-img" v-show="false" />
        <span v-show="!isCollapse" class="logo-text">AI图文管理</span>
        <span v-show="isCollapse" class="logo-text-mini">AI</span>
      </div>
      <el-scrollbar class="aside-scrollbar">
        <el-menu
          :default-active="activeMenu"
          :collapse="isCollapse"
          :collapse-transition="false"
          router
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409eff"
          class="aside-menu"
        >
          <!-- 仪表盘 -->
          <el-menu-item index="/dashboard">
            <el-icon><Odometer /></el-icon>
            <template #title>仪表盘</template>
          </el-menu-item>

          <!-- 用户管理 -->
          <el-menu-item index="/user/list">
            <el-icon><User /></el-icon>
            <template #title>用户管理</template>
          </el-menu-item>

          <!-- AI风格管理 -->
          <el-menu-item index="/ai-style/list">
            <el-icon><Brush /></el-icon>
            <template #title>AI风格管理</template>
          </el-menu-item>

          <!-- 作品审核 -->
          <el-menu-item index="/works/list">
            <el-icon><Picture /></el-icon>
            <template #title>作品审核</template>
          </el-menu-item>

          <!-- 订单管理 -->
          <el-menu-item index="/orders/list">
            <el-icon><List /></el-icon>
            <template #title>订单管理</template>
          </el-menu-item>

          <!-- 素材管理 -->
          <el-menu-item index="/materials/list">
            <el-icon><Files /></el-icon>
            <template #title>素材管理</template>
          </el-menu-item>

          <!-- 系统管理 -->
          <el-sub-menu index="system">
            <template #title>
              <el-icon><Setting /></el-icon>
              <span>系统管理</span>
            </template>
            <el-menu-item index="/system/role">
              <el-icon><UserFilled /></el-icon>
              <template #title>角色管理</template>
            </el-menu-item>
            <el-menu-item index="/system/menu">
              <el-icon><Menu /></el-icon>
              <template #title>菜单管理</template>
            </el-menu-item>
            <el-menu-item index="/system/user">
              <el-icon><Avatar /></el-icon>
              <template #title>管理员列表</template>
            </el-menu-item>
            <el-menu-item index="/system/config">
              <el-icon><Operation /></el-icon>
              <template #title>系统配置</template>
            </el-menu-item>
          </el-sub-menu>
        </el-menu>
      </el-scrollbar>
    </el-aside>

    <!-- 右侧内容区 -->
    <el-container class="layout-main">
      <!-- 顶部导航 -->
      <el-header class="layout-header">
        <div class="header-left">
          <!-- 折叠按钮 -->
          <el-icon class="collapse-btn" @click="toggleCollapse">
            <Expand v-if="isCollapse" />
            <Fold v-else />
          </el-icon>
          <!-- 面包屑 -->
          <el-breadcrumb separator="/" class="breadcrumb">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-if="$route.meta.parent">
              {{ $route.meta.parent }}
            </el-breadcrumb-item>
            <el-breadcrumb-item>{{ $route.meta.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <!-- 管理员信息 -->
          <el-dropdown trigger="click" @command="handleCommand">
            <span class="admin-info">
              <el-avatar :size="32" :src="userStore.userInfo?.avatar">
                <el-icon><User /></el-icon>
              </el-avatar>
              <span class="admin-name">{{ userStore.userInfo?.nickname || '管理员' }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 主内容区 -->
      <el-main class="layout-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/store/user'
import {
  Odometer, User, Brush, Picture, List, Files, Setting,
  UserFilled, Menu, Avatar, Operation, Expand, Fold,
  ArrowDown, SwitchButton
} from '@element-plus/icons-vue'

const route = useRoute()
const userStore = useUserStore()

// 侧边栏折叠状态
const isCollapse = ref(false)

// 当前激活菜单
const activeMenu = computed(() => route.path)

/**
 * 切换侧栏折叠
 */
function toggleCollapse() {
  isCollapse.value = !isCollapse.value
}

/**
 * 下拉菜单命令处理
 */
function handleCommand(command) {
  if (command === 'logout') {
    userStore.logout()
  }
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
  width: 100%;
}

/* 侧边栏样式 */
.layout-aside {
  background-color: #304156;
  transition: width 0.3s ease;
  overflow: hidden;
}

.aside-header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #263445;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
}

.logo-text {
  font-size: 16px;
  letter-spacing: 2px;
}

.logo-text-mini {
  font-size: 18px;
  font-weight: 700;
}

.aside-scrollbar {
  height: calc(100vh - 60px);
}

.aside-menu {
  border-right: none;
}

/* 顶部导航样式 */
.layout-header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  z-index: 1;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  color: #666;
  transition: color 0.3s;
}

.collapse-btn:hover {
  color: #409eff;
}

.breadcrumb {
  font-size: 14px;
}

.header-right {
  display: flex;
  align-items: center;
}

.admin-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #333;
}

.admin-name {
  font-size: 14px;
}

/* 主内容区 */
.layout-content {
  background: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
}

/* 路由切换动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

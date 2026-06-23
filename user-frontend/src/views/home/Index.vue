<template>
  <div class="home-page">
    <!-- Hero区域 -->
    <section class="hero">
      <div class="hero-bg"></div>
      <div class="hero-content container">
        <h1 class="hero-title">AI智能创作平台</h1>
        <p class="hero-subtitle">用AI释放你的创造力，一键生成专业级图片与视频</p>
        <el-button type="primary" size="large" class="hero-btn" @click="$router.push('/styles')">
          立即开始创作
          <el-icon class="el-icon--right"><ArrowRight /></el-icon>
        </el-button>
        <div class="hero-stats">
          <div class="stat-item">
            <span class="stat-num">100+</span>
            <span class="stat-label">风格模板</span>
          </div>
          <div class="stat-item">
            <span class="stat-num">50万+</span>
            <span class="stat-label">作品生成</span>
          </div>
          <div class="stat-item">
            <span class="stat-num">10万+</span>
            <span class="stat-label">创作者</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 特色功能区 -->
    <section class="section features-section">
      <div class="container">
        <h2 class="section-title">平台特色</h2>
        <p class="section-desc">强大的AI能力，让创作变得简单</p>
        <div class="features-grid">
          <div class="feature-card" v-for="feature in features" :key="feature.title">
            <div class="feature-icon">
              <el-icon :size="36" :color="feature.color">
                <component :is="feature.icon" />
              </el-icon>
            </div>
            <h3 class="feature-title">{{ feature.title }}</h3>
            <p class="feature-desc">{{ feature.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 热门风格展示 -->
    <section class="section styles-section">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 class="section-title">热门风格</h2>
            <p class="section-desc">精选风格模板，快速开启创作</p>
          </div>
          <el-button type="primary" plain @click="$router.push('/styles')">
            查看全部
            <el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </el-button>
        </div>
        <div class="styles-grid">
          <StyleCard
            v-for="style in hotStyles"
            :key="style.id"
            :data="style"
            @click="$router.push(`/styles/${style.id}`)"
          />
        </div>
      </div>
    </section>

    <!-- 作品展示区 -->
    <section class="section works-section">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 class="section-title">精选作品</h2>
            <p class="section-desc">社区创作者的精彩作品</p>
          </div>
          <el-button type="primary" plain @click="$router.push('/gallery')">
            查看更多
            <el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </el-button>
        </div>
        <div class="works-grid">
          <WorkCard
            v-for="work in latestWorks"
            :key="work.id"
            :data="work"
          />
        </div>
      </div>
    </section>

    <!-- 会员套餐入口 -->
    <section class="section vip-section">
      <div class="container">
        <div class="vip-card">
          <div class="vip-info">
            <h2 class="vip-title">升级会员，解锁更多可能</h2>
            <p class="vip-desc">享受更高分辨率、更多生成次数、专属风格模板等特权</p>
          </div>
          <el-button type="primary" size="large" @click="$router.push('/vip')">
            查看会员套餐
            <el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { stylesApi, worksApi } from '@/api'
import StyleCard from '@/components/StyleCard.vue'
import WorkCard from '@/components/WorkCard.vue'

// 特色功能数据
const features = [
  {
    icon: 'Brush',
    title: 'AI绘画',
    desc: '基于先进的AI模型，输入文字描述即可生成高质量图片，支持多种艺术风格',
    color: '#d97757'
  },
  {
    icon: 'Collection',
    title: '风格模板',
    desc: '提供100+精心调优的风格模板，涵盖游戏CG、动漫、写实等多种类型',
    color: '#e8a48e'
  },
  {
    icon: 'Monitor',
    title: '高清输出',
    desc: '支持最高4K分辨率输出，图片与短视频均可生成，满足专业级需求',
    color: '#b85e3f'
  }
]

// 热门风格
const hotStyles = ref([])
// 最新作品
const latestWorks = ref([])

onMounted(async () => {
  // 加载热门风格
  try {
    const res = await stylesApi.getList({ page: 1, pageSize: 6, sort: 'hot' })
    hotStyles.value = res.data?.list || res.data || []
  } catch (e) {
    // 使用模拟数据
    hotStyles.value = [
      { id: 1, name: '游戏CG', description: '高品质游戏概念艺术风格', coverImage: '', resolution: '2048x2048' },
      { id: 2, name: '日系动漫', description: '经典日本动漫画风', coverImage: '', resolution: '1024x1536' },
      { id: 3, name: '宫崎骏风', description: '温暖治愈的吉卜力风格', coverImage: '', resolution: '1536x1024' },
      { id: 4, name: '韩系画报', description: '时尚精致的韩系插画', coverImage: '', resolution: '1024x1536' },
      { id: 5, name: '纯欲风', description: '柔美梦幻的纯欲风格', coverImage: '', resolution: '1024x1536' },
      { id: 6, name: '简约高级', description: '极简主义的高级感设计', coverImage: '', resolution: '2048x2048' }
    ]
  }

  // 加载最新作品
  try {
    const res = await worksApi.getPublicList({ page: 1, pageSize: 8 })
    latestWorks.value = res.data?.list || res.data || []
  } catch (e) {
    // 使用模拟数据
    latestWorks.value = Array.from({ length: 8 }, (_, i) => ({
      id: i + 1,
      title: `精选作品 ${i + 1}`,
      coverImage: '',
      viewCount: Math.floor(Math.random() * 1000),
      likeCount: Math.floor(Math.random() * 200),
      collectCount: Math.floor(Math.random() * 50)
    }))
  }
})
</script>

<style lang="scss" scoped>
.home-page {
  padding-bottom: 0;
}

/* Hero区域 */
.hero {
  position: relative;
  padding: 120px 0 100px;
  overflow: hidden;
  text-align: center;
}

.hero-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #fae8df 0%, #faf9f5 50%, #e8f4f0 100%);
  z-index: 0;
}

.hero-content {
  position: relative;
  z-index: 1;
}

.hero-title {
  font-size: 48px;
  font-weight: 800;
  color: var(--text-primary);
  margin-bottom: 16px;
  letter-spacing: -1px;
}

.hero-subtitle {
  font-size: 20px;
  color: var(--text-secondary);
  margin-bottom: 40px;
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
}

.hero-btn {
  height: 52px;
  padding: 0 40px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 26px;
}

.hero-stats {
  display: flex;
  justify-content: center;
  gap: 60px;
  margin-top: 60px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-num {
  font-size: 32px;
  font-weight: 700;
  color: var(--primary-color);
}

.stat-label {
  font-size: 14px;
  color: var(--text-muted);
  margin-top: 4px;
}

/* 通用section样式 */
.section {
  padding: 80px 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 40px;
}

.section-title {
  font-size: 32px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.section-desc {
  font-size: 16px;
  color: var(--text-muted);
}

/* 特色功能 */
.features-section {
  text-align: center;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32px;
  margin-top: 48px;
}

.feature-card {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 40px 32px;
  box-shadow: var(--shadow-sm);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-md);
  }
}

.feature-icon {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: rgba(217, 119, 87, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
}

.feature-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.feature-desc {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.7;
}

/* 热门风格 */
.styles-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

/* 作品展示 */
.works-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

/* 会员入口 */
.vip-section {
  padding: 40px 0 80px;
}

.vip-card {
  background: linear-gradient(135deg, #d97757 0%, #e8a48e 100%);
  border-radius: var(--radius-lg);
  padding: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #fff;
}

.vip-title {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
}

.vip-desc {
  font-size: 16px;
  opacity: 0.9;
}

.vip-card .el-button {
  background: #fff;
  color: var(--primary-color);
  border: none;
  font-weight: 600;
  height: 48px;
  padding: 0 32px;
  border-radius: 24px;

  &:hover {
    background: rgba(255, 255, 255, 0.9);
    color: var(--primary-dark);
  }
}
</style>

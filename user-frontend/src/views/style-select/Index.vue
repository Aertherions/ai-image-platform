<template>
  <div class="style-select-page">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">选择风格</h1>
        <p class="page-desc">挑选你喜欢的AI创作风格，开始创意之旅</p>
      </div>

      <!-- 搜索栏 -->
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索风格名称..."
          size="large"
          clearable
          :prefix-icon="Search"
          @input="handleSearch"
        />
      </div>

      <!-- 分类筛选标签 -->
      <div class="category-tabs">
        <el-check-tag
          v-for="cat in categories"
          :key="cat.value"
          :checked="currentCategory === cat.value"
          @change="handleCategoryChange(cat.value)"
          class="category-tag"
        >
          {{ cat.label }}
        </el-check-tag>
      </div>

      <!-- 风格卡片网格 -->
      <div class="styles-grid" v-loading="loading">
        <StyleCard
          v-for="style in filteredStyles"
          :key="style.id"
          :data="style"
          @use="handleUseStyle"
        />
      </div>

      <!-- 空状态 -->
      <el-empty v-if="!loading && filteredStyles.length === 0" description="暂无匹配的风格" />

      <!-- 分页 -->
      <div class="pagination-wrap" v-if="total > pageSize">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="total"
          layout="prev, pager, next"
          @current-change="loadStyles"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search } from '@element-plus/icons-vue'
import { stylesApi } from '@/api'
import StyleCard from '@/components/StyleCard.vue'

const router = useRouter()

const loading = ref(false)
const searchKeyword = ref('')
const currentCategory = ref('all')
const currentPage = ref(1)
const pageSize = ref(12)
const total = ref(0)
const stylesList = ref([])

// 分类选项
const categories = [
  { label: '全部', value: 'all' },
  { label: '游戏CG', value: 'game_cg' },
  { label: '日系动漫', value: 'anime' },
  { label: '宫崎骏', value: 'ghibli' },
  { label: '韩系画报', value: 'korean' },
  { label: '纯欲风', value: 'pure' },
  { label: '日系清新', value: 'japanese_fresh' },
  { label: '简约高级', value: 'minimal' }
]

// 过滤后的风格列表
const filteredStyles = ref([])

// 加载风格列表
async function loadStyles() {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    if (currentCategory.value !== 'all') {
      params.category = currentCategory.value
    }
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    const res = await stylesApi.getList(params)
    const data = res.data || res
    stylesList.value = data.list || data.records || []
    total.value = data.total || 0
    filteredStyles.value = stylesList.value
  } catch (e) {
    // 使用模拟数据
    stylesList.value = [
      { id: 1, name: '游戏CG', description: '高品质游戏概念艺术风格，适合角色设计与场景创作', coverImage: '', resolution: '2048x2048', category: 'game_cg' },
      { id: 2, name: '日系动漫', description: '经典日本动漫画风，精美线条与鲜明色彩', coverImage: '', resolution: '1024x1536', category: 'anime' },
      { id: 3, name: '宫崎骏风', description: '温暖治愈的吉卜力风格，水彩质感自然风景', coverImage: '', resolution: '1536x1024', category: 'ghibli' },
      { id: 4, name: '韩系画报', description: '时尚精致的韩系插画风格，柔和色调', coverImage: '', resolution: '1024x1536', category: 'korean' },
      { id: 5, name: '纯欲风', description: '柔美梦幻的纯欲风格，朦胧光影效果', coverImage: '', resolution: '1024x1536', category: 'pure' },
      { id: 6, name: '日系清新', description: '清新淡雅的日系摄影风格，自然光线', coverImage: '', resolution: '1536x1024', category: 'japanese_fresh' },
      { id: 7, name: '简约高级', description: '极简主义的高级感设计，干净利落', coverImage: '', resolution: '2048x2048', category: 'minimal' },
      { id: 8, name: '赛博朋克', description: '未来科技感风格，霓虹灯光效果', coverImage: '', resolution: '2048x2048', category: 'game_cg' },
      { id: 9, name: '水彩手绘', description: '手绘水彩风格，色彩晕染自然过渡', coverImage: '', resolution: '1536x1024', category: 'minimal' }
    ]
    filteredStyles.value = stylesList.value
    total.value = stylesList.value.length
  } finally {
    loading.value = false
  }
}

// 搜索处理
let searchTimer = null
function handleSearch() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    currentPage.value = 1
    loadStyles()
  }, 300)
}

// 分类切换
function handleCategoryChange(value) {
  currentCategory.value = value
  currentPage.value = 1
  loadStyles()
}

// 使用风格
function handleUseStyle(style) {
  router.push(`/styles/${style.id}`)
}

onMounted(() => {
  loadStyles()
})
</script>

<style lang="scss" scoped>
.style-select-page {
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

.search-bar {
  max-width: 480px;
  margin-bottom: 24px;
}

.category-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 32px;
}

.category-tag {
  cursor: pointer;
  border-radius: 20px;
  padding: 8px 20px;
  font-size: 14px;
  transition: all 0.3s;
}

.styles-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  min-height: 200px;
}

.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: 40px;
}
</style>

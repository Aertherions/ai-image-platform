<template>
  <div class="ai-style-container">
    <!-- 顶部工具栏 -->
    <el-card shadow="never" class="toolbar-card">
      <el-row :gutter="16" align="middle">
        <el-col :xs="24" :sm="8">
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>新增风格
          </el-button>
          <el-button @click="handleBatchToggle(true)" :disabled="!selectedIds.length">
            <el-icon><Check /></el-icon>批量启用
          </el-button>
          <el-button @click="handleBatchToggle(false)" :disabled="!selectedIds.length">
            <el-icon><Close /></el-icon>批量禁用
          </el-button>
        </el-col>
        <el-col :xs="24" :sm="16" style="text-align: right">
          <el-select v-model="searchCategory" placeholder="分类筛选" clearable style="width: 150px; margin-right: 10px" @change="fetchList">
            <el-option label="全部" value="" />
            <el-option v-for="cat in categoryOptions" :key="cat" :label="cat" :value="cat" />
          </el-select>
          <el-input
            v-model="searchKey"
            placeholder="搜索风格名称"
            clearable
            style="width: 220px"
            @clear="fetchList"
            @keyup.enter="fetchList"
          >
            <template #append>
              <el-button @click="fetchList"><el-icon><Search /></el-icon></el-button>
            </template>
          </el-input>
        </el-col>
      </el-row>
    </el-card>

    <!-- 风格列表表格 -->
    <el-card shadow="never">
      <el-table
        :data="tableData"
        v-loading="loading"
        stripe
        border
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column label="缩略图" width="100" align="center">
          <template #default="{ row }">
            <el-image
              :src="row.thumbnail"
              :preview-src-list="[row.thumbnail]"
              fit="cover"
              style="width: 60px; height: 60px; border-radius: 6px"
              preview-teleported
            >
              <template #error>
                <div class="image-placeholder">
                  <el-icon><Picture /></el-icon>
                </div>
              </template>
            </el-image>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="风格名称" min-width="140" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column prop="sceneType" label="场景类型" width="110" />
        <el-table-column prop="resolution" label="分辨率" width="100" />
        <el-table-column prop="enabled" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-switch
              :model-value="row.enabled"
              @change="(val) => handleToggle(row, val)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="sortWeight" label="排序权重" width="90" align="center" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-popconfirm title="确认删除此风格？" @confirm="handleDelete(row)">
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

    <!-- 新增/编辑风格弹窗 - 完整绘画参数表单 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑AI风格' : '新增AI风格'"
      width="900px"
      top="3vh"
      destroy-on-close
      class="style-dialog"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px">
        <el-tabs v-model="activeTab" class="style-tabs">

          <!-- ========== Tab 1: 基础信息 ========== -->
          <el-tab-pane label="基础信息" name="basic">
            <div class="form-section">
              <h4 class="section-title">
                <el-icon><Document /></el-icon>基础信息
              </h4>
              <el-form-item label="风格名称" prop="name">
                <el-input v-model="formData.name" placeholder="请输入风格名称" maxlength="30" show-word-limit />
              </el-form-item>
              <el-form-item label="分类" prop="category">
                <el-select v-model="formData.category" placeholder="请选择分类" style="width: 100%">
                  <el-option v-for="cat in categoryOptions" :key="cat" :label="cat" :value="cat" />
                </el-select>
              </el-form-item>
              <el-form-item label="场景类型" prop="sceneType">
                <el-select v-model="formData.sceneType" placeholder="请选择场景类型" style="width: 100%">
                  <el-option v-for="s in sceneTypes" :key="s" :label="s" :value="s" />
                </el-select>
              </el-form-item>
              <el-form-item label="描述">
                <el-input
                  v-model="formData.description"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入风格描述"
                  maxlength="200"
                  show-word-limit
                />
              </el-form-item>
              <el-form-item label="缩略图">
                <el-input v-model="formData.thumbnail" placeholder="缩略图URL" />
              </el-form-item>
            </div>
          </el-tab-pane>

          <!-- ========== Tab 2: 画质参数 ========== -->
          <el-tab-pane label="画质参数" name="quality">
            <div class="form-section">
              <h4 class="section-title">
                <el-icon><Monitor /></el-icon>画质参数
              </h4>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="分辨率">
                    <el-input v-model="formData.resolution" placeholder="如：1024x1024" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="画面比例">
                    <el-select v-model="formData.aspectRatio" style="width: 100%">
                      <el-option label="1:1" value="1:1" />
                      <el-option label="16:9" value="16:9" />
                      <el-option label="9:16" value="9:16" />
                      <el-option label="4:3" value="4:3" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="画质等级">
                    <el-select v-model="formData.qualityLevel" style="width: 100%">
                      <el-option label="8K" value="8K" />
                      <el-option label="4K" value="4K" />
                      <el-option label="超高清" value="UltraHD" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="镜头角度">
                    <el-select v-model="formData.cameraAngle" style="width: 100%">
                      <el-option label="特写" value="closeup" />
                      <el-option label="仰拍" value="low_angle" />
                      <el-option label="平视" value="eye_level" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="浅景深">
                    <el-switch v-model="formData.shallowDof" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="电影感构图">
                    <el-switch v-model="formData.cinematicComposition" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="透视强度">
                <el-slider v-model="formData.perspectiveIntensity" :min="1" :max="10" show-stops :step="1" />
              </el-form-item>
              <el-form-item label="视觉冲击力">
                <el-slider v-model="formData.visualImpact" :min="1" :max="10" show-stops :step="1" />
              </el-form-item>
            </div>
          </el-tab-pane>

          <!-- ========== Tab 3: 光影调色 ========== -->
          <el-tab-pane label="光影调色" name="lighting">
            <div class="form-section">
              <h4 class="section-title">
                <el-icon><Sunny /></el-icon>光影调色
              </h4>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="光影风格">
                    <el-select v-model="formData.lightingStyle" placeholder="选择光影风格" style="width: 100%">
                      <el-option label="自然光" value="natural" />
                      <el-option label="柔光" value="soft" />
                      <el-option label="逆光" value="backlight" />
                      <el-option label="侧光" value="side_light" />
                      <el-option label="伦勃朗光" value="rembrandt" />
                      <el-option label="环境光" value="ambient" />
                      <el-option label="霓虹光" value="neon" />
                      <el-option label="黄金时段" value="golden_hour" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="色调">
                    <el-select v-model="formData.colorTone" placeholder="选择色调" style="width: 100%">
                      <el-option label="暖色调" value="warm" />
                      <el-option label="冷色调" value="cool" />
                      <el-option label="中性色调" value="neutral" />
                      <el-option label="高饱和" value="vivid" />
                      <el-option label="低饱和" value="muted" />
                      <el-option label="黑白" value="monochrome" />
                      <el-option label="复古胶片" value="vintage" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="光影强度">
                <el-slider v-model="formData.lightIntensity" :min="1" :max="10" show-stops :step="1" />
              </el-form-item>
            </div>
          </el-tab-pane>

          <!-- ========== Tab 4: 人物参数 ========== -->
          <el-tab-pane label="人物参数" name="character">
            <div class="form-section">
              <h4 class="section-title">
                <el-icon><User /></el-icon>人物参数
              </h4>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="肤色">
                    <el-select v-model="formData.skinColor" style="width: 100%">
                      <el-option label="白皙" value="fair" />
                      <el-option label="自然" value="natural" />
                      <el-option label="小麦色" value="wheat" />
                      <el-option label="健康肤色" value="healthy" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="水光肌">
                    <el-switch v-model="formData.glowSkin" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="妆容">
                    <el-select v-model="formData.makeup" style="width: 100%">
                      <el-option label="素颜" value="none" />
                      <el-option label="淡妆" value="light" />
                      <el-option label="日常妆" value="daily" />
                      <el-option label="精致妆" value="refined" />
                      <el-option label="浓妆" value="heavy" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="发型">
                    <el-select v-model="formData.hairstyle" style="width: 100%">
                      <el-option label="长发" value="long" />
                      <el-option label="中长发" value="medium" />
                      <el-option label="短发" value="short" />
                      <el-option label="卷发" value="curly" />
                      <el-option label="马尾" value="ponytail" />
                      <el-option label="双马尾" value="twintails" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="五官描述">
                <el-input v-model="formData.facialFeatures" placeholder="描述五官特征，如：大眼睛、高鼻梁、瓜子脸" />
              </el-form-item>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="面部角度">
                    <el-select v-model="formData.faceAngle" style="width: 100%">
                      <el-option label="正面" value="front" />
                      <el-option label="侧面30度" value="side30" />
                      <el-option label="侧面45度" value="side45" />
                      <el-option label="侧面60度" value="side60" />
                      <el-option label="微仰" value="slight_up" />
                      <el-option label="微俯" value="slight_down" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="眼神">
                    <el-select v-model="formData.eyeLook" style="width: 100%">
                      <el-option label="直视镜头" value="direct" />
                      <el-option label="看向远方" value="distant" />
                      <el-option label="低头" value="down" />
                      <el-option label="回眸" value="looking_back" />
                      <el-option label="闭眼" value="closed" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="美颜强度">
                <el-slider v-model="formData.beautyLevel" :min="1" :max="10" show-stops :step="1" />
              </el-form-item>
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="去除黑眼圈">
                    <el-switch v-model="formData.removeDarkCircles" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="面部提亮">
                    <el-switch v-model="formData.faceBrighten" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="放大眼睛">
                    <el-switch v-model="formData.enlargeEyes" />
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
          </el-tab-pane>

          <!-- ========== Tab 5: 画面元素 ========== -->
          <el-tab-pane label="画面元素" name="elements">
            <div class="form-section">
              <h4 class="section-title">
                <el-icon><PictureFilled /></el-icon>画面元素
              </h4>
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="风吹长发">
                    <el-switch v-model="formData.windHair" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="落叶飞溅">
                    <el-switch v-model="formData.fallingLeaves" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="前景虚化">
                    <el-switch v-model="formData.foregroundBlur" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="动态背景虚化">
                    <el-switch v-model="formData.dynamicBgBlur" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="去除多余手部">
                    <el-switch v-model="formData.removeExtraHands" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="宏大场景">
                    <el-switch v-model="formData.grandScene" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="云朵风格">
                    <el-select v-model="formData.cloudStyle" style="width: 100%">
                      <el-option label="无" value="none" />
                      <el-option label="蓬松白云" value="fluffy" />
                      <el-option label="晚霞云" value="sunset" />
                      <el-option label="积雨云" value="cumulus" />
                      <el-option label="卷云" value="cirrus" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="地面元素">
                    <el-select v-model="formData.groundElement" style="width: 100%">
                      <el-option label="无" value="none" />
                      <el-option label="草地" value="grass" />
                      <el-option label="花田" value="flowers" />
                      <el-option label="水面" value="water" />
                      <el-option label="石板路" value="stone_path" />
                      <el-option label="雪地" value="snow" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="主体姿态">
                    <el-select v-model="formData.bodyPose" style="width: 100%">
                      <el-option label="站立" value="standing" />
                      <el-option label="坐姿" value="sitting" />
                      <el-option label="行走" value="walking" />
                      <el-option label="奔跑" value="running" />
                      <el-option label="倚靠" value="leaning" />
                      <el-option label="侧卧" value="lying" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="构图范围">
                    <el-select v-model="formData.compositionRange" style="width: 100%">
                      <el-option label="全身" value="full_body" />
                      <el-option label="半身" value="half_body" />
                      <el-option label="胸像" value="bust" />
                      <el-option label="特写" value="closeup" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="背景风格">
                <el-select v-model="formData.bgStyle" style="width: 100%">
                  <el-option label="自然风光" value="nature" />
                  <el-option label="城市街景" value="city" />
                  <el-option label="室内场景" value="indoor" />
                  <el-option label="抽象背景" value="abstract" />
                  <el-option label="纯色背景" value="solid" />
                  <el-option label="星空" value="starry" />
                  <el-option label="赛博朋克" value="cyberpunk" />
                </el-select>
              </el-form-item>
            </div>
          </el-tab-pane>

          <!-- ========== Tab 6: 负面提示词 ========== -->
          <el-tab-pane label="负面提示词" name="negative">
            <div class="form-section">
              <h4 class="section-title">
                <el-icon><CircleClose /></el-icon>负面提示词控制
              </h4>
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="手部畸形">
                    <el-switch v-model="formData.negDeformedHands" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="模糊">
                    <el-switch v-model="formData.negBlurry" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="低画质">
                    <el-switch v-model="formData.negLowQuality" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="黑眼圈">
                    <el-switch v-model="formData.negDarkCircles" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="杂乱背景">
                    <el-switch v-model="formData.negMessyBg" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="多余肢体">
                    <el-switch v-model="formData.negExtraLimbs" />
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
          </el-tab-pane>

          <!-- ========== Tab 7: 扩展参数 ========== -->
          <el-tab-pane label="扩展参数" name="advanced">
            <div class="form-section">
              <h4 class="section-title">
                <el-icon><SetUp /></el-icon>扩展参数
              </h4>
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="扩图">
                    <el-switch v-model="formData.outpainting" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="英文保留">
                    <el-switch v-model="formData.keepEnglish" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="动态速度感">
                    <el-switch v-model="formData.motionSpeed" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="暗部叠加">
                    <el-switch v-model="formData.darkOverlay" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="景深强度">
                <el-slider v-model="formData.dofStrength" :min="1" :max="10" show-stops :step="1" />
              </el-form-item>
            </div>
          </el-tab-pane>

          <!-- ========== Tab 8: 提示词预览 ========== -->
          <el-tab-pane label="提示词预览" name="preview">
            <div class="form-section">
              <h4 class="section-title">
                <el-icon><View /></el-icon>提示词预览
              </h4>
              <el-form-item label="正面提示词">
                <el-input
                  v-model="formData.positivePrompt"
                  type="textarea"
                  :rows="6"
                  placeholder="正面提示词（可根据参数自动生成，也可手动编辑）"
                />
              </el-form-item>
              <el-form-item label="负面提示词">
                <el-input
                  v-model="formData.negativePrompt"
                  type="textarea"
                  :rows="4"
                  placeholder="负面提示词"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="generatePrompts">根据参数生成提示词</el-button>
              </el-form-item>
            </div>
          </el-tab-pane>

          <!-- ========== Tab 9: 控制 ========== -->
          <el-tab-pane label="发布控制" name="control">
            <div class="form-section">
              <h4 class="section-title">
                <el-icon><Control /></el-icon>发布控制
              </h4>
              <el-form-item label="启用状态">
                <el-switch v-model="formData.enabled" />
              </el-form-item>
              <el-form-item label="排序权重">
                <el-input-number v-model="formData.sortWeight" :min="0" :max="9999" />
                <span class="form-tip">数值越大排序越靠前</span>
              </el-form-item>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Plus, Search, Check, Close, Picture, Document, Monitor,
  Sunny, User, PictureFilled, CircleClose, SetUp, View, Control
} from '@element-plus/icons-vue'
import { aiStyles } from '@/api'
import Pagination from '@/components/Pagination.vue'

// 场景类型选项
const sceneTypes = ['游戏CG', '日系动漫', '宫崎骏', '韩系画报', '纯欲风', '日系清新', '简约高级']
// 分类选项
const categoryOptions = ['人物写真', '风景背景', '游戏角色', '动漫风格', '商业广告', '艺术创作']

// 列表相关
const loading = ref(false)
const tableData = ref([])
const searchKey = ref('')
const searchCategory = ref('')
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })
const selectedIds = ref([])

// 弹窗相关
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)
const activeTab = ref('basic')

// 表单验证
const formRules = {
  name: [{ required: true, message: '请输入风格名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
  sceneType: [{ required: true, message: '请选择场景类型', trigger: 'change' }]
}

/**
 * 表单默认值（包含所有绘画参数）
 */
function getDefaultFormData() {
  return {
    id: null,
    // 基础信息
    name: '', category: '', sceneType: '', description: '', thumbnail: '',
    // 画质参数
    resolution: '1024x1024', aspectRatio: '1:1', qualityLevel: '4K',
    cameraAngle: 'eye_level', shallowDof: false, cinematicComposition: false,
    perspectiveIntensity: 5, visualImpact: 5,
    // 光影调色
    lightingStyle: 'natural', colorTone: 'neutral', lightIntensity: 5,
    // 人物参数
    skinColor: 'fair', glowSkin: false, makeup: 'light',
    facialFeatures: '', hairstyle: 'long', faceAngle: 'front',
    eyeLook: 'direct', beautyLevel: 5, removeDarkCircles: true,
    faceBrighten: false, enlargeEyes: false,
    // 画面元素
    windHair: false, fallingLeaves: false, foregroundBlur: true,
    dynamicBgBlur: false, removeExtraHands: true, grandScene: false,
    cloudStyle: 'none', groundElement: 'none', bodyPose: 'standing',
    compositionRange: 'half_body', bgStyle: 'nature',
    // 负面提示词
    negDeformedHands: true, negBlurry: true, negLowQuality: true,
    negDarkCircles: true, negMessyBg: false, negExtraLimbs: true,
    // 扩展参数
    outpainting: false, keepEnglish: false, motionSpeed: false,
    darkOverlay: false, dofStrength: 5,
    // 提示词
    positivePrompt: '', negativePrompt: '',
    // 控制
    enabled: true, sortWeight: 0
  }
}

const formData = reactive(getDefaultFormData())

/**
 * 获取风格列表
 */
async function fetchList() {
  loading.value = true
  try {
    const res = await aiStyles.getList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchKey.value,
      category: searchCategory.value
    })
    tableData.value = res.data?.list || []
    pagination.total = res.data?.total || 0
  } catch (e) {
    // 模拟数据
    tableData.value = [
      { id: 1, name: '游戏CG写实风', category: '游戏角色', sceneType: '游戏CG', resolution: '1024x1024', enabled: true, sortWeight: 100, thumbnail: '' },
      { id: 2, name: '日系动漫风', category: '动漫风格', sceneType: '日系动漫', resolution: '1024x1024', enabled: true, sortWeight: 90, thumbnail: '' },
      { id: 3, name: '宫崎骏治愈风', category: '动漫风格', sceneType: '宫崎骏', resolution: '1024x1024', enabled: true, sortWeight: 85, thumbnail: '' },
      { id: 4, name: '韩系画报风', category: '人物写真', sceneType: '韩系画报', resolution: '768x1024', enabled: false, sortWeight: 80, thumbnail: '' },
      { id: 5, name: '纯欲清新风', category: '人物写真', sceneType: '纯欲风', resolution: '768x1024', enabled: true, sortWeight: 75, thumbnail: '' }
    ]
    pagination.total = 5
  } finally {
    loading.value = false
  }
}

/**
 * 多选变化
 */
function handleSelectionChange(rows) {
  selectedIds.value = rows.map(r => r.id)
}

/**
 * 新增风格
 */
function handleAdd() {
  isEdit.value = false
  Object.assign(formData, getDefaultFormData())
  activeTab.value = 'basic'
  dialogVisible.value = true
}

/**
 * 编辑风格
 */
async function handleEdit(row) {
  isEdit.value = true
  activeTab.value = 'basic'
  try {
    const res = await aiStyles.getDetail(row.id)
    Object.assign(formData, getDefaultFormData(), res.data || row)
  } catch (e) {
    Object.assign(formData, getDefaultFormData(), row)
  }
  dialogVisible.value = true
}

/**
 * 提交表单
 */
async function handleSubmit() {
  // 验证基础信息
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) {
    activeTab.value = 'basic'
    return
  }
  submitLoading.value = true
  try {
    if (isEdit.value) {
      await aiStyles.update(formData.id, formData)
      ElMessage.success('更新成功')
    } else {
      await aiStyles.create(formData)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchList()
  } catch (e) { /* 已处理 */ }
  finally { submitLoading.value = false }
}

/**
 * 切换风格状态
 */
async function handleToggle(row, val) {
  try {
    await aiStyles.toggle(row.id, val)
    row.enabled = val
    ElMessage.success(val ? '已启用' : '已禁用')
  } catch (e) { /* 已处理 */ }
}

/**
 * 批量切换状态
 */
async function handleBatchToggle(enabled) {
  try {
    await aiStyles.batchToggle(selectedIds.value, enabled)
    ElMessage.success(`已批量${enabled ? '启用' : '禁用'}`)
    fetchList()
  } catch (e) { /* 已处理 */ }
}

/**
 * 删除风格
 */
async function handleDelete(row) {
  try {
    await aiStyles.remove(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch (e) { /* 已处理 */ }
}

/**
 * 根据参数生成提示词
 */
function generatePrompts() {
  const parts = []
  // 画质
  parts.push(`masterpiece, best quality, ${formData.qualityLevel}`)
  // 光影
  const lightMap = { natural: 'natural lighting', soft: 'soft lighting', backlight: 'backlit', side_light: 'side lighting', rembrandt: 'Rembrandt lighting', ambient: 'ambient light', neon: 'neon lighting', golden_hour: 'golden hour lighting' }
  if (lightMap[formData.lightingStyle]) parts.push(lightMap[formData.lightingStyle])
  // 色调
  const toneMap = { warm: 'warm tone', cool: 'cool tone', neutral: 'neutral tone', vivid: 'vivid colors', muted: 'muted colors', monochrome: 'monochrome', vintage: 'vintage film look' }
  if (toneMap[formData.colorTone]) parts.push(toneMap[formData.colorTone])
  // 人物
  if (formData.skinColor) {
    const skinMap = { fair: 'fair skin', natural: 'natural skin', wheat: 'wheat skin', healthy: 'healthy skin tone' }
    if (skinMap[formData.skinColor]) parts.push(skinMap[formData.skinColor])
  }
  if (formData.glowSkin) parts.push('glowing skin, dewy skin')
  if (formData.makeup !== 'none') {
    const makeupMap = { light: 'light makeup', daily: 'daily makeup', refined: 'elegant makeup', heavy: 'heavy makeup' }
    if (makeupMap[formData.makeup]) parts.push(makeupMap[formData.makeup])
  }
  if (formData.facialFeatures) parts.push(formData.facialFeatures)
  // 画面元素
  if (formData.windHair) parts.push('hair blowing in wind')
  if (formData.fallingLeaves) parts.push('falling leaves')
  if (formData.foregroundBlur) parts.push('foreground blur')
  if (formData.shallowDof) parts.push('shallow depth of field')
  if (formData.cinematicComposition) parts.push('cinematic composition')
  // 背景
  const bgMap = { nature: 'natural scenery', city: 'city street', indoor: 'indoor scene', abstract: 'abstract background', solid: 'solid color background', starry: 'starry sky', cyberpunk: 'cyberpunk background' }
  if (bgMap[formData.bgStyle]) parts.push(bgMap[formData.bgStyle])
  // 场景类型
  parts.push(`${formData.sceneType} style`)

  formData.positivePrompt = parts.join(', ')

  // 生成负面提示词
  const negParts = []
  if (formData.negDeformedHands) negParts.push('deformed hands, extra fingers, bad hands')
  if (formData.negBlurry) negParts.push('blurry')
  if (formData.negLowQuality) negParts.push('low quality, worst quality')
  if (formData.negDarkCircles) negParts.push('dark circles')
  if (formData.negMessyBg) negParts.push('messy background')
  if (formData.negExtraLimbs) negParts.push('extra limbs, mutated')
  formData.negativePrompt = negParts.join(', ')

  ElMessage.success('提示词已生成')
}

onMounted(() => { fetchList() })
</script>

<style scoped>
.ai-style-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.toolbar-card { margin-bottom: 0; }
.pagination-wrap { display: flex; justify-content: flex-end; margin-top: 16px; }

.image-placeholder {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  border-radius: 6px;
  color: #c0c4cc;
  font-size: 24px;
}

/* 弹窗内Tab样式 */
.style-tabs :deep(.el-tabs__header) {
  margin-bottom: 20px;
}

.style-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
}

/* 表单分区标题 */
.form-section {
  padding: 0 10px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.form-tip {
  margin-left: 12px;
  font-size: 12px;
  color: #909399;
}

/* 弹窗宽度适配 */
.style-dialog :deep(.el-dialog) {
  border-radius: 12px;
}

.style-dialog :deep(.el-dialog__body) {
  padding-top: 10px;
  padding-bottom: 10px;
  max-height: 70vh;
  overflow-y: auto;
}
</style>

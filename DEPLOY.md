# AI图文生成变现平台 - 部署与初始化文档

## 项目概述

AI图文生成变现平台是一套完整的前后台一体化业务系统，支持用户上传提示词、选择AI绘画风格、生成图片/短视频、作品管理、会员充值、素材库浏览等功能。后台管理系统提供完整的RBAC权限体系、AI风格可视化配置、作品审核、订单管理、数据统计等管理能力。

## 技术栈

| 层级 | 技术 |
|------|------|
| 数据库 | MySQL 8.0 (InnoDB, utf8mb4) |
| 后端 | Node.js + Express + mysql2 + JWT + RBAC |
| 后台管理前端 | Vue3 + Element Plus + Vite + Pinia + ECharts |
| 用户前台前端 | Vue3 + Element Plus + Vite + Pinia |
| 文件存储 | 本地 / 阿里云OSS（可配置） |

## 项目目录结构

```
ai-image-platform/
├── database/                    # 数据库脚本
│   ├── schema.sql               # 完整建库建表SQL（含测试数据）
│   └── er-diagram.md            # 数据库ER关系图
├── backend/                     # 后端Node.js Express
│   ├── package.json
│   ├── .env.example             # 环境变量模板
│   └── src/
│       ├── app.js               # 主入口
│       ├── config/
│       │   ├── index.js         # 配置中心
│       │   └── database.js      # 数据库连接池
│       ├── middleware/
│       │   ├── auth.js          # JWT认证
│       │   ├── rbac.js          # RBAC权限控制
│       │   ├── errorHandler.js  # 全局错误处理
│       │   └── upload.js        # 文件上传
│       ├── routes/              # 路由定义（16个路由文件）
│       │   ├── auth.js          # 认证路由
│       │   ├── adminUser.js     # 用户管理
│       │   ├── adminRole.js     # 角色管理
│       │   ├── adminMenu.js     # 菜单管理
│       │   ├── adminAiStyle.js  # AI风格管理
│       │   ├── adminWork.js     # 作品审核
│       │   ├── adminOrder.js    # 订单管理
│       │   ├── adminMaterial.js # 素材管理
│       │   ├── adminSystem.js   # 系统配置
│       │   ├── adminStats.js    # 数据统计
│       │   ├── userProfile.js   # 个人中心
│       │   ├── userStyle.js     # 风格浏览
│       │   ├── userTask.js      # 任务管理
│       │   ├── userWork.js      # 作品管理
│       │   ├── userOrder.js     # 充值订单
│       │   └── userMaterial.js  # 素材浏览
│       ├── controllers/         # 控制器（16个控制器文件）
│       └── utils/
│           ├── response.js      # 统一响应
│           ├── encryption.js    # 加密工具
│           └── aiService.js     # AI绘图API封装
├── admin-frontend/              # 后台管理前端
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.js
│       ├── App.vue
│       ├── api/                 # API接口封装
│       ├── router/              # 路由配置
│       ├── store/               # Pinia状态管理
│       ├── views/               # 页面组件
│       │   ├── Login.vue
│       │   ├── Layout.vue
│       │   ├── dashboard/       # 仪表盘
│       │   ├── system/          # 角色/菜单/管理员/配置
│       │   ├── ai-style/        # AI风格管理（核心页面）
│       │   ├── works/           # 作品审核
│       │   ├── orders/          # 订单管理
│       │   ├── materials/       # 素材管理
│       │   └── user-mgmt/       # 用户管理
│       └── components/          # 通用组件
├── user-frontend/               # 用户前台前端
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.js
│       ├── App.vue
│       ├── api/
│       ├── router/
│       ├── store/
│       ├── views/
│       │   ├── home/            # 首页
│       │   ├── style-select/    # 风格选择+提示词编辑
│       │   ├── task/            # 任务进度
│       │   ├── works/           # 我的作品+作品广场
│       │   ├── vip/             # 会员充值
│       │   └── profile/         # 个人中心
│       └── components/
└── scripts/
    └── common-queries.sql       # 常用运维查询SQL
```

## 环境要求

| 软件 | 版本 |
|------|------|
| Node.js | >= 18.0 |
| MySQL | 8.0+ |
| npm | >= 9.0 |

## 一、数据库初始化

### 1.1 创建数据库并导入

```bash
# 登录MySQL
mysql -u root -p

# 执行建表SQL（会自动创建数据库）
source /path/to/database/schema.sql
```

或通过命令行一键导入：

```bash
mysql -u root -p < database/schema.sql
```

### 1.2 验证导入

```sql
USE ai_image_platform;
SHOW TABLES;
-- 应看到11张表：user, admin, role, menu, role_menu, ai_style, ai_task, ai_work, pay_order, material, system_config

SELECT COUNT(*) FROM ai_style;
-- 应返回7（7种内置AI绘画风格）
```

### 1.3 默认管理员账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin123 | 超级管理员 |
| operator | oper123 | 运营人员 |

> **重要**：首次登录后请立即修改默认密码！

### 1.4 默认用户账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| testuser | user123 | 普通用户 |
| creator1 | user123 | 创作者 |

## 二、后端启动

### 2.1 安装依赖

```bash
cd backend/
npm install
```

### 2.2 配置环境变量

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑.env文件，配置数据库连接等
```

关键配置项说明：

```ini
# 服务端口
PORT=3000

# 数据库配置（必填）
DB_HOST=localhost
DB_PORT=3306
DB_NAME=ai_image_platform
DB_USER=root
DB_PASSWORD=你的MySQL密码

# JWT密钥（必填，建议生成随机字符串）
JWT_SECRET=your_random_secret_key_at_least_32_chars
JWT_EXPIRES_IN=7d

# AI绘图API配置（对接实际AI服务时配置）
AI_API_URL=https://your-ai-api-endpoint.com/v1/generate
AI_API_KEY=your_ai_api_key
AI_MODEL_NAME=your_model_name

# World激活工具API（对接实际服务时配置）
WORLD_API_KEY=your_world_api_key

# 文件存储（本地存储路径，默认即可）
UPLOAD_DIR=./uploads

# OSS配置（使用云存储时配置，留空则使用本地存储）
OSS_ENDPOINT=
OSS_ACCESS_KEY=
OSS_SECRET_KEY=
OSS_BUCKET=
```

### 2.3 启动后端服务

```bash
# 开发模式（热重载）
npm run dev

# 生产模式
npm start
```

启动成功后控制台输出：

```
服务器运行在 http://localhost:3000
数据库连接成功
```

### 2.4 测试API

```bash
# 健康检查
curl http://localhost:3000/health

# 管理员登录
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

## 三、前端启动

### 3.1 后台管理前端

```bash
cd admin-frontend/
npm install
npm run dev
```

访问 http://localhost:5173 （或终端提示的端口）

默认登录账号：admin / admin123

### 3.2 用户前台前端

```bash
cd user-frontend/
npm install
npm run dev
```

访问 http://localhost:5174 （或终端提示的端口）

## 四、生产部署

### 4.1 后端PM2部署

```bash
# 安装PM2
npm install -g pm2

# 启动
pm2 start backend/src/app.js --name ai-image-api

# 设置开机自启
pm2 startup
pm2 save
```

### 4.2 前端构建

```bash
# 后台管理
cd admin-frontend
npm run build
# 产出 dist/ 目录，部署到Nginx

# 用户前台
cd user-frontend
npm run build
# 产出 dist/ 目录，部署到Nginx
```

### 4.3 Nginx配置参考

```nginx
# 后台管理前端
server {
    listen 80;
    server_name admin.your-domain.com;
    root /path/to/admin-frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}

# 用户前台前端
server {
    listen 80;
    server_name www.your-domain.com;
    root /path/to/user-frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # 上传文件静态访问
    location /uploads/ {
        alias /path/to/backend/uploads/;
        expires 30d;
    }
}
```

## 五、AI绘图API对接说明

后端 `src/utils/aiService.js` 封装了AI绘图调用逻辑，需要配置以下环境变量：

```ini
AI_API_URL=      # AI绘图服务接口地址
AI_API_KEY=      # API密钥
AI_MODEL_NAME=   # 模型名称
WORLD_API_KEY=   # World激活工具API密钥（可选）
```

当前代码提供了完整的调用封装，包括：
- `generateImage(params)` - 图片生成（含重试机制）
- `activateWorldPrompt(params)` - World提示词激活
- `queryTaskStatus(taskId)` - 异步任务状态查询

对接实际AI服务时，只需在 `aiService.js` 中调整请求参数格式以匹配目标API规范即可。

## 六、核心业务功能清单

### 后台管理系统
| 模块 | 功能 |
|------|------|
| 仪表盘 | 总览数据、趋势图表、风格排行 |
| 用户管理 | 用户列表、VIP设置、点数调整、启用/禁用 |
| 角色管理 | 角色CRUD、菜单权限分配（树形选择） |
| 菜单管理 | 树形菜单CRUD、目录/菜单/按钮三级 |
| AI风格管理 | 完整50+参数字段可视化编辑、批量操作 |
| 作品审核 | 卡片/表格双视图、上架/下架、付费设置 |
| 订单管理 | 营收统计、退款操作、多维度筛选 |
| 素材管理 | 背景图/模板/场景管理、文件上传 |
| 系统配置 | 网站信息、定价、OSS、AI接口、密钥配置 |

### 用户前台
| 模块 | 功能 |
|------|------|
| 首页 | 品牌展示、热门风格、作品瀑布流 |
| 风格选择 | 分类筛选、风格卡片、参数预览 |
| 提示词编辑 | 自动填充、自定义修改、实时预览 |
| 任务进度 | 实时轮询、进度动画、结果展示 |
| 我的作品 | 网格管理、编辑信息、公开/私密 |
| 作品广场 | 瀑布流展示、点赞收藏 |
| 会员充值 | 套餐选择、支付模拟、充值记录 |
| 个人中心 | 资料编辑、密码修改、账户统计 |

## 七、常见问题

**Q: 数据库连接失败？**
A: 检查 `.env` 中的 `DB_HOST`、`DB_PORT`、`DB_USER`、`DB_PASSWORD` 是否正确，确保MySQL服务已启动。

**Q: 前端页面空白？**
A: 检查后端API是否正常运行，前端 `vite.config.js` 中的代理地址是否与后端端口一致。

**Q: AI风格配置页表单字段不全？**
A: `ai-style/List.vue` 包含全部50+参数字段，使用9个Tab分区组织。确保后端 `/api/admin/ai-styles` 接口返回完整字段。

**Q: 文件上传失败？**
A: 确保 `backend/uploads/` 目录存在且有写入权限：`mkdir -p backend/uploads && chmod 755 backend/uploads`

**Q: 如何修改默认端口？**
A: 后端修改 `.env` 中的 `PORT`，前端修改 `vite.config.js` 中 `server.port`。

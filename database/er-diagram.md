# AI图片平台 - ER关系图

## 一、整体关系概览

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           AI图片平台 ER关系总览                                  │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│   ┌──────────┐    1:N    ┌──────────┐    N:1    ┌───────────┐                  │
│   │  admin   │──────────▶│   role   │◀──────────│ role_menu │                  │
│   └──────────┘           └──────────┘           └───────────┘                  │
│                                          │              │                       │
│                                          │ 1:N          │ N:1                   │
│                                          ▼              ▼                       │
│                                    ┌──────────┐                                │
│                                    │  menu    │                                │
│                                    └──────────┘                                │
│                                                                                │
│   ┌──────────┐    1:N    ┌──────────┐    N:1    ┌───────────┐                  │
│   │   user   │──────────▶│ ai_task  │◀──────────│ ai_style  │                  │
│   │          │           └──────────┘           └───────────┘                  │
│   │          │    1:N        │                  │                               │
│   │          │──────────▶┌──────────┐           │                               │
│   │          │           │ ai_work  │◀──────────┘                               │
│   │          │           └──────────┘                                           │
│   │          │    1:N    ┌──────────┐                                           │
│   │          │──────────▶│pay_order │                                           │
│   └──────────┘           └──────────┘                                           │
│                                                                                │
│   ┌──────────┐        ┌──────────────┐       ┌──────────────┐                  │
│   │ material │        │ system_config│       │              │                  │
│   └──────────┘        └──────────────┘       └──────────────┘                  │
│                                                                                │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 二、详细ER关系图

```
                                ┌─────────────────────────────────┐
                                │            role (角色表)          │
                                ├─────────────────────────────────┤
                                │ PK  id              BIGINT       │
                                │     role_name       VARCHAR(50)  │
                                │ UK  role_key        VARCHAR(50)  │
                                │     description     VARCHAR(200) │
                                │     sort            INT          │
                                │     status          TINYINT      │
                                └──────────┬──────────┬───────────┘
                                           │          │
                                     1:N   │          │  1:N
                                           │          │
                    ┌──────────────────────┘          └──────────────────────┐
                    ▼                                                        ▼
┌─────────────────────────────┐                         ┌─────────────────────────────────┐
│       admin (管理员表)        │                         │     role_menu (角色菜单关联表)     │
├─────────────────────────────┤                         ├─────────────────────────────────┤
│ PK  id              BIGINT  │                         │ PK  id              BIGINT       │
│ UK  username        VARCHAR │                         │ FK  role_id ──────▶ role.id     │
│     password        VARCHAR │                         │ FK  menu_id ──────▶ menu.id     │
│     real_name       VARCHAR │                         └──────────────┬──────────────────┘
│     phone           VARCHAR │                                        │
│     email           VARCHAR │                                        │ N:1
│     avatar          VARCHAR │                                        ▼
│ FK  role_id ──────▶ role.id │                         ┌─────────────────────────────────┐
│     status          TINYINT │                         │         menu (菜单权限表)          │
│     last_login_time DATETIME│                         ├─────────────────────────────────┤
│     last_login_ip   VARCHAR │                         │ PK  id              BIGINT       │
└─────────────────────────────┘                         │ FK  parent_id ────▶ menu.id     │
                                                        │     menu_name       VARCHAR(50)  │
                                                        │     menu_type       TINYINT      │
                                                        │     path            VARCHAR(200) │
                                                        │     component       VARCHAR(200) │
                                                        │     icon            VARCHAR(50)  │
                                                        │     permission_key  VARCHAR(100) │
                                                        │     sort            INT          │
                                                        │     visible         TINYINT      │
                                                        │     status          TINYINT      │
                                                        └─────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                        user (用户表)                                     │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ PK  id                  BIGINT           │  UK  username        VARCHAR(50)              │
│     password            VARCHAR(255)     │  UK  phone           VARCHAR(20)              │
│     email               VARCHAR(100)     │      avatar          VARCHAR(500)             │
│     role                TINYINT          │      vip_level       TINYINT                  │
│     vip_expire_time     DATETIME         │      balance         DECIMAL(10,2)            │
│     points              INT              │      daily_upload_limit INT                   │
│     skin_preference     VARCHAR(50)      │      register_channel VARCHAR(50)             │
│     status              TINYINT          │                                               │
└──────────┬──────────────┬───────────────┬───────────────────────────────────────────────┘
           │              │               │
     1:N   │        1:N   │         1:N   │
           │              │               │
           ▼              ▼               ▼
┌──────────────────┐ ┌──────────────────┐ ┌──────────────────────────────────────────────┐
│  ai_task (任务表) │ │  ai_work (作品表) │ │            pay_order (支付订单表)               │
├──────────────────┤ ├──────────────────┤ ├──────────────────────────────────────────────┤
│ PK  id    BIGINT │ │ PK  id    BIGINT │ │ PK  id              BIGINT                    │
│ FK  user_id      │ │ FK  user_id      │ │ UK  order_no        VARCHAR(64)               │
│     style_id ─┐  │ │     task_id ─┐  │ │ FK  user_id ──────▶ user.id                  │
│     task_type │  │ │     style_id │  │ │     package_type    VARCHAR(50)                │
│     custom_   │  │ │     title    │  │ │     amount          DECIMAL(10,2)              │
│       prompt  │  │ │     description  │ │     pay_channel     VARCHAR(20)                │
│     full_     │  │ │     file_url │  │ │     pay_status      TINYINT                   │
│       prompt  │  │ │     thumbnail│  │ │     pay_time        DATETIME                  │
│     task_     │  │ │     file_type│  │ │     points_granted  INT                       │
│       status  │  │ │     duration │  │ │     bonus_points    INT                       │
│     points_   │  │ │     file_size│  │ │     expire_time     DATETIME                  │
│       cost    │  │ │     like_    │  │ │     remark          VARCHAR(500)              │
│     generation│  │ │       count  │  │ └──────────────────────────────────────────────┘
│       _time   │  │ │     collect_ │  │
│     result_url│  │ │       count  │  │
│     thumbnail │  │ │     view_    │  │
│       _url    │  │ │       count  │  │
│     fail_log  │  │ │     is_public│  │
│     priority  │  │ │     is_paid  │  │
└───────┬────────┘ │     price      │  │
        │          │ └──────┬───────┘  │
        │ N:1      └────────┼──────────┘
        │                   │ N:1
        ▼                   ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              ai_style (AI绘画风格配置表)                                   │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ PK  id                      BIGINT          │  核心提示词                                 │
│     style_name              VARCHAR(100)    │    positive_prompt     TEXT                │
│     category                VARCHAR(50)     │    negative_prompt     TEXT                │
│     style_desc              VARCHAR(500)    │                                            │
│                                             │  画面基础参数                               │
│     scene_type              VARCHAR(50)     │    resolution          VARCHAR(20)         │
│     aspect_ratio            VARCHAR(10)     │    quality_level       VARCHAR(20)         │
│                                             │                                            │
│                                             │  镜头与构图                                 │
│     depth_of_field          TINYINT         │    cinematic_composition TINYINT           │
│     camera_angle            VARCHAR(20)     │    perspective_strength TINYINT            │
│     visual_impact           TINYINT         │                                            │
│                                             │  光影与色彩                                 │
│     lighting_style          VARCHAR(50)     │    color_tone          VARCHAR(50)         │
│     light_intensity         TINYINT         │                                            │
│                                             │  人像参数                                   │
│     skin_tone               VARCHAR(20)     │    skin_glow           TINYINT             │
│     makeup_style            VARCHAR(20)     │    facial_features     VARCHAR(100)        │
│     hairstyle               VARCHAR(50)     │    face_angle          VARCHAR(20)         │
│     eye_style               VARCHAR(50)     │    beauty_level        TINYINT             │
│     remove_dark_circles     TINYINT         │    face_brighten       TINYINT             │
│     eye_enlarge             TINYINT         │                                            │
│                                             │  动态与氛围                                 │
│     wind_hair               TINYINT         │    falling_leaves      TINYINT             │
│     foreground_blur         TINYINT         │    dynamic_bg_blur     TINYINT             │
│                                             │                                            │
│                                             │  场景与背景                                 │
│     cloud_style             VARCHAR(20)     │    ground_element      VARCHAR(50)         │
│     subject_pose            VARCHAR(50)     │    body_composition    VARCHAR(20)         │
│     bg_style                VARCHAR(50)     │    grand_scene         TINYINT             │
│     remove_extra_hands      TINYINT         │                                            │
│                                             │  负面提示词开关                             │
│     negative_hands          TINYINT         │    negative_blur       TINYINT             │
│     negative_low_quality    TINYINT         │    negative_dark_circles TINYINT           │
│     negative_clutter        TINYINT         │    negative_extra_limbs TINYINT            │
│                                             │                                            │
│                                             │  高级功能开关                               │
│     expand_image            TINYINT         │    keep_english        TINYINT             │
│     dynamic_speed           TINYINT         │    dark_overlay        TINYINT             │
│     depth_strength          TINYINT         │                                            │
│                                             │  状态                                      │
│     is_enabled              TINYINT         │    sort_weight         INT                 │
│ FK  created_by ────────────▶ admin.id      │                                            │
└─────────────────────────────────────────────────────────────────────────────────────────┘


┌────────────────────────────────────────────┐    ┌──────────────────────────────────────┐
│        material (素材资源库表)               │    │       system_config (系统配置表)       │
├────────────────────────────────────────────┤    ├──────────────────────────────────────┤
│ PK  id                BIGINT               │    │ PK  id              BIGINT           │
│     material_name     VARCHAR(100)         │    │ UK  config_key      VARCHAR(100)     │
│     material_type     TINYINT              │    │     config_value    TEXT               │
│     category          VARCHAR(50)          │    │     config_desc     VARCHAR(200)       │
│     preview_url       VARCHAR(500)         │    └──────────────────────────────────────┘
│     file_url          VARCHAR(500)         │
│     description       VARCHAR(500)         │
│     prompt_template   TEXT                 │
│     sort              INT                  │
│     is_enabled        TINYINT              │
└────────────────────────────────────────────┘
```

---

## 三、表间关系明细

### 1. 权限模块（admin - role - menu）

```
┌─────────┐         ┌─────────┐         ┌─────────┐
│  admin  │───N:1──▶│  role   │◀──1:N───│role_menu│───N:1──▶ menu
│ (管理员) │         │ (角色)  │         │(关联表) │         │(菜单)
└─────────┘         └─────────┘         └─────────┘         └─────────┘
                                                                  │
                                                                  │ 自关联
                                                                  │
                                                              parent_id
```

| 关系 | 类型 | 说明 |
|------|------|------|
| admin.role_id → role.id | 多对一 | 一个管理员属于一个角色 |
| role_menu.role_id → role.id | 多对一 | 角色拥有多个菜单权限 |
| role_menu.menu_id → menu.id | 多对一 | 一个菜单可被多个角色使用 |
| menu.parent_id → menu.id | 自关联 | 树形菜单结构（目录→菜单→按钮） |

> role 与 menu 通过 role_menu 实现 **多对多** 关系。

---

### 2. 用户与任务/作品/订单模块

```
┌─────────┐  1:N   ┌─────────┐  N:1   ┌─────────┐
│  user   │───────▶│ ai_task │───────▶│ai_style │
│ (用户)  │        │ (任务)  │        │ (风格)  │
└────┬────┘        └────┬────┘        └─────────┘
     │                  │
     │ 1:N              │ 1:1
     │                  ▼
     │             ┌─────────┐
     │             │ ai_work │
     │             │ (作品)  │
     │             └─────────┘
     │
     │ 1:N
     ▼
┌─────────┐
│pay_order│
│ (订单)  │
└─────────┘
```

| 关系 | 类型 | 说明 |
|------|------|------|
| user.id ← ai_task.user_id | 一对多 | 一个用户可创建多个生成任务 |
| user.id ← ai_work.user_id | 一对多 | 一个用户可拥有多个作品 |
| user.id ← pay_order.user_id | 一对多 | 一个用户可有多个支付订单 |
| ai_style.id ← ai_task.style_id | 一对多 | 一种风格可被多个任务使用 |
| ai_style.id ← ai_work.style_id | 一对多 | 一种风格可产生多个作品 |
| ai_task.id ← ai_work.task_id | 一对一 | 一个任务对应一个作品（成功时） |

---

### 3. 风格与管理模块

| 关系 | 类型 | 说明 |
|------|------|------|
| admin.id ← ai_style.created_by | 一对多 | 一个管理员可创建多个风格配置 |

---

## 四、外键索引汇总

| 表名 | 外键字段 | 指向 | 索引名 |
|------|----------|------|--------|
| admin | role_id | role.id | idx_role_id |
| role_menu | role_id | role.id | idx_role_id |
| role_menu | menu_id | menu.id | idx_menu_id |
| menu | parent_id | menu.id | idx_parent_id |
| ai_task | user_id | user.id | idx_user_id |
| ai_task | style_id | ai_style.id | idx_style_id |
| ai_work | user_id | user.id | idx_user_id |
| ai_work | task_id | ai_task.id | idx_task_id |
| ai_work | style_id | ai_style.id | idx_style_id |
| pay_order | user_id | user.id | idx_user_id |
| ai_style | created_by | admin.id | (建议补充索引) |

---

## 五、核心业务流程数据流

```
用户选择风格                提交生成任务                 AI生成完成
    │                          │                          │
    ▼                          ▼                          ▼
┌─────────┐  读取参数   ┌─────────┐  写入结果   ┌─────────┐
│ai_style │───────────▶│ ai_task │───────────▶│ ai_work │
└─────────┘             └─────────┘             └─────────┘
                              │
                              │ 扣费
                              ▼
                        ┌─────────┐
                        │  user   │  points - points_cost
                        │ (用户)  │
                        └─────────┘
                              │
                              │ 充值/购买VIP
                              ▼
                        ┌─────────┐
                        │pay_order│  支付成功后更新 user
                        │ (订单)  │  的 vip_level / points
                        └─────────┘
```

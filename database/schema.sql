-- ============================================================
-- AI图片平台数据库 - 完整建库建表脚本
-- 数据库: MySQL 8.0+
-- 字符集: utf8mb4 / utf8mb4_unicode_ci
-- 创建时间: 2026-04-03
-- ============================================================

-- 如果数据库已存在则删除重建（开发环境使用，生产环境请注释掉）
DROP DATABASE IF EXISTS ai_image_platform;

-- 创建数据库
CREATE DATABASE ai_image_platform
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_unicode_ci;

USE ai_image_platform;

-- ============================================================
-- 1. user 用户表
-- 说明: 存储平台所有注册用户的基本信息、VIP状态、余额积分等
-- ============================================================
CREATE TABLE user (
    id              BIGINT          AUTO_INCREMENT  COMMENT '主键ID',
    username        VARCHAR(50)     NOT NULL        COMMENT '用户名（唯一）',
    password        VARCHAR(255)    NOT NULL        COMMENT '登录密码（BCrypt加密）',
    phone           VARCHAR(20)     NULL            COMMENT '手机号码（唯一，可选）',
    email           VARCHAR(100)    NULL            COMMENT '电子邮箱',
    avatar          VARCHAR(500)    NULL            COMMENT '头像URL',
    role            TINYINT         DEFAULT 0       COMMENT '角色: 0-普通用户 1-创作者 2-管理员',
    vip_level       TINYINT         DEFAULT 0       COMMENT 'VIP等级: 0-非VIP 1-月卡 2-季卡 3-年卡',
    vip_expire_time DATETIME        NULL            COMMENT 'VIP到期时间',
    balance         DECIMAL(10,2)   DEFAULT 0.00    COMMENT '账户余额（元）',
    points          INT             DEFAULT 0       COMMENT '剩余积分（可用于生成扣费）',
    daily_upload_limit INT          DEFAULT 10      COMMENT '每日上传次数上限',
    skin_preference VARCHAR(50)     NULL            COMMENT '用户肤色偏好设置',
    register_channel VARCHAR(50)    NULL            COMMENT '注册渠道来源（如微信小程序、抖音等）',
    status          TINYINT         DEFAULT 1       COMMENT '账号状态: 0-禁用 1-正常',
    create_time     DATETIME        DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
    update_time     DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
    is_delete       TINYINT         DEFAULT 0       COMMENT '逻辑删除: 0-未删除 1-已删除',
    PRIMARY KEY (id),
    UNIQUE KEY uk_username (username),
    UNIQUE KEY uk_phone (phone),
    INDEX idx_username (username),
    INDEX idx_phone (phone),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- ============================================================
-- 2. admin 管理员表
-- 说明: 后台管理员账号信息，与角色表关联实现RBAC权限控制
-- ============================================================
CREATE TABLE admin (
    id              BIGINT          AUTO_INCREMENT  COMMENT '主键ID',
    username        VARCHAR(50)     NOT NULL        COMMENT '管理员账号（唯一）',
    password        VARCHAR(255)    NOT NULL        COMMENT '登录密码（BCrypt加密）',
    real_name       VARCHAR(50)     NULL            COMMENT '真实姓名',
    phone           VARCHAR(20)     NULL            COMMENT '联系电话',
    email           VARCHAR(100)    NULL            COMMENT '邮箱地址',
    avatar          VARCHAR(500)    NULL            COMMENT '头像URL',
    role_id         BIGINT          NULL            COMMENT '关联角色ID（关联role表）',
    status          TINYINT         DEFAULT 1       COMMENT '状态: 0-禁用 1-正常',
    last_login_time DATETIME        NULL            COMMENT '最后登录时间',
    last_login_ip   VARCHAR(50)     NULL            COMMENT '最后登录IP地址',
    create_time     DATETIME        DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time     DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
    is_delete       TINYINT         DEFAULT 0       COMMENT '逻辑删除: 0-未删除 1-已删除',
    PRIMARY KEY (id),
    UNIQUE KEY uk_username (username),
    INDEX idx_username (username),
    INDEX idx_role_id (role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='管理员表';

-- ============================================================
-- 3. role 角色表
-- 说明: RBAC权限模型中的角色定义，用于后台管理员权限分配
-- ============================================================
CREATE TABLE role (
    id              BIGINT          AUTO_INCREMENT  COMMENT '主键ID',
    role_name       VARCHAR(50)     NOT NULL        COMMENT '角色显示名称',
    role_key        VARCHAR(50)     NOT NULL        COMMENT '角色唯一标识（如 super_admin）',
    description     VARCHAR(200)    NULL            COMMENT '角色描述',
    sort            INT             DEFAULT 0       COMMENT '排序值（升序）',
    status          TINYINT         DEFAULT 1       COMMENT '状态: 0-禁用 1-正常',
    create_time     DATETIME        DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time     DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
    is_delete       TINYINT         DEFAULT 0       COMMENT '逻辑删除: 0-未删除 1-已删除',
    PRIMARY KEY (id),
    UNIQUE KEY uk_role_key (role_key),
    INDEX idx_role_key (role_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色表';

-- ============================================================
-- 4. menu 菜单表
-- 说明: 后台管理系统菜单与按钮权限，支持树形结构（parent_id）
-- ============================================================
CREATE TABLE menu (
    id              BIGINT          AUTO_INCREMENT  COMMENT '主键ID',
    parent_id       BIGINT          DEFAULT 0       COMMENT '父菜单ID（0表示顶级）',
    menu_name       VARCHAR(50)     NOT NULL        COMMENT '菜单名称',
    menu_type       TINYINT         NULL            COMMENT '菜单类型: 0-目录 1-菜单 2-按钮',
    path            VARCHAR(200)    NULL            COMMENT '路由路径',
    component       VARCHAR(200)    NULL            COMMENT '前端组件路径',
    icon            VARCHAR(50)     NULL            COMMENT '菜单图标',
    permission_key  VARCHAR(100)    NULL            COMMENT '权限标识（如 system:user:list）',
    sort            INT             DEFAULT 0       COMMENT '排序值（升序）',
    visible         TINYINT         DEFAULT 1       COMMENT '是否可见: 0-隐藏 1-显示',
    status          TINYINT         DEFAULT 1       COMMENT '状态: 0-禁用 1-正常',
    create_time     DATETIME        DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time     DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
    is_delete       TINYINT         DEFAULT 0       COMMENT '逻辑删除: 0-未删除 1-已删除',
    PRIMARY KEY (id),
    INDEX idx_parent_id (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='菜单权限表';

-- ============================================================
-- 5. role_menu 角色菜单关联表
-- 说明: 多对多关联表，记录每个角色拥有哪些菜单/按钮权限
-- ============================================================
CREATE TABLE role_menu (
    id              BIGINT          AUTO_INCREMENT  COMMENT '主键ID',
    role_id         BIGINT          NOT NULL        COMMENT '角色ID（关联role表）',
    menu_id         BIGINT          NOT NULL        COMMENT '菜单ID（关联menu表）',
    create_time     DATETIME        DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time     DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
    is_delete       TINYINT         DEFAULT 0       COMMENT '逻辑删除: 0-未删除 1-已删除',
    PRIMARY KEY (id),
    UNIQUE KEY uk_role_menu (role_id, menu_id),
    INDEX idx_role_id (role_id),
    INDEX idx_menu_id (menu_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色菜单关联表';

-- ============================================================
-- 6. ai_style AI绘画风格配置表（核心表）
-- 说明: 存储所有AI绘画风格的完整参数配置，包括提示词、画质参数、
--       人像参数、背景参数、负面提示词开关等，是生成AI图片的核心依据
-- ============================================================
CREATE TABLE ai_style (
    id                      BIGINT          AUTO_INCREMENT  COMMENT '主键ID',
    style_name              VARCHAR(100)    NOT NULL        COMMENT '风格名称（如：游戏CG风、日系动漫风）',
    category                VARCHAR(50)     NULL            COMMENT '风格分类（如：人像、风景、二次元）',
    style_desc              VARCHAR(500)    NULL            COMMENT '风格描述，供前端展示',

    -- ===== 核心提示词 =====
    positive_prompt         TEXT            NULL            COMMENT '正面提示词完整文本（英文，直接用于AI生成）',
    negative_prompt         TEXT            NULL            COMMENT '负面提示词文本（英文，排除不想要的元素）',

    -- ===== 画面基础参数 =====
    scene_type              VARCHAR(50)     NULL            COMMENT '画面风格类型：游戏CG/日系动漫/宫崎骏/韩系画报/纯欲风/日系清新/简约高级',
    resolution              VARCHAR(20)     DEFAULT '1024x1024' COMMENT '输出分辨率（如 1024x1024、1920x1080）',
    aspect_ratio            VARCHAR(10)     DEFAULT '1:1'   COMMENT '画面比例（如 1:1、16:9、3:4）',
    quality_level           VARCHAR(20)     NULL            COMMENT '画质等级：8K/4K/超高清',

    -- ===== 镜头与构图参数 =====
    depth_of_field          TINYINT         DEFAULT 0       COMMENT '浅景深开关: 0-关 1-开',
    cinematic_composition   TINYINT         DEFAULT 0       COMMENT '电影感构图: 0-关 1-开',
    camera_angle            VARCHAR(20)     NULL            COMMENT '镜头角度：特写/仰拍/平视/俯拍',
    perspective_strength    TINYINT         NULL            COMMENT '透视强度 1-10',
    visual_impact           TINYINT         NULL            COMMENT '视觉冲击力 1-10',

    -- ===== 光影与色彩参数 =====
    lighting_style          VARCHAR(50)     NULL            COMMENT '光影风格：治愈光影/柔和色调/自然光影/柔光滤镜/光影交错',
    color_tone              VARCHAR(50)     NULL            COMMENT '色调：柔和/冷调/暖调/自然',
    light_intensity         TINYINT         NULL            COMMENT '光影强度 1-10',

    -- ===== 人像参数（肤色/妆容/五官） =====
    skin_tone               VARCHAR(20)     NULL            COMMENT '肤色：冷调白皮/自然/小麦色',
    skin_glow               TINYINT         DEFAULT 0       COMMENT '水光肌效果: 0-关 1-开',
    makeup_style            VARCHAR(20)     NULL            COMMENT '妆容风格：清透底妆/自然/精致',
    facial_features         VARCHAR(100)    NULL            COMMENT '五官描述：精致五官/柔和轮廓/立体五官',
    hairstyle               VARCHAR(50)     NULL            COMMENT '发型：高颅顶长发/短发/卷发/马尾',
    face_angle              VARCHAR(20)     NULL            COMMENT '面部角度：侧脸/正面/四分之三侧',
    eye_style               VARCHAR(50)     NULL            COMMENT '眼神风格：温柔眼神/锐利/清澈/灵动',
    beauty_level            TINYINT         NULL            COMMENT '美颜强度 1-10',
    remove_dark_circles     TINYINT         DEFAULT 1       COMMENT '去除黑眼圈: 0-关 1-开',
    face_brighten           TINYINT         DEFAULT 1       COMMENT '面部提亮: 0-关 1-开',
    eye_enlarge             TINYINT         DEFAULT 0       COMMENT '放大眼睛: 0-关 1-开',

    -- ===== 动态与氛围参数 =====
    wind_hair               TINYINT         DEFAULT 0       COMMENT '风吹长发效果: 0-关 1-开',
    falling_leaves          TINYINT         DEFAULT 0       COMMENT '落叶飞溅效果: 0-关 1-开',
    foreground_blur         TINYINT         DEFAULT 1       COMMENT '前景虚化: 0-关 1-开',
    dynamic_bg_blur         TINYINT         DEFAULT 1       COMMENT '动态背景虚化: 0-关 1-开',

    -- ===== 场景与背景参数 =====
    cloud_style             VARCHAR(20)     NULL            COMMENT '云朵风格：柔和/蓬松/飘逸',
    ground_element          VARCHAR(50)     NULL            COMMENT '地面元素：清新草地/花海/街道/沙滩',
    subject_pose            VARCHAR(50)     NULL            COMMENT '主体姿态：少女背影/正面半身/侧面/回眸',
    body_composition        VARCHAR(20)     NULL            COMMENT '构图范围：上半身构图/全身/特写/半身',
    remove_extra_hands      TINYINT         DEFAULT 1       COMMENT '去除多余手部动作: 0-关 1-开',
    bg_style                VARCHAR(50)     NULL            COMMENT '背景风格：纯白干净/自然风景/城市/室内',
    grand_scene             TINYINT         DEFAULT 0       COMMENT '宏大场景（如天安门、长城等）: 0-关 1-开',

    -- ===== 负面提示词开关 =====
    negative_hands          TINYINT         DEFAULT 1       COMMENT '负面提示词-手部畸形过滤: 0-关 1-开',
    negative_blur           TINYINT         DEFAULT 1       COMMENT '负面提示词-模糊过滤: 0-关 1-开',
    negative_low_quality    TINYINT         DEFAULT 1       COMMENT '负面提示词-低画质过滤: 0-关 1-开',
    negative_dark_circles   TINYINT         DEFAULT 1       COMMENT '负面提示词-黑眼圈过滤: 0-关 1-开',
    negative_clutter        TINYINT         DEFAULT 1       COMMENT '负面提示词-杂乱背景过滤: 0-关 1-开',
    negative_extra_limbs    TINYINT         DEFAULT 1       COMMENT '负面提示词-多余肢体过滤: 0-关 1-开',

    -- ===== 高级功能开关 =====
    expand_image            TINYINT         DEFAULT 0       COMMENT '扩图功能开关: 0-关 1-开',
    keep_english            TINYINT         DEFAULT 1       COMMENT '英文提示词保留开关: 0-翻译 1-保留英文',
    dynamic_speed           TINYINT         DEFAULT 0       COMMENT '动态速度感: 0-关 1-开',
    dark_overlay            TINYINT         DEFAULT 0       COMMENT '暗部叠加: 0-关 1-开',
    depth_strength          TINYINT         DEFAULT 5       COMMENT '景深强度 1-10',

    -- ===== 状态与排序 =====
    is_enabled              TINYINT         DEFAULT 1       COMMENT '是否启用: 0-禁用 1-启用',
    sort_weight             INT             DEFAULT 0       COMMENT '排序权重（降序，越大越靠前）',
    created_by              BIGINT          NULL            COMMENT '创建人管理员ID（关联admin表）',

    -- ===== 通用审计字段 =====
    create_time             DATETIME        DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time             DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
    is_delete               TINYINT         DEFAULT 0       COMMENT '逻辑删除: 0-未删除 1-已删除',

    PRIMARY KEY (id),
    INDEX idx_category (category),
    INDEX idx_is_enabled (is_enabled),
    INDEX idx_scene_type (scene_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI绘画风格配置表';

-- ============================================================
-- 7. ai_task 作品任务表
-- 说明: 记录用户每次AI生成任务的状态、参数、结果，支持异步队列处理
-- ============================================================
CREATE TABLE ai_task (
    id              BIGINT          AUTO_INCREMENT  COMMENT '主键ID',
    user_id         BIGINT          NOT NULL        COMMENT '发起任务的用户ID（关联user表）',
    style_id        BIGINT          NULL            COMMENT '使用的风格ID（关联ai_style表）',
    task_type       TINYINT         NULL            COMMENT '任务类型: 1-图片生成 2-短视频生成',
    custom_prompt   TEXT            NULL            COMMENT '用户自定义补充提示词',
    full_prompt     TEXT            NULL            COMMENT '最终完整提示词（风格提示词+用户补充）',
    task_status     TINYINT         DEFAULT 0       COMMENT '任务状态: 0-待处理 1-生成中 2-成功 3-失败',
    points_cost     INT             DEFAULT 0       COMMENT '本次消耗积分',
    generation_time INT             NULL            COMMENT '生成耗时（秒）',
    result_url      VARCHAR(500)    NULL            COMMENT '生成结果文件URL',
    thumbnail_url   VARCHAR(500)    NULL            COMMENT '缩略图URL',
    fail_log        TEXT            NULL            COMMENT '失败原因日志',
    priority        INT             DEFAULT 0       COMMENT '任务优先级（越大越优先）',
    create_time     DATETIME        DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time     DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
    is_delete       TINYINT         DEFAULT 0       COMMENT '逻辑删除: 0-未删除 1-已删除',
    PRIMARY KEY (id),
    INDEX idx_user_id (user_id),
    INDEX idx_style_id (style_id),
    INDEX idx_task_status (task_status),
    INDEX idx_create_time (create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI生成任务表';

-- ============================================================
-- 8. ai_work 作品资源表
-- 说明: 存储AI生成成功的作品资源，支持点赞、收藏、付费下载等社交与商业化功能
-- ============================================================
CREATE TABLE ai_work (
    id              BIGINT          AUTO_INCREMENT  COMMENT '主键ID',
    task_id         BIGINT          NULL            COMMENT '关联的生成任务ID（关联ai_task表）',
    user_id         BIGINT          NOT NULL        COMMENT '作品所属用户ID（关联user表）',
    style_id        BIGINT          NULL            COMMENT '使用的风格ID（关联ai_style表）',
    title           VARCHAR(200)    NULL            COMMENT '作品标题',
    description     VARCHAR(500)    NULL            COMMENT '作品描述',
    file_url        VARCHAR(500)    NOT NULL        COMMENT '作品文件URL（必填）',
    thumbnail_url   VARCHAR(500)    NULL            COMMENT '缩略图URL',
    file_type       TINYINT         NULL            COMMENT '文件类型: 1-图片 2-视频',
    duration        INT             NULL            COMMENT '视频时长（秒），图片为NULL',
    file_size       BIGINT          DEFAULT 0       COMMENT '文件大小（字节）',
    like_count      INT             DEFAULT 0       COMMENT '点赞数',
    collect_count   INT             DEFAULT 0       COMMENT '收藏数',
    view_count      INT             DEFAULT 0       COMMENT '浏览数',
    is_public       TINYINT         DEFAULT 0       COMMENT '是否公开: 0-私有 1-公开',
    is_paid         TINYINT         DEFAULT 0       COMMENT '是否付费: 0-免费 1-付费',
    price           DECIMAL(10,2)   DEFAULT 0.00    COMMENT '付费价格（元）',
    create_time     DATETIME        DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time     DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
    is_delete       TINYINT         DEFAULT 0       COMMENT '逻辑删除: 0-未删除 1-已删除',
    PRIMARY KEY (id),
    INDEX idx_user_id (user_id),
    INDEX idx_task_id (task_id),
    INDEX idx_style_id (style_id),
    INDEX idx_is_public (is_public)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI作品资源表';

-- ============================================================
-- 9. pay_order 支付订单表
-- 说明: 记录用户充值、购买VIP、购买积分等支付订单，支持支付宝/微信双渠道
-- ============================================================
CREATE TABLE pay_order (
    id              BIGINT          AUTO_INCREMENT  COMMENT '主键ID',
    order_no        VARCHAR(64)     NOT NULL        COMMENT '订单编号（唯一，业务生成）',
    user_id         BIGINT          NOT NULL        COMMENT '下单用户ID（关联user表）',
    package_type    VARCHAR(50)     NULL            COMMENT '套餐类型（如 month_vip / year_vip / 100points）',
    amount          DECIMAL(10,2)   NOT NULL        COMMENT '支付金额（元）',
    pay_channel     VARCHAR(20)     NULL            COMMENT '支付渠道: alipay-支付宝 wechat-微信',
    pay_status      TINYINT         DEFAULT 0       COMMENT '支付状态: 0-待支付 1-已支付 2-已取消 3-已退款',
    pay_time        DATETIME        NULL            COMMENT '实际支付时间',
    points_granted  INT             DEFAULT 0       COMMENT '实际发放积分',
    bonus_points    INT             DEFAULT 0       COMMENT '赠送积分',
    expire_time     DATETIME        NULL            COMMENT '订单过期时间（超时自动取消）',
    remark          VARCHAR(500)    NULL            COMMENT '备注信息',
    create_time     DATETIME        DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time     DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
    is_delete       TINYINT         DEFAULT 0       COMMENT '逻辑删除: 0-未删除 1-已删除',
    PRIMARY KEY (id),
    UNIQUE KEY uk_order_no (order_no),
    INDEX idx_user_id (user_id),
    INDEX idx_order_no (order_no),
    INDEX idx_pay_status (pay_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='支付订单表';

-- ============================================================
-- 10. material 素材资源库表
-- 说明: 存储平台预设的素材资源，包括背景图、模板提示词、预设场景等，
--       供用户在生成时快速选择使用
-- ============================================================
CREATE TABLE material (
    id              BIGINT          AUTO_INCREMENT  COMMENT '主键ID',
    material_name   VARCHAR(100)    NOT NULL        COMMENT '素材名称',
    material_type   TINYINT         NULL            COMMENT '素材类型: 1-背景图 2-模板提示词 3-预设场景',
    category        VARCHAR(50)     NULL            COMMENT '素材分类（如：自然、城市、室内）',
    preview_url     VARCHAR(500)    NULL            COMMENT '预览图URL',
    file_url        VARCHAR(500)    NULL            COMMENT '素材文件URL',
    description     VARCHAR(500)    NULL            COMMENT '素材描述',
    prompt_template TEXT            NULL            COMMENT '提示词模板（模板类型专用）',
    sort            INT             DEFAULT 0       COMMENT '排序值（升序）',
    is_enabled      TINYINT         DEFAULT 1       COMMENT '是否启用: 0-禁用 1-启用',
    create_time     DATETIME        DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time     DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
    is_delete       TINYINT         DEFAULT 0       COMMENT '逻辑删除: 0-未删除 1-已删除',
    PRIMARY KEY (id),
    INDEX idx_material_type (material_type),
    INDEX idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='素材资源库表';

-- ============================================================
-- 11. system_config 系统配置表
-- 说明: 存储平台全局配置项，KV结构，支持运行时动态修改
-- ============================================================
CREATE TABLE system_config (
    id              BIGINT          AUTO_INCREMENT  COMMENT '主键ID',
    config_key      VARCHAR(100)    NOT NULL        COMMENT '配置键（唯一）',
    config_value    TEXT            NULL            COMMENT '配置值',
    config_desc     VARCHAR(200)    NULL            COMMENT '配置项说明',
    create_time     DATETIME        DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time     DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
    is_delete       TINYINT         DEFAULT 0       COMMENT '逻辑删除: 0-未删除 1-已删除',
    PRIMARY KEY (id),
    UNIQUE KEY uk_config_key (config_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统配置表';


-- ============================================================
-- ============================================================
--                   测试数据 INSERT
-- ============================================================
-- ============================================================

-- ============================================================
-- user 测试数据（3条）
-- ============================================================
INSERT INTO user (id, username, password, phone, email, avatar, role, vip_level, vip_expire_time, balance, points, daily_upload_limit, skin_preference, register_channel, status) VALUES
(1, 'alice',     '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '13800138001', 'alice@example.com',     'https://oss.example.com/avatar/alice.png',     0, 1, '2026-05-03 00:00:00', 100.00, 500,  10, '自然',   'wechat',   1),
(2, 'bob_creator','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '13800138002', 'bob@example.com',       'https://oss.example.com/avatar/bob.png',       1, 2, '2026-07-03 00:00:00', 250.50, 1200, 50, '冷调白皮','douyin',   1),
(3, 'charlie_admin','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','13800138003','charlie@example.com','https://oss.example.com/avatar/charlie.png',  2, 0, NULL,                  0.00,   0,    999, NULL,     'official', 1);

-- ============================================================
-- role 测试数据（3条）
-- ============================================================
INSERT INTO role (id, role_name, role_key, description, sort, status) VALUES
(1, '超级管理员', 'super_admin', '拥有系统所有权限，不可删除', 1, 1),
(2, '普通管理员', 'admin',       '负责日常运营与内容审核',     2, 1),
(3, '运营专员',   'operator',    '负责素材管理与用户运营',     3, 1);

-- ============================================================
-- admin 测试数据（2条）
-- 密码均为 BCrypt 哈希占位，实际明文可自定义
-- ============================================================
INSERT INTO admin (id, username, password, real_name, phone, email, avatar, role_id, status, last_login_time, last_login_ip) VALUES
(1, 'superadmin', '$2a$10$EixZaYVK1fsp1YXyKNKDp.Te4jKl7ZgA9mVQwv9D5S6aBCdEfG0Hy', '张三', '13900000001', 'superadmin@example.com', 'https://oss.example.com/avatar/superadmin.png', 1, 1, '2026-04-02 10:00:00', '192.168.1.100'),
(2, 'admin01',    '$2a$10$EixZaYVK1fsp1YXyKNKDp.Te4jKl7ZgA9mVQwv9D5S6aBCdEfG0Hy', '李四', '13900000002', 'admin01@example.com',    'https://oss.example.com/avatar/admin01.png',    2, 1, '2026-04-01 14:30:00', '192.168.1.101');

-- ============================================================
-- menu 测试数据（18条，含目录、菜单、按钮三级）
-- ============================================================
INSERT INTO menu (id, parent_id, menu_name, menu_type, path, component, icon, permission_key, sort, visible, status) VALUES
-- 一级目录
(1,  0, '系统管理',   0, '/system',      NULL,                    'setting',  NULL,                   1, 1, 1),
(2,  0, '用户管理',   0, '/user',        NULL,                    'user',     NULL,                   2, 1, 1),
(3,  0, 'AI风格管理', 0, '/ai-style',    NULL,                    'picture',  NULL,                   3, 1, 1),
(4,  0, '作品管理',   0, '/work',        NULL,                    'file',     NULL,                   4, 1, 1),
(5,  0, '财务管理',   0, '/finance',     NULL,                    'money',    NULL,                   5, 1, 1),
(6,  0, '素材管理',   0, '/material',    NULL,                    'folder',   NULL,                   6, 1, 1),
-- 二级菜单 - 系统管理
(7,  1, '角色管理',   1, '/system/role',  'system/role/index',     NULL,       'system:role:list',     1, 1, 1),
(8,  1, '菜单管理',   1, '/system/menu',  'system/menu/index',     NULL,       'system:menu:list',     2, 1, 1),
(9,  1, '系统配置',   1, '/system/config','system/config/index',   NULL,       'system:config:list',   3, 1, 1),
-- 二级菜单 - 用户管理
(10, 2, '用户列表',   1, '/user/list',    'user/list/index',       NULL,       'user:list',            1, 1, 1),
-- 二级菜单 - AI风格管理
(11, 3, '风格列表',   1, '/ai-style/list','ai-style/list/index',   NULL,       'ai:style:list',        1, 1, 1),
-- 二级菜单 - 作品管理
(12, 4, '作品列表',   1, '/work/list',    'work/list/index',       NULL,       'work:list',            1, 1, 1),
-- 二级菜单 - 财务管理
(13, 5, '订单列表',   1, '/finance/order','finance/order/index',   NULL,       'finance:order:list',   1, 1, 1),
-- 二级菜单 - 素材管理
(14, 6, '素材列表',   1, '/material/list','material/list/index',   NULL,       'material:list',        1, 1, 1),
-- 三级按钮 - 角色管理
(15, 7, '角色新增',   2, NULL,             NULL,                    NULL,       'system:role:add',      1, 1, 1),
(16, 7, '角色编辑',   2, NULL,             NULL,                    NULL,       'system:role:edit',     2, 1, 1),
-- 三级按钮 - 用户列表
(17, 10,'用户禁用',   2, NULL,             NULL,                    NULL,       'user:disable',         1, 1, 1),
-- 三级按钮 - 风格管理
(18, 11,'风格新增',   2, NULL,             NULL,                    NULL,       'ai:style:add',         1, 1, 1);

-- ============================================================
-- role_menu 测试数据（超级管理员拥有全部菜单，普通管理员拥有部分）
-- ============================================================
INSERT INTO role_menu (role_id, menu_id) VALUES
-- 超级管理员(1) 拥有所有菜单
(1, 1),  (1, 2),  (1, 3),  (1, 4),  (1, 5),  (1, 6),
(1, 7),  (1, 8),  (1, 9),  (1, 10), (1, 11), (1, 12),
(1, 13), (1, 14), (1, 15), (1, 16), (1, 17), (1, 18),
-- 普通管理员(2) 拥有用户管理、作品管理、素材管理
(2, 2),  (2, 4),  (2, 6),
(2, 10), (2, 12), (2, 14),
(2, 17);

-- ============================================================
-- ai_style 测试数据（7条完整记录）
-- 每条包含完整可用的英文正面/负面提示词及全部参数字段
-- ============================================================
INSERT INTO ai_style (id, style_name, category, style_desc,
    positive_prompt, negative_prompt,
    scene_type, resolution, aspect_ratio, quality_level,
    depth_of_field, cinematic_composition, camera_angle, perspective_strength, visual_impact,
    lighting_style, color_tone, light_intensity,
    skin_tone, skin_glow, makeup_style, facial_features, hairstyle, face_angle, eye_style, beauty_level,
    remove_dark_circles, face_brighten, eye_enlarge,
    wind_hair, falling_leaves, foreground_blur, dynamic_bg_blur,
    cloud_style, ground_element, subject_pose, body_composition, remove_extra_hands, bg_style, grand_scene,
    negative_hands, negative_blur, negative_low_quality, negative_dark_circles, negative_clutter, negative_extra_limbs,
    expand_image, keep_english, dynamic_speed, dark_overlay, depth_strength,
    is_enabled, sort_weight, created_by) VALUES

-- 1. 游戏CG风
(1, '游戏CG风', '游戏', '高品质游戏CG渲染风格，适合角色立绘与宣传海报',
    'masterpiece, best quality, ultra detailed, 8K resolution, game CG illustration, cinematic lighting, dramatic composition, epic scene, volumetric light, ray tracing, global illumination, sharp focus, professional digital art, concept art, character design, beautiful detailed eyes, flowing hair, dynamic pose, fantasy atmosphere, rich colors, high contrast, film grain, depth of field, bokeh background, studio quality, award winning artwork',
    'worst quality, low quality, blurry, deformed, disfigured, bad anatomy, bad hands, extra fingers, missing fingers, extra limbs, fused fingers, mutated hands, poorly drawn face, mutation, ugly, old, duplicate, morbid, mutilated, out of frame, extra legs, watermark, signature, text, logo, banner, banner, cropped, jpeg artifacts, lowres',
    '游戏CG', '1920x1080', '16:9', '8K',
    1, 1, '平视', 7, 9,
    '光影交错', '自然', 8,
    '自然', 1, '精致', '立体五官', '高颅顶长发', '四分之三侧', '锐利', 5,
    1, 1, 0,
    1, 0, 1, 1,
    '蓬松', '清新草地', '正面半身', '全身', 1, '自然风景', 0,
    1, 1, 1, 1, 1, 1,
    0, 1, 1, 0, 6,
    1, 100, 1),

-- 2. 日系动漫风
(2, '日系动漫风', '二次元', '日系动漫赛璐璐风格，色彩鲜明，线条清晰，适合二次元人像',
    'masterpiece, best quality, anime style, cel shading, vivid colors, clean lines, Japanese anime illustration, beautiful anime girl, detailed face, large expressive eyes, colorful hair, cherry blossom background, soft sky, spring atmosphere, dynamic angle, high detail background, studio anime quality, key visual, official art style, pixiv ranking, trending on pixiv',
    'worst quality, low quality, blurry, realistic, photorealistic, 3D, deformed, bad anatomy, bad hands, extra fingers, missing fingers, extra limbs, watermark, signature, text, logo, ugly, duplicate, morbid, cropped, jpeg artifacts, lowres, poorly drawn, simple background',
    '日系动漫', '1024x1024', '1:1', '4K',
    0, 0, '平视', 5, 6,
    '柔和色调', '柔和', 5,
    '冷调白皮', 0, '自然', '精致五官', '高颅顶长发', '正面', '清澈', 4,
    1, 1, 1,
    1, 1, 0, 0,
    '柔和', '花海', '正面半身', '上半身构图', 1, '自然风景', 0,
    1, 1, 1, 1, 1, 1,
    0, 1, 0, 0, 4,
    1, 90, 1),

-- 3. 宫崎骏风
(3, '宫崎骏风', '治愈', '宫崎骏吉卜力工作室治愈动画风格，温暖柔和，充满自然气息',
    'masterpiece, best quality, Studio Ghibli style, Hayao Miyazaki anime, watercolor texture, warm soft lighting, peaceful atmosphere, lush green nature, blue sky with fluffy white clouds, gentle breeze, countryside scenery, hand painted background, nostalgic feeling, soft pastel colors, dreamy atmosphere, healing scene, beautiful landscape, detailed clouds, fresh green grass, warm sunlight filtering through trees, childhood memory, whimsical, magical realism',
    'worst quality, low quality, blurry, dark, scary, horror, realistic, photographic, 3D render, deformed, bad anatomy, bad hands, extra fingers, watermark, signature, text, logo, ugly, harsh shadows, cold colors, violent, blood',
    '宫崎骏', '1024x1024', '1:1', '4K',
    0, 0, '平视', 4, 5,
    '治愈光影', '暖调', 5,
    '自然', 0, '自然', '柔和轮廓', '马尾', '侧面', '温柔眼神', 3,
    1, 1, 0,
    1, 1, 0, 0,
    '蓬松', '清新草地', '少女背影', '全身', 1, '自然风景', 0,
    1, 1, 1, 1, 1, 1,
    0, 1, 0, 0, 3,
    1, 85, 1),

-- 4. 韩系画报风
(4, '韩系画报风', '人像', '韩系杂志画报风格，高级感妆容，时尚大片质感',
    'masterpiece, best quality, ultra detailed, 8K, Korean fashion magazine editorial, high fashion photography, professional studio lighting, softbox, beauty dish, clean background, minimalist composition, elegant pose, flawless skin, natural makeup, dewy skin, glass skin, high-end fashion, Vogue Korea style, editorial photography, sharp focus, beautiful lighting, soft shadows, neutral tones, sophisticated atmosphere, full body shot, model pose',
    'worst quality, low quality, blurry, deformed, bad anatomy, bad hands, extra fingers, missing fingers, extra limbs, watermark, signature, text, logo, ugly, cartoon, anime, illustration, painting, drawing, oversaturated, underexposed, overexposed, grainy, noisy',
    '韩系画报', '1024x1536', '2:3', '8K',
    1, 1, '平视', 5, 7,
    '柔光滤镜', '自然', 6,
    '冷调白皮', 1, '清透底妆', '精致五官', '短发', '正面', '温柔眼神', 6,
    1, 1, 0,
    0, 0, 1, 0,
    NULL, NULL, '正面半身', '全身', 1, '纯白干净', 0,
    1, 1, 1, 1, 1, 1,
    0, 1, 0, 0, 5,
    1, 80, 1),

-- 5. 纯欲风
(5, '纯欲风', '人像', '纯欲氛围感风格，柔和光影，清透自然，兼具清纯与高级感',
    'masterpiece, best quality, ultra detailed, pure desire aesthetic, soft dreamy lighting, ethereal atmosphere, delicate features, natural beauty, translucent skin, soft focus, romantic mood, warm golden hour light, gentle bokeh, intimate portrait, whisper soft expression, innocent gaze, subtle smile, wind-blown hair, natural flush, dewy glowing skin, minimal makeup, bare face beauty, emotional portrait, cinematic color grading, film photography aesthetic, shallow depth of field',
    'worst quality, low quality, blurry, deformed, bad anatomy, bad hands, extra fingers, missing fingers, extra limbs, watermark, signature, text, logo, ugly, heavy makeup, artificial look, plastic skin, overprocessed, harsh lighting, unflattering angle, cartoon, anime',
    '纯欲风', '1024x1536', '2:3', '超高清',
    1, 1, '特写', 6, 6,
    '治愈光影', '暖调', 5,
    '自然', 1, '自然', '柔和轮廓', '高颅顶长发', '四分之三侧', '温柔眼神', 4,
    1, 1, 0,
    1, 0, 1, 1,
    NULL, NULL, '回眸', '上半身构图', 1, '自然风景', 0,
    1, 1, 1, 1, 1, 1,
    0, 1, 0, 0, 7,
    1, 75, 1),

-- 6. 日系清新风
(6, '日系清新风', '人像', '日系小清新风格，自然光线，透明感，青春治愈系',
    'masterpiece, best quality, Japanese fresh style, natural sunlight, transparent feeling, clean and fresh atmosphere, soft natural light, blue sky, white clouds, green trees, outdoor portrait, youthful energy, innocent expression, natural skin texture, minimal retouching, film camera aesthetic, Fujifilm color science, slightly overexposed, airy feeling, breezy outdoor scene, park background, cherry blossom petals, soft wind, casual clothing, relaxed pose, documentary photography style, nostalgic Japanese film',
    'worst quality, low quality, blurry, deformed, bad anatomy, bad hands, extra fingers, missing fingers, extra limbs, watermark, signature, text, logo, ugly, heavy makeup, studio lighting, dark, moody, horror, fantasy, anime, cartoon, illustration, oversaturated',
    '日系清新', '1024x1024', '1:1', '4K',
    0, 0, '平视', 4, 4,
    '自然光影', '自然', 5,
    '自然', 0, '自然', '柔和轮廓', '卷发', '侧面', '清澈', 3,
    1, 1, 0,
    1, 1, 0, 0,
    '飘逸', '清新草地', '侧面', '上半身构图', 1, '自然风景', 0,
    1, 1, 1, 1, 1, 1,
    0, 1, 0, 0, 3,
    1, 70, 1),

-- 7. 简约高级风
(7, '简约高级风', '极简', '极简高级感风格，纯色背景，突出人物与构图，适合商业与品牌',
    'masterpiece, best quality, ultra detailed, minimalist photography, clean pure white background, studio lighting, high-end commercial photography, product photography style, elegant simplicity, perfect composition, negative space, soft even lighting, no shadows, fashion lookbook, e-commerce photography, professional model, neutral expression, confident pose, high fashion, luxury brand aesthetic, sharp focus, color accurate, clean and modern, editorial quality, premium feel',
    'worst quality, low quality, blurry, deformed, bad anatomy, bad hands, extra fingers, missing fingers, extra limbs, watermark, signature, text, logo, ugly, cluttered background, busy scene, outdoor, nature, messy, noisy, grainy, low resolution, amateur',
    '简约高级', '1024x1024', '1:1', '8K',
    0, 0, '平视', 3, 5,
    '柔光滤镜', '自然', 4,
    '冷调白皮', 0, '精致', '精致五官', '短发', '正面', '锐利', 3,
    1, 1, 0,
    0, 0, 0, 0,
    NULL, NULL, '正面半身', '上半身构图', 1, '纯白干净', 0,
    1, 1, 1, 1, 1, 1,
    0, 1, 0, 0, 2,
    1, 65, 1);

-- ============================================================
-- ai_task 测试数据（3条不同状态）
-- ============================================================
INSERT INTO ai_task (id, user_id, style_id, task_type, custom_prompt, full_prompt, task_status, points_cost, generation_time, result_url, thumbnail_url, fail_log, priority) VALUES
(1, 1, 3, 1, '一个在草地上奔跑的女孩',
    'masterpiece, best quality, Studio Ghibli style, ... a girl running on the grassland, warm soft lighting, peaceful atmosphere',
    2, 10, 12, 'https://oss.example.com/works/task001_result.png', 'https://oss.example.com/works/task001_thumb.png', NULL, 0),
(2, 2, 1, 1, '赛博朋克城市夜景中的女战士',
    'masterpiece, best quality, game CG illustration, ... cyberpunk female warrior in neon city at night, dramatic lighting',
    1, 20, NULL, NULL, NULL, NULL, 5),
(3, 1, 5, 1, '窗边读书的少女',
    'masterpiece, best quality, pure desire aesthetic, ... a girl reading by the window, soft dreamy lighting',
    3, 10, NULL, NULL, NULL, 'API timeout: connection reset by peer after 60s', 0);

-- ============================================================
-- ai_work 测试数据（3条）
-- ============================================================
INSERT INTO ai_work (id, task_id, user_id, style_id, title, description, file_url, thumbnail_url, file_type, duration, file_size, like_count, collect_count, view_count, is_public, is_paid, price) VALUES
(1, 1, 1, 3, '草原上的吉卜力少女', '宫崎骏风格，在草地上奔跑的治愈系少女', 'https://oss.example.com/works/work001.png', 'https://oss.example.com/works/work001_thumb.png', 1, NULL, 2048576, 128, 45, 1024, 1, 0, 0.00),
(2, 2, 2, 1, '赛博女战士', '游戏CG风格，霓虹都市中的未来战士', 'https://oss.example.com/works/work002.png', 'https://oss.example.com/works/work002_thumb.png', 1, NULL, 4096000, 256, 89, 2048, 1, 1, 9.90),
(3, NULL, 2, 4, '极简时尚大片', '韩系画报风格，高级感纯色背景人像', 'https://oss.example.com/works/work003.png', 'https://oss.example.com/works/work003_thumb.png', 1, NULL, 1536000, 64, 20, 512, 0, 0, 0.00);

-- ============================================================
-- pay_order 测试数据（2条）
-- ============================================================
INSERT INTO pay_order (id, order_no, user_id, package_type, amount, pay_channel, pay_status, pay_time, points_granted, bonus_points, expire_time, remark) VALUES
(1, 'PAY202604011000001', 1, 'month_vip',   29.90, 'alipay', 1, '2026-04-01 10:05:00', 0, 0, '2026-05-01 10:05:00', '月度VIP开通'),
(2, 'PAY202604021400002', 2, '500_points',  49.00, 'wechat', 1, '2026-04-02 14:02:00', 500, 50, NULL, '积分充值500，赠送50');

-- ============================================================
-- material 测试数据（5条，含天安门、草地、云层等预设场景）
-- ============================================================
INSERT INTO material (id, material_name, material_type, category, preview_url, file_url, description, prompt_template, sort, is_enabled) VALUES
(1, '天安门广场',     3, '宏伟场景', 'https://oss.example.com/mat/tiananmen_preview.jpg', 'https://oss.example.com/mat/tiananmen.png',     '天安门广场宏伟场景预设，适合宏大背景人像', 'Tiananmen Square, grand ceremonial atmosphere, red walls, golden roof, blue sky, vast square, Chinese architecture, majestic, national landmark, sunrise golden light', 1, 1),
(2, '清新草地',       3, '自然场景', 'https://oss.example.com/mat/grass_preview.jpg',     'https://oss.example.com/mat/grass.png',         '清新绿草地场景，适合日系与宫崎骏风格',     'lush green grassland, rolling hills, wildflowers scattered, soft breeze, sunny day, fresh spring atmosphere, Studio Ghibli landscape, peaceful countryside', 2, 1),
(3, '蓬松云海',       3, '自然场景', 'https://oss.example.com/mat/cloud_preview.jpg',     'https://oss.example.com/mat/cloud.png',         '蓬松白云天空背景，适合治愈系与梦幻风格',   'fluffy white cumulus clouds, vast blue sky, dreamy atmosphere, golden hour sunlight, cloud sea, ethereal, heavenly, soft warm light rays through clouds', 3, 1),
(4, '日系校园提示词', 2, '模板提示词', 'https://oss.example.com/mat/school_preview.jpg',  NULL,                                         '日系校园青春风格提示词模板',               'Japanese high school rooftop, cherry blossom trees, school uniform, blue sky, youthful atmosphere, spring semester, anime style, clean lines, bright colors', 4, 1),
(5, '纯白影棚背景',   1, '室内背景', 'https://oss.example.com/mat/studio_preview.jpg',    'https://oss.example.com/mat/studio_bg.png',     '纯白无缝背景，适合简约高级与商业人像',     NULL, 5, 1);

-- ============================================================
-- system_config 默认配置项（14条）
-- ============================================================
INSERT INTO system_config (config_key, config_value, config_desc) VALUES
('site_name',           'AI图片平台',                    '站点名称'),
('site_domain',         'https://ai-image.example.com',  '站点域名'),
('daily_free_limit',    '5',                             '每日免费生成次数'),
('vip_price_month',     '29.90',                         '月度VIP价格（元）'),
('vip_price_year',      '199.00',                        '年度VIP价格（元）'),
('storage_path',        '/data/uploads/ai-works/',       '本地文件存储路径'),
('oss_endpoint',        'oss-cn-hangzhou.aliyuncs.com',  '阿里云OSS Endpoint'),
('oss_access_key',      '',                              '阿里云OSS AccessKey ID'),
('oss_secret_key',      '',                              '阿里云OSS AccessKey Secret'),
('oss_bucket',          'ai-image-platform',             '阿里云OSS Bucket名称'),
('ai_api_url',          'https://api.openai.com/v1',     'AI生成服务API地址'),
('ai_api_key',          '',                              'AI生成服务API密钥'),
('ai_model_name',       'dall-e-3',                      '默认AI生成模型名称'),
('world_api_key',       '',                              '第三方扩展服务API密钥');

-- ============================================================
-- 完成！数据库 ai_image_platform 已创建，共11张表，全部测试数据已插入。
-- ============================================================

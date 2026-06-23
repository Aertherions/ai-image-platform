-- ============================================================
-- AI图文生成变现平台 - 常用查询SQL模板
-- 数据库：ai_image_platform
-- 适用于日常运维、数据分析、批量操作
-- ============================================================

-- ============================================================
-- 一、多条件筛选查询
-- ============================================================

-- 1.1 用户多条件筛选（用户名/手机/角色/VIP/状态）
SELECT u.id, u.username, u.phone, u.email, u.role,
       u.vip_level, u.points, u.balance, u.status,
       u.create_time AS register_time
FROM user u
WHERE u.is_delete = 0
  AND (u.username LIKE CONCAT('%', #{keyword}, '%')
       OR u.phone LIKE CONCAT('%', #{keyword}, '%'))
  AND u.role = #{role}           -- 0普通/1创作者/2管理员，传NULL查全部
  AND u.vip_level >= #{vipLevel} -- 最低VIP等级
  AND u.status = #{status}       -- 1正常/0禁用
ORDER BY u.create_time DESC
LIMIT #{offset}, #{pageSize};

-- 1.2 作品多条件筛选（联表查风格名+用户名）
SELECT w.id, w.title, w.file_url, w.thumbnail_url, w.file_type,
       w.like_count, w.collect_count, w.view_count,
       w.is_public, w.is_paid, w.price,
       s.style_name, s.scene_type,
       u.username AS author_name,
       w.create_time
FROM ai_work w
LEFT JOIN ai_style s ON w.style_id = s.id
LEFT JOIN user u ON w.user_id = u.id
WHERE w.is_delete = 0
  AND w.is_public = #{isPublic}    -- 0私有/1公开
  AND w.file_type = #{fileType}    -- 1图片/2视频
  AND w.style_id = #{styleId}      -- 指定风格
  AND w.user_id = #{userId}        -- 指定用户
  AND w.title LIKE CONCAT('%', #{keyword}, '%')
  AND w.create_time BETWEEN #{startDate} AND #{endDate}
ORDER BY w.create_time DESC
LIMIT #{offset}, #{pageSize};

-- 1.3 订单多条件筛选（联表用户名）
SELECT o.id, o.order_no, o.package_type, o.amount,
       o.pay_channel, o.pay_status, o.pay_time,
       o.points_granted, o.bonus_points,
       u.username, u.phone
FROM pay_order o
LEFT JOIN user u ON o.user_id = u.id
WHERE o.is_delete = 0
  AND o.pay_status = #{payStatus}       -- 0待支付/1已支付/2已取消/3已退款
  AND o.package_type = #{packageType}   -- monthly/quarterly/yearly/points
  AND (o.order_no LIKE CONCAT('%', #{keyword}, '%')
       OR u.username LIKE CONCAT('%', #{keyword}, '%'))
  AND o.create_time BETWEEN #{startDate} AND #{endDate}
ORDER BY o.create_time DESC
LIMIT #{offset}, #{pageSize};

-- 1.4 任务多条件查询（含风格名+用户名）
SELECT t.id, t.task_type, t.task_status,
       t.points_cost, t.generation_time,
       t.result_url, t.create_time,
       s.style_name,
       u.username
FROM ai_task t
LEFT JOIN ai_style s ON t.style_id = s.id
LEFT JOIN user u ON t.user_id = u.id
WHERE t.is_delete = 0
  AND t.user_id = #{userId}
  AND t.task_status = #{status}
  AND t.style_id = #{styleId}
  AND t.create_time BETWEEN #{startDate} AND #{endDate}
ORDER BY t.create_time DESC
LIMIT #{offset}, #{pageSize};


-- ============================================================
-- 二、分页联表查询
-- ============================================================

-- 2.1 作品审核列表（完整联表）
SELECT w.id, w.title, w.file_url, w.file_type,
       w.is_public, w.is_paid, w.price,
       w.view_count, w.like_count,
       s.style_name AS style_name,
       s.scene_type AS scene_type,
       u.username AS author,
       t.task_status AS gen_status,
       t.generation_time,
       w.create_time
FROM ai_work w
LEFT JOIN ai_task t ON w.task_id = t.id
LEFT JOIN ai_style s ON w.style_id = s.id
LEFT JOIN user u ON w.user_id = u.id
WHERE w.is_delete = 0
ORDER BY w.create_time DESC
LIMIT #{offset}, #{pageSize};

-- 2.2 素材列表（带分类统计）
SELECT m.id, m.material_name, m.material_type, m.category,
       m.preview_url, m.description, m.sort, m.is_enabled,
       m.create_time
FROM material m
WHERE m.is_delete = 0
  AND m.material_type = #{type}
  AND m.category = #{category}
  AND m.is_enabled = 1
ORDER BY m.sort ASC, m.create_time DESC
LIMIT #{offset}, #{pageSize};

-- 2.3 用户任务历史（含风格信息+作品结果）
SELECT t.id, t.task_type, t.task_status, t.custom_prompt,
       t.points_cost, t.generation_time, t.create_time,
       s.style_name, s.scene_type,
       w.id AS work_id, w.file_url, w.thumbnail_url
FROM ai_task t
LEFT JOIN ai_style s ON t.style_id = s.id
LEFT JOIN ai_work w ON w.task_id = t.id AND w.is_delete = 0
WHERE t.is_delete = 0
  AND t.user_id = #{userId}
ORDER BY t.create_time DESC
LIMIT #{offset}, #{pageSize};


-- ============================================================
-- 三、数据统计汇总
-- ============================================================

-- 3.1 平台总览数据
SELECT
  (SELECT COUNT(*) FROM user WHERE is_delete = 0) AS total_users,
  (SELECT COUNT(*) FROM user WHERE is_delete = 0
    AND DATE(create_time) = CURDATE()) AS today_new_users,
  (SELECT COUNT(*) FROM ai_work WHERE is_delete = 0) AS total_works,
  (SELECT COUNT(*) FROM ai_work WHERE is_delete = 0
    AND DATE(create_time) = CURDATE()) AS today_new_works,
  (SELECT COUNT(*) FROM ai_task WHERE is_delete = 0) AS total_tasks,
  (SELECT COUNT(*) FROM ai_task WHERE is_delete = 0
    AND DATE(create_time) = CURDATE()) AS today_tasks,
  (SELECT COALESCE(SUM(amount), 0) FROM pay_order
    WHERE is_delete = 0 AND pay_status = 1) AS total_revenue,
  (SELECT COALESCE(SUM(amount), 0) FROM pay_order
    WHERE is_delete = 0 AND pay_status = 1
    AND DATE(pay_time) = CURDATE()) AS today_revenue;

-- 3.2 近7天每日统计（注册量、生成量、营收）
SELECT
  d.date_str AS stat_date,
  COALESCE(r.register_count, 0) AS new_users,
  COALESCE(g.generate_count, 0) AS new_works,
  COALESCE(o.order_revenue, 0) AS daily_revenue
FROM (
  -- 生成近7天日期序列
  SELECT DATE_SUB(CURDATE(), INTERVAL n DAY) AS date_str
  FROM (SELECT 0 AS n UNION SELECT 1 UNION SELECT 2 UNION SELECT 3
        UNION SELECT 4 UNION SELECT 5 UNION SELECT 6) seq
) d
LEFT JOIN (
  SELECT DATE(create_time) AS stat_date, COUNT(*) AS register_count
  FROM user WHERE is_delete = 0
  GROUP BY DATE(create_time)
) r ON d.date_str = r.stat_date
LEFT JOIN (
  SELECT DATE(create_time) AS stat_date, COUNT(*) AS generate_count
  FROM ai_task WHERE is_delete = 0 AND task_status = 2
  GROUP BY DATE(create_time)
) g ON d.date_str = g.stat_date
LEFT JOIN (
  SELECT DATE(pay_time) AS stat_date, SUM(amount) AS order_revenue
  FROM pay_order WHERE is_delete = 0 AND pay_status = 1
  GROUP BY DATE(pay_time)
) o ON d.date_str = o.stat_date
ORDER BY d.date_str ASC;

-- 3.3 AI风格使用排行 TOP10
SELECT s.id, s.style_name, s.scene_type,
       COUNT(t.id) AS use_count,
       SUM(CASE WHEN t.task_status = 2 THEN 1 ELSE 0 END) AS success_count,
       AVG(t.generation_time) AS avg_time
FROM ai_style s
LEFT JOIN ai_task t ON s.id = t.style_id AND t.is_delete = 0
WHERE s.is_delete = 0
GROUP BY s.id, s.style_name, s.scene_type
ORDER BY use_count DESC
LIMIT 10;

-- 3.4 订单套餐统计
SELECT
  package_type,
  COUNT(*) AS order_count,
  SUM(CASE WHEN pay_status = 1 THEN 1 ELSE 0 END) AS paid_count,
  COALESCE(SUM(CASE WHEN pay_status = 1 THEN amount ELSE 0 END), 0) AS paid_amount,
  SUM(points_granted) AS total_points,
  SUM(bonus_points) AS total_bonus
FROM pay_order
WHERE is_delete = 0
GROUP BY package_type;

-- 3.5 用户作品统计排行
SELECT u.id, u.username,
       COUNT(w.id) AS work_count,
       SUM(w.view_count) AS total_views,
       SUM(w.like_count) AS total_likes,
       SUM(w.collect_count) AS total_collects
FROM user u
LEFT JOIN ai_work w ON u.id = w.user_id AND w.is_delete = 0
WHERE u.is_delete = 0
GROUP BY u.id, u.username
ORDER BY work_count DESC
LIMIT 20;


-- ============================================================
-- 四、批量修改操作
-- ============================================================

-- 4.1 批量启用/禁用AI风格
UPDATE ai_style
SET is_enabled = #{targetStatus},
    update_time = NOW()
WHERE id IN (#{idList})
  AND is_delete = 0;

-- 4.2 批量更新风格排序权重
UPDATE ai_style
SET sort_weight = CASE id
    WHEN #{id1} THEN #{weight1}
    WHEN #{id2} THEN #{weight2}
    WHEN #{id3} THEN #{weight3}
    -- 按需扩展...
  END,
  update_time = NOW()
WHERE id IN (#{id1}, #{id2}, #{id3})
  AND is_delete = 0;

-- 4.3 批量上架/下架作品
UPDATE ai_work
SET is_public = #{targetStatus},
    update_time = NOW()
WHERE id IN (#{idList})
  AND is_delete = 0;

-- 4.4 批量调整用户点数
UPDATE user
SET points = points + #{adjustPoints},
    update_time = NOW()
WHERE id IN (#{idList})
  AND is_delete = 0;

-- 4.5 批量修改风格的光影参数
UPDATE ai_style
SET lighting_style = #{lightingStyle},
    light_intensity = #{intensity},
    color_tone = #{colorTone},
    update_time = NOW()
WHERE scene_type = #{sceneType}
  AND is_delete = 0;


-- ============================================================
-- 五、过期会员清理
-- ============================================================

-- 5.1 查询已过期会员
SELECT id, username, phone, vip_level, vip_expire_time, points
FROM user
WHERE is_delete = 0
  AND vip_level > 0
  AND vip_expire_time < NOW()
ORDER BY vip_expire_time DESC;

-- 5.2 清理过期会员等级（降级为普通用户）
UPDATE user
SET vip_level = 0,
    update_time = NOW()
WHERE is_delete = 0
  AND vip_level > 0
  AND vip_expire_time < NOW();

-- 5.3 清理过期未支付订单（超过30分钟的待支付订单）
UPDATE pay_order
SET pay_status = 2,
    update_time = NOW()
WHERE is_delete = 0
  AND pay_status = 0
  AND create_time < DATE_SUB(NOW(), INTERVAL 30 MINUTE);

-- 5.4 清理失败任务（超过7天的失败任务标记归档）
UPDATE ai_task
SET priority = -1,
    update_time = NOW()
WHERE is_delete = 0
  AND task_status = 3
  AND create_time < DATE_SUB(NOW(), INTERVAL 7 DAY);

-- 5.5 统计本月到期会员数量（提前预警）
SELECT vip_level,
       COUNT(*) AS expire_count,
       MIN(vip_expire_time) AS earliest_expire,
       MAX(vip_expire_time) AS latest_expire
FROM user
WHERE is_delete = 0
  AND vip_level > 0
  AND vip_expire_time BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 30 DAY)
GROUP BY vip_level
ORDER BY vip_level;


-- ============================================================
-- 六、系统维护常用查询
-- ============================================================

-- 6.1 查看各表数据量
SELECT 'user' AS table_name, COUNT(*) AS total FROM user WHERE is_delete = 0
UNION ALL
SELECT 'admin', COUNT(*) FROM admin WHERE is_delete = 0
UNION ALL
SELECT 'ai_style', COUNT(*) FROM ai_style WHERE is_delete = 0
UNION ALL
SELECT 'ai_task', COUNT(*) FROM ai_task WHERE is_delete = 0
UNION ALL
SELECT 'ai_work', COUNT(*) FROM ai_work WHERE is_delete = 0
UNION ALL
SELECT 'pay_order', COUNT(*) FROM pay_order WHERE is_delete = 0
UNION ALL
SELECT 'material', COUNT(*) FROM material WHERE is_delete = 0;

-- 6.2 查看数据库表大小
SELECT
  table_name,
  ROUND((data_length + index_length) / 1024 / 1024, 2) AS size_mb,
  table_rows
FROM information_schema.tables
WHERE table_schema = 'ai_image_platform'
ORDER BY (data_length + index_length) DESC;

-- 6.3 查看今日各状态任务分布
SELECT task_status,
       CASE task_status
         WHEN 0 THEN '待处理'
         WHEN 1 THEN '生成中'
         WHEN 2 THEN '成功'
         WHEN 3 THEN '失败'
       END AS status_name,
       COUNT(*) AS count
FROM ai_task
WHERE is_delete = 0 AND DATE(create_time) = CURDATE()
GROUP BY task_status;

-- 6.4 查看用户每日生成限额使用情况
SELECT u.id, u.username, u.daily_upload_limit,
       COUNT(t.id) AS today_used,
       u.daily_upload_limit - COUNT(t.id) AS remaining
FROM user u
LEFT JOIN ai_task t ON u.id = t.user_id
  AND t.is_delete = 0
  AND DATE(t.create_time) = CURDATE()
WHERE u.is_delete = 0 AND u.status = 1
GROUP BY u.id, u.username, u.daily_upload_limit
HAVING today_used >= u.daily_upload_limit * 0.8
ORDER BY today_used DESC;

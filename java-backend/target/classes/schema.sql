-- ================================================================
-- Portfolio 数据库建表脚本
-- ================================================================
-- 这个文件在 Spring Boot 启动时自动执行（由 spring.sql.init 控制）。
-- 使用了 IF NOT EXISTS，所以重复执行也不会报错。
--
-- 数据库设计原则：
--   1. 每个字段都有 COMMENT 注释（方便别人理解）
--   2. 字符集用 utf8mb4（支持 emoji 和所有特殊字符）
--   3. 排序规则用 utf8mb4_unicode_ci（支持多语言排序）
--   4. 引擎用 InnoDB（支持事务、行级锁，企业标配）
-- ================================================================

-- ─── 留言表（Guestbook） ─────────────────────────────────────────
-- 存储访问者的留言，需要管理员审核后才能公开显示。
CREATE TABLE IF NOT EXISTS guestbook_entry (
    id         VARCHAR(36)  PRIMARY KEY COMMENT '主键，UUID 格式，Java 代码生成',
    name       VARCHAR(100) NOT NULL              COMMENT '留言者名称',
    message    TEXT         NOT NULL              COMMENT '留言内容',
    approved   TINYINT(1)  NOT NULL DEFAULT 0    COMMENT '审核状态：0=待审核，1=已通过',
    created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    -- 索引：加快"查询已审核留言"的速度
    INDEX idx_guestbook_approved (approved),
    -- 索引：加快"按时间排序"的速度
    INDEX idx_guestbook_created (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='留言墙 — 访客留言，审核后展示';


-- ─── 访客计数器表 ───────────────────────────────────────────────
-- 只有 1 行数据（id=1），通过行锁保证并发安全。
-- 每次有人访问网站时 count+1。
CREATE TABLE IF NOT EXISTS visitor_stat (
    id    INT  PRIMARY KEY DEFAULT 1 COMMENT '固定为 1，单行模式',
    count INT  NOT NULL DEFAULT 0    COMMENT '总访问次数',
    -- 约束：强制只能有 1 行（id=1）
    CONSTRAINT chk_singleton CHECK (id = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='访客计数器 — 单行设计，记录网站总访问量';


-- 初始化计数器行（幂等操作：有则跳过，无则插入）
INSERT IGNORE INTO visitor_stat (id, count) VALUES (1, 0);

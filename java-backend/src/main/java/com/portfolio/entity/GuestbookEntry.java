package com.portfolio.entity;

import java.time.LocalDateTime;

/**
 * ================================================================
 * 留言实体类 (Entity)
 * ================================================================
 *
 * 什么是 Entity？
 *   Entity（实体）是数据库表在 Java 中的映射。
 *   一张表对应一个 Entity 类，表的每一行对应一个 Entity 对象。
 *   表的每一列对应 Entity 的一个字段。
 *
 * 数据库表：guestbook_entry
 * ┌──────────────┬──────────────┬──────┐
 * │ 列名         │ 类型         │ 说明 │
 * ├──────────────┼──────────────┼──────┤
 * │ id           │ VARCHAR(36)  │ 主键 │
 * │ name         │ VARCHAR(100) │ 名字 │
 * │ message      │ TEXT         │ 内容 │
 * │ approved     │ TINYINT(1)   │ 审核 │
 * │ created_at   │ DATETIME     │ 时间 │
 * └──────────────┴──────────────┴──────┘
 *
 * 注意：
 *   - 字段名用驼峰命名（Java 规范），数据库用下划线（SQL 规范）
 *   - MyBatis 的 map-underscore-to-camel-case 会自动转换
 *   - 所以 Java 的 createdAt 映射到数据库的 created_at
 * ================================================================
 */

// ─── 为什么不直接用 Lombok 的 @Data？ ──────────────────────────
// 为了让你初学者能清楚看到 getter/setter 的完整写法，
// 这里没有用 Lombok。实际项目中可以用 @Data 简化。
// 但面试时手写代码，还是要知道 getter/setter 怎么写的。

public class GuestbookEntry {

    /**
     * 主键 ID
     * 格式：CUID 风格的 24 位字符串（类似 cuid2，但更简单）
     * 由 Java 的 UUID.randomUUID() 生成，取前 24 位
     * 为什么不用数据库自增？
     *   - 自增 ID 会暴露数据量（别人知道你是第 100 条留言）
     *   - 分布式环境下自增 ID 会冲突
     *   - 所以很多互联网公司用 UUID 或雪花算法
     */
    private String id;

    /**
     * 留言者名称
     * 对应数据库的 name VARCHAR(100) NOT NULL
     * 前端会校验不能为空，后端用 @NotBlank 再次校验
     */
    private String name;

    /**
     * 留言内容
     * 对应数据库的 message TEXT NOT NULL
     * TEXT 类型最大可以存 65535 个字符
     */
    private String message;

    /**
     * 审核状态
     * 对应数据库的 approved TINYINT(1) NOT NULL DEFAULT 0
     * false(0) = 待审核，true(1) = 已通过
     * 新留言默认 false，需要管理员审核后才展示
     */
    private Boolean approved;

    /**
     * 创建时间
     * 对应数据库的 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
     * LocalDateTime = Java 8+ 的日期时间类型（不含时区）
     * MySQL 的 DATETIME 类型完美匹配
     */
    private LocalDateTime createdAt;

    // ── 无参构造方法 ──────────────────────────────────────────
    // MyBatis 和 Jackson 反序列化时都需要无参构造方法。
    // 如果写了有参构造，一定要把无参构造也写上！
    public GuestbookEntry() {}

    // ── 全参构造方法 ──────────────────────────────────────────
    // 方便一次性创建完整对象。
    public GuestbookEntry(String id, String name, String message, Boolean approved, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.message = message;
        this.approved = approved;
        this.createdAt = createdAt;
    }

    // ═══════════════════════════════════════════════════════════
    // Getter / Setter 方法
    // ═══════════════════════════════════════════════════════════
    //
    // Getter：获取字段值（读）
    // Setter：设置字段值（写）
    //
    // 规范：
    //   - boolean 类型的 getter 叫 isXxx() 或 getXxx()
    //   - 其他类型的 getter 叫 getXxx()
    //   - setter 统一叫 setXxx()
    //   - Boolean（包装类）用 getXxx()，boolean（基本类型）用 isXxx()
    //
    // 为什么必须写？
    //   1. MyBatis 通过 setter 把查询结果填进对象
    //   2. Jackson 通过 getter 把对象转成 JSON
    //   3. 如果用了 Lombok @Data，它会自动生成

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    /**
     * 注意这里是 getApproved() 而不是 isApproved()
     * 因为 approved 是 Boolean（包装类）而不是 boolean（基本类型）
     * 包装类允许 null 值（数据库可能是 NULL）
     */
    public Boolean getApproved() { return approved; }
    public void setApproved(Boolean approved) { this.approved = approved; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    /**
     * toString() 方法
     * 打印对象时能看到具体内容，而不是内存地址。
     * 调试时非常有用！比如：System.out.println(entry);
     */
    @Override
    public String toString() {
        return "GuestbookEntry{" +
                "id='" + id + '\'' +
                ", name='" + name + '\'' +
                ", message='" + message + '\'' +
                ", approved=" + approved +
                ", createdAt=" + createdAt +
                '}';
    }
}

package com.portfolio.entity;

/**
 * ================================================================
 * 访客统计实体类 (Entity)
 * ================================================================
 *
 * 数据库表：visitor_stat（只有 1 行数据）
 *
 * 设计模式：单行计数器（Singleton Row）
 *   这是一种非常经典的设计模式：
 *   - 表里永远只有 1 行数据（id=1）
 *   - 每次访问时，用 UPDATE count = count + 1 来加一
 *   - InnoDB 的行锁保证并发安全
 *   - 比读出来 +1 再写回去更高效
 *
 * 为什么不用 Redis？
 *   - 这个项目数据量很小（不需要 Redis）
 *   - 而且我们不想引入额外的中间件
 *   - 面试时如果被问到，可以说"对于单机应用，MySQL 行锁就够了"
 * ================================================================
 */
public class VisitorStat {

    /**
     * 主键，固定为 1
     * Integer 而不是 int，因为查询可能返回 null
     * 数据库层有 CHECK (id = 1) 约束
     */
    private Integer id;

    /**
     * 访客总数
     * 每次调用 incrementCount() 时 +1
     * 初始值为 0（在 schema.sql 中设置）
     */
    private Integer count;

    // ── 无参构造（MyBatis 必备） ──────────────────────────────
    public VisitorStat() {}

    // ── 全参构造 ─────────────────────────────────────────────
    public VisitorStat(Integer id, Integer count) {
        this.id = id;
        this.count = count;
    }

    // ── Getter / Setter ──────────────────────────────────────
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Integer getCount() { return count; }
    public void setCount(Integer count) { this.count = count; }

    @Override
    public String toString() {
        return "VisitorStat{id=" + id + ", count=" + count + '}';
    }
}

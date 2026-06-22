package com.portfolio.mapper;

import com.portfolio.entity.VisitorStat;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * ================================================================
 * 访客计数器 Mapper 接口
 * ================================================================
 *
 * 管理 visitor_stat 表（单行计数器）的读写操作。
 *
 * 关键设计：
 *   计数器只有 1 行数据（id=1）。
 *   用 UPDATE count = count + 1 来实现原子加一，
 *   避免了"读-改-写"的并发问题。
 *
 *   对比两种方案：
 *   方案 A（不推荐）：先 SELECT 读 count，加 1，再 UPDATE 写回去
 *     问题：两个并发请求可能读到同一个 count，导致计数不准
 *   方案 B（推荐）：直接 UPDATE count = count + 1
 *     优点：数据库的行锁保证不会重复
 * ================================================================
 */
@Mapper
public interface VisitorStatMapper {

    /**
     * 根据 ID 查询统计行
     * 通常只有 id=1 这一行
     *
     * @param id 主键（固定为 1）
     * @return 统计对象，不存在则返回 null
     */
    VisitorStat findById(@Param("id") Integer id);

    /**
     * 计数器加一（原子操作）
     *
     * SQL: UPDATE visitor_stat SET count = count + 1 WHERE id = #{id}
     * 这是数据库层面的原子操作，并发安全！
     *
     * @param id 主键（固定为 1）
     * @return 影响行数（1=成功，0=行不存在）
     */
    int incrementCount(@Param("id") Integer id);

    /**
     * 插入初始行（id=1, count=0）
     * 使用 INSERT OR IGNORE，如果行已存在则跳过
     *
     * @param stat 统计对象
     * @return 影响行数
     */
    int initRow(VisitorStat stat);
}

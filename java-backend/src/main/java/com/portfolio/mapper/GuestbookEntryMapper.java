package com.portfolio.mapper;

import com.portfolio.entity.GuestbookEntry;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * ================================================================
 * 留言表 Mapper 接口
 * ================================================================
 *
 * 这是 MyBatis 的核心概念之一。
 * Mapper = 映射器，负责把 Java 方法调用翻译成 SQL 语句。
 *
 * 工作方式：
 *   1. 定义接口方法（比如 findApproved）
 *   2. 在 XML 文件中写对应的 SQL
 *   3. MyBatis 在启动时自动把接口和 XML 关联起来
 *   4. 调用接口方法 = 执行对应的 SQL
 *
 * @Mapper 注解告诉 Spring 这个接口是 MyBatis 的 Mapper。
 * Spring 会自动为它创建实现类（不需要自己写实现！）。
 * ================================================================
 */
@Mapper  // 标记为 MyBatis 映射器（Spring 会动态生成实现类）
public interface GuestbookEntryMapper {

    /**
     * 查询所有已审核的留言（公开展示用）
     * 按创建时间倒序排列（最新的在最前面）
     *
     * SQL: SELECT ... FROM guestbook_entry WHERE approved = 1 ORDER BY created_at DESC
     * 具体 SQL 在 GuestbookEntryMapper.xml 中
     *
     * @return 已审核的留言列表
     */
    List<GuestbookEntry> findApproved(@Param("orderBy") String orderBy);

    /**
     * 查询所有留言（包括未审核的，管理员用）
     *
     * @return 所有留言列表
     */
    List<GuestbookEntry> findAll();

    /**
     * 根据主键查询单个留言
     *
     * @param id 留言 ID
     * @return 留言对象，不存在则返回 null
     */
    GuestbookEntry findById(@Param("id") String id);

    /**
     * 插入新留言
     *
     * @param entry 留言对象（id 和 createdAt 需要在 Java 代码中生成）
     * @return 影响行数（1=成功，0=失败）
     */
    int insert(GuestbookEntry entry);

    /**
     * 更新留言的审核状态
     *
     * @param id       留言 ID
     * @param approved 新的审核状态（true=通过）
     * @return 影响行数
     */
    int updateApproved(@Param("id") String id, @Param("approved") Boolean approved);
}

package com.portfolio.service;

import com.portfolio.entity.VisitorStat;
import com.portfolio.mapper.VisitorStatMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * ================================================================
 * 访客统计服务 — 管理网站的访问计数
 * ================================================================
 *
 * 什么是 Service？
 *   Service（服务层）是业务逻辑的所在地。
 *   在分层架构中，它是"中间人"：
 *     Controller（接收请求） → Service（处理业务） → Mapper（操作数据库）
 *
 * @Service 注解标记这是一个 Service 组件。
 * Spring 会自动扫描并管理它。
 *
 * @Transactional 注解 = 事务管理。
 *   事务（Transaction）是一组操作，要么全部成功，要么全部失败。
 *   比如：银行转账 = 扣钱 + 加钱，必须一起成功或一起回滚。
 *   这里 incrementAndGet() 里的两个 SQL 操作就在一个事务里。
 * ================================================================
 */
@Service  // 标记为 Service 组件，Spring 会自动创建实例
public class VisitorService {

    /**
     * 统计行的固定 ID（单行模式）
     * 数据库中只有 id=1 的这一行数据
     */
    private static final int STAT_ID = 1;

    /**
     * MyBatis Mapper 接口
     * 通过构造方法注入（Spring 推荐的依赖注入方式）
     */
    private final VisitorStatMapper visitorStatMapper;

    /**
     * 构造方法注入
     * Spring 自动把 VisitorStatMapper 的实现类传进来
     * （不用自己 new，Spring 自动管理）
     */
    public VisitorService(VisitorStatMapper visitorStatMapper) {
        this.visitorStatMapper = visitorStatMapper;
    }

    /**
     * 访客计数 +1，返回最新总数
     *
     * 业务流程：
     *   1. 检查统计行是否存在（第一次访问时可能不存在）
     *   2. 如果不存在，创建初始行（id=1, count=0）
     *   3. 计数器 +1（原子操作）
     *   4. 查询最新值并返回
     *
     * @Transactional 保证三个步骤在同一个事务中,
     * 中间不会插入其他数据库操作。
     *
     * @return 最新的访客总数
     */
    @Transactional  // 开启事务（异常时自动回滚）
    public int incrementAndGet() {
        // 1. 确保统计行存在
        VisitorStat existing = visitorStatMapper.findById(STAT_ID);
        if (existing == null) {
            // 第一次访问，创建初始行
            visitorStatMapper.initRow(new VisitorStat(STAT_ID, 0));
        }

        // 2. 计数器 +1（原子操作，无需担心并发）
        visitorStatMapper.incrementCount(STAT_ID);

        // 3. 查询最新总数
        VisitorStat updated = visitorStatMapper.findById(STAT_ID);

        // 如果查询失败，返回 1（最少也算访问了一次）
        return (updated != null) ? updated.getCount() : 1;
    }

    /**
     * 获取当前访客总数（不加一，只查询）
     *
     * 前端首页加载时调用 GET /api/visitors 展示计数器。
     *
     * @return 当前访客总数
     */
    public int getCount() {
        VisitorStat stat = visitorStatMapper.findById(STAT_ID);
        return (stat != null) ? stat.getCount() : 0;
    }
}

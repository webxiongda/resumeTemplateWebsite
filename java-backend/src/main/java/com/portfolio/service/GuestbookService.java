package com.portfolio.service;

import com.portfolio.dto.GuestbookEntryDTO;
import com.portfolio.dto.GuestbookRequest;
import com.portfolio.entity.GuestbookEntry;
import com.portfolio.mapper.GuestbookEntryMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * ================================================================
 * 留言墙服务 — 管理留言的增删改查
 * ================================================================
 *
 * 这个 Service 封装了所有关于留言的业务逻辑：
 *   1. 查询已审核的留言（对外展示）
 *   2. 提交新留言（默认待审核）
 *   3. 审核留言（管理员操作）
 *
 * 数据流：
 *   用户提交留言 → 存入数据库（approved=false）
 *   管理员审核 → 改为 approved=true
 *   首页展示 → 只查 approved=true 的
 * ================================================================
 */
@Service
public class GuestbookService {

    private final GuestbookEntryMapper guestbookEntryMapper;

    public GuestbookService(GuestbookEntryMapper guestbookEntryMapper) {
        this.guestbookEntryMapper = guestbookEntryMapper;
    }

    /**
     * 获取所有已审核的留言（公开接口）
     *
     * 前端调用 GET /api/guestbook 时触发。
     * 只返回审核通过的留言，未审核的不会展示。
     *
     * 这里把 Entity 转换成 DTO 再返回。
     * 为什么要转？
     *   1. Entity 有 approved 字段（敏感信息），不该暴露给前端
     *   2. DTO 可以控制接口的返回格式
     *   3. 如果以后数据库字段变了，不影响 API 接口
     *
     * @return 已审核留言列表（按时间倒序）
     */
    public List<GuestbookEntryDTO> getApprovedEntries() {
        return guestbookEntryMapper.findApproved("created_at DESC")
                .stream()                          // 把 List 转成 Stream（Java 8 特性）
                .map(this::toDTO)                  // 每个 Entity 转成 DTO
                .toList();                         // 转回 List
    }

    /**
     * 提交新留言
     *
     * 前端调用 POST /api/guestbook 时触发。
     *
     * 业务流程：
     *   1. 生成唯一的 ID（UUID 前 24 位）
     *   2. 填充留言内容（name, message 来自前端）
     *   3. 设置默认值（approved=false, createdAt=现在）
     *   4. 存入数据库
     *   5. 返回给前端（只有基本信息，不暴露 approved）
     *
     * @Transactional 保证写入的原子性
     *
     * @param request 前端传来的留言请求（已通过 @Valid 校验）
     * @return 新创建的留言（DTO 格式，不含审核信息）
     */
    @Transactional
    public GuestbookEntryDTO createEntry(GuestbookRequest request) {
        // 1. 创建 Entity 对象
        GuestbookEntry entry = new GuestbookEntry();

        // 2. 生成 ID：取 UUID 的前 24 位作为类似 CUID 格式的 ID
        //    UUID.randomUUID() 生成 32 位十六进制字符串
        //    比如：10d265ac-1b28-449c-b447-52c8e7a3f1b2
        //    去掉横线取前 24 位：10d265ac1b28449cb44752c8
        entry.setId(generateCuidLikeId());

        // 3. 从请求中取值
        entry.setName(request.getName());
        entry.setMessage(request.getMessage());

        // 4. 新留言默认待审核
        entry.setApproved(false);

        // 5. 设置当前时间作为创建时间
        //    LocalDateTime.now() = 当前系统时间
        entry.setCreatedAt(LocalDateTime.now());

        // 6. 保存到数据库
        guestbookEntryMapper.insert(entry);

        // 7. 返回 DTO（隐藏 approved 字段）
        return toDTO(entry);
    }

    /**
     * 审核留言（管理员操作）
     *
     * 管理员调用 PATCH /api/guestbook 时触发。
     *
     * 安全措施：
     *   1. 需要 x-admin-key 请求头（在 Controller 层校验）
     *   2. 先查一下留言是否存在，不存在就报错
     *   3. 存在则把 approved 改为 true
     *
     * @Transactional 保证操作的原子性
     *
     * @param id 要审核的留言 ID
     * @return 审核通过的留言（DTO 格式）
     * @throws IllegalArgumentException 如果留言不存在
     */
    @Transactional
    public GuestbookEntryDTO approveEntry(String id) {
        // 1. 先查一下留言是否存在
        GuestbookEntry entry = guestbookEntryMapper.findById(id);
        if (entry == null) {
            // 不存在就抛出异常，由全局异常处理器处理
            throw new IllegalArgumentException("留言不存在: " + id);
        }

        // 2. 修改审核状态为通过
        guestbookEntryMapper.updateApproved(id, true);

        // 3. 更新当前对象的审核状态（用于返回）
        entry.setApproved(true);

        // 4. 返回 DTO
        return toDTO(entry);
    }

    /**
     * ── 辅助方法：Entity 转 DTO ────────────────────────────
     *
     * 把数据库实体（含 approved 字段）转换为对外展示的 DTO。
     * 这样前端就看不到 approved 字段了。
     *
     * 这种转换通常放在哪里？
     *   - 小项目：写在 Service 层（本项目）
     *   - 大项目：用 MapStruct 库自动生成转换代码
     *
     * @param entry 数据库实体
     * @return 对外展示的 DTO
     */
    private GuestbookEntryDTO toDTO(GuestbookEntry entry) {
        return new GuestbookEntryDTO(
                entry.getId(),
                entry.getName(),
                entry.getMessage(),
                entry.getCreatedAt()
        );
    }

    /**
     * ── 辅助方法：生成 ID ──────────────────────────────────
     *
     * 生成类似 CUID 格式的 24 位字符串。
     * CUID（Collision-resistant Unique IDentifier）是一种比 UUID
     * 更友好的唯一 ID 方案。
     *
     * 这里简单地从 UUID 截取前 24 位（去掉了横线）。
     * 对于留言墙这种低频写入的场景，冲突概率极低。
     *
     * @return 24 位唯一字符串
     */
    private String generateCuidLikeId() {
        // UUID.randomUUID() → "10d265ac-1b28-449c-b447-52c8e7a3f1b2"
        // replace("-", "")  → "10d265ac1b28449cb44752c8e7a3f1b2"
        // substring(0, 24)  → "10d265ac1b28449cb44752c8"
        return UUID.randomUUID()
                .toString()
                .replace("-", "")
                .substring(0, 24);
    }
}

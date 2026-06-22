package com.portfolio.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;

/**
 * ================================================================
 * 留言展示 DTO（对外接口）
 * ================================================================
 *
 * 这个 DTO 是"给前端看的"留言数据结构。
 * 和 Entity 的区别：
 *   - Entity 有 approved（审核状态）字段，这个没有
 *   - 因为前端用户不需要知道审核状态
 *   - 这就是"数据脱敏"的简单例子
 *
 * 对应前端期望的 JSON 格式：
 *   {
 *     "id": "xxx",
 *     "name": "张三",
 *     "message": "好棒！",
 *     "createdAt": "2026-06-22T14:30:47"
 *   }
 * ================================================================
 */
public class GuestbookEntryDTO {

    /**
     * 留言 ID
     * 注意：这里没有 approved 字段！
     * 安全性考虑：DTO 只暴露需要展示的字段
     */
    private String id;

    /** 留言者名称 */
    private String name;

    /** 留言内容 */
    private String message;

    /**
     * 创建时间
     * @JsonProperty("createdAt") 确保 JSON 字段名是 createdAt
     * 如果不加这个注解，Jackson 会序列化成 "createdAt"（默认就是驼峰）
     * 所以这里其实可以省略，但写出来更明确
     */
    @JsonProperty("createdAt")
    private LocalDateTime createdAt;

    // ── 无参构造 ──────────────────────────────────────────────
    public GuestbookEntryDTO() {}

    // ── 全参构造 ──────────────────────────────────────────────
    public GuestbookEntryDTO(String id, String name, String message, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.message = message;
        this.createdAt = createdAt;
    }

    // ── Getter / Setter ──────────────────────────────────────
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

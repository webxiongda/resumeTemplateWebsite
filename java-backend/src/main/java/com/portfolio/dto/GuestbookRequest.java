package com.portfolio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * ================================================================
 * 留言请求 DTO（Data Transfer Object）
 * ================================================================
 *
 * 什么是 DTO？
 *   DTO 是"数据传输对象"，专门用于 API 的请求和响应。
 *   它和 Entity 的区别：
 *   - Entity 对应数据库表（可能有敏感字段）
 *   - DTO 只包含需要传输的字段（可以控制哪些字段暴露给前端）
 *
 * 为什么不用 Entity 直接接收请求？
 *   1. 安全性：Entity 可能包含 password 等敏感字段
 *   2. 解耦：数据库结构变化不影响 API 接口
 *   3. 校验：DTO 上可以加 @NotBlank 等校验注解
 *
 * 这个 DTO 是前端 POST 留言时发送的数据格式。
 * 前端发送 JSON：
 *   {
 *     "name": "张三",
 *     "message": "好棒的网站！"
 *   }
 * ================================================================
 */
public class GuestbookRequest {

    /**
     * 留言者名称
     * @NotBlank = 不能为 null 且不能全是空格
     * @Size(max=100) = 最长 100 个字符（跟数据库 VARCHAR(100) 一致）
     * message = "..." 是校验失败时的提示信息
     */
    @NotBlank(message = "名称不能为空")
    @Size(max = 100, message = "名称最多 100 个字符")
    private String name;

    /**
     * 留言内容
     * @NotBlank = 不能为空
     * @Size(max=2000) = 最长 2000 个字符（防止恶意大文本攻击）
     */
    @NotBlank(message = "留言内容不能为空")
    @Size(max = 2000, message = "留言最多 2000 个字符")
    private String message;

    // ── Getter / Setter ──────────────────────────────────────
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}

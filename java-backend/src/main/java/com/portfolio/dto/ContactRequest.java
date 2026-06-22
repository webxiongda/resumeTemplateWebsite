package com.portfolio.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * ================================================================
 * 联系表单请求 DTO
 * ================================================================
 *
 * 前端发送联系表单时的数据结构。
 * 包含姓名、邮箱、留言三个字段，
 * 每个字段都有严格的校验规则。
 *
 * 校验注解说明：
 *   @NotBlank — 不能为空（会在全局异常处理器中统一处理）
 *   @Email    — 自动校验邮箱格式，比如 "abc" 就不通过
 *   @Size     — 限制字符串长度，防止 SQL 注入或恶意攻击
 * ================================================================
 */
public class ContactRequest {

    @NotBlank(message = "姓名不能为空")
    @Size(max = 100, message = "姓名最多 100 个字符")
    private String name;

    /**
     * @Email 注解会自动检查邮箱格式
     * 比如 "test@abc.com" ✅，而 "test" ❌
     * 不需要自己写正则表达式
     */
    @NotBlank(message = "邮箱不能为空")
    @Email(message = "邮箱格式不正确")
    @Size(max = 200, message = "邮箱最多 200 个字符")
    private String email;

    @NotBlank(message = "留言内容不能为空")
    @Size(max = 5000, message = "留言最多 5000 个字符")
    private String message;

    // ── Getter / Setter ──────────────────────────────────────
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}

package com.portfolio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * ================================================================
 * AI 对话请求 DTO
 * ================================================================
 *
 * 前端发送给 AI 助手的消息。
 * 就是用户在聊天框里输入的那句话。
 *
 * 这个 DTO 只有 1 个字段：message。
 * 后续可以扩展字段，比如：
 *   - temperature: 控制 AI 的随机性
 *   - model: 选择模型版本
 * ================================================================
 */
public class ChatRequest {

    /**
     * 用户输入的消息
     * @NotBlank — 不能发空消息
     * @Size(max=2000) — 限制长度，防止 token 耗尽
     */
    @NotBlank(message = "消息不能为空")
    @Size(max = 2000, message = "消息最多 2000 个字符")
    private String message;

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}

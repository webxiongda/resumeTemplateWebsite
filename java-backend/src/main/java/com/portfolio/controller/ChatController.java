package com.portfolio.controller;

import com.portfolio.dto.ChatRequest;
import com.portfolio.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;

/**
 * ================================================================
 * AI 对话控制器 — 和 AI 助手对话
 * ================================================================
 *
 * 这是整个项目最"高级"的接口。
 * 它使用了 SSE（Server-Sent Events）技术实现流式响应。
 *
 * 普通接口 vs SSE 接口：
 *   普通接口（如留言）：一次性返回所有数据
 *   SSE 接口（如 AI 对话）：分多次推送数据
 *
 * 用户体验：
 *   普通接口：用户等待 → 看到完整回答
 *   SSE 接口：用户看到 AI"一句一句地打字" → 体验更自然
 *
 * 实现原理：
 *   1. ChatController 接收请求，创建一个 SseEmitter
 *   2. 另开一个新线程调用 AI 服务
 *   3. AI 每生成一个词，就通过 SseEmitter 推给前端
 *   4. AI 生成完了，关闭 SseEmitter
 * ================================================================
 */
@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    /**
     * POST /api/chat — 发送消息给 AI 助手
     *
     * 这是一个流式接口：响应分多次返回纯文本增量（text/plain），
     * 与 Next.js 版 /api/chat 的契约一致，前端用 reader.read() 逐块拼接即可。
     *
     * 前端接收方式（JavaScript）：
     *   const response = await fetch("/api/chat", { method: "POST", body: JSON.stringify({message: "你好"}) });
     *   const reader = response.body.getReader();
     *   // 逐块读取 response.body 的内容
     *
     * 用 StreamingResponseBody 而不是 SseEmitter：后者会强制给每段内容加
     * "data: " 前缀与空行，前端按纯文本拼接就会多出噪声字符。
     *
     * @param request 用户消息（已校验）
     * @return 纯文本流
     */
    @PostMapping(produces = MediaType.TEXT_PLAIN_VALUE)
    public StreamingResponseBody chat(@Valid @RequestBody ChatRequest request) {
        return chatService.streamResponse(request);
    }
}

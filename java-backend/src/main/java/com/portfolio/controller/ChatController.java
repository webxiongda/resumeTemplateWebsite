package com.portfolio.controller;

import com.portfolio.dto.ChatRequest;
import com.portfolio.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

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
     * 这是一个流式接口（SSE），
     * 响应会分多次返回，Content-Type 是 text/event-stream。
     *
     * 前端接收方式（JavaScript）：
     *   const response = await fetch("/api/chat", { method: "POST", body: JSON.stringify({message: "你好"}) });
     *   const reader = response.body.getReader();
     *   // 逐块读取 response.body 的内容
     *
     * produces = MediaType.TEXT_EVENT_STREAM_VALUE
     *   告诉 Spring 这个接口返回的是 SSE 流，
     *   不是普通的 JSON。
     *
     * @param request 用户消息（已校验）
     * @return SseEmitter — SSE 发射器，用于流式推送数据
     */
    @PostMapping(produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter chat(@Valid @RequestBody ChatRequest request) {
        // 创建 SSE 发射器，超时时间 5 分钟（300 秒）
        // AI 生成回答可能需要一些时间
        SseEmitter emitter = new SseEmitter(300_000L);

        // 在独立线程中执行 AI 调用，避免阻塞 Tomcat 线程
        // 如果不另开线程，Tomcat 的线程会被占用，无法处理其他请求
        new Thread(() -> chatService.streamResponse(request, emitter)).start();

        return emitter;
    }
}

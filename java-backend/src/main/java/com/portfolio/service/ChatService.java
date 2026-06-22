package com.portfolio.service;

import com.portfolio.dto.ChatRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;

/**
 * ================================================================
 * AI 对话服务 — 与 DeepSeek 大模型对话
 * ================================================================
 *
 * 功能：
 *   1. 有 DEEPSEEK_API_KEY：调用 DeepSeek API，流式返回 AI 回答
 *   2. 无 DEEPSEEK_API_KEY：进入演示模式，返回预设的固定回答
 *
 * SSE（Server-Sent Events）：
 *   - 服务器主动向客户端推送数据的技术
 *   - 相比 WebSocket，SSE 更简单（只支持服务端→客户端）
 *   - AI 对话场景非常适合：AI 一句一句地生成，我们一句一句地推
 *
 * SSE 数据格式（一行一个事件）：
 *   event: message
 *   data: {...JSON...}
 *
 *   event: done
 *   data: [DONE]
 * ================================================================
 */
@Service
public class ChatService {

    private static final Logger log = LoggerFactory.getLogger(ChatService.class);

    /** DeepSeek API 地址 */
    private static final String DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";

    /**
     * API 密钥，从环境变量读取
     * 没有配置时进入演示模式
     */
    @Value("${deepseek.api-key}")
    private String deepseekApiKey;

    /**
     * 流式返回 AI 回答
     *
     * 这个方法在独立的线程中执行（见 ChatController），
     * 所以不会阻塞 Tomcat 的工作线程。
     *
     * 工作流程：
     *   1. 有 API Key → 调用 DeepSeek API，流式转发响应
     *   2. 无 API Key → 发送预设的演示回答
     *
     * @param request 用户发送的消息
     * @param emitter SSE 发射器（用于向客户端推送数据）
     */
    public void streamResponse(ChatRequest request, SseEmitter emitter) {
        String apiKey = deepseekApiKey;

        if (apiKey == null || apiKey.isBlank()) {
            // ── 演示模式 ────────────────────────────────────
            sendDemoResponse(request, emitter);
            return;
        }

        // ── 真实模式：调用 DeepSeek API ────────────────────
        try {
            callDeepSeekApi(request.getMessage(), apiKey, emitter);
        } catch (Exception e) {
            log.error("DeepSeek API 调用失败", e);
            try {
                emitter.send(SseEmitter.event()
                        .name("error")
                        .data("{\"error\":\"AI 服务暂时不可用，请稍后重试。\"}"));
            } catch (Exception ex) {
                // 如果发送错误消息也失败了，就算了
            }
            emitter.complete();
        }
    }

    /**
     * ── 调用 DeepSeek API ─────────────────────────────────
     *
     * 使用流式（stream=true）方式调用 DeepSeek 的聊天接口，
     * 然后将 API 返回的 SSE 事件逐条转发给前端。
     *
     * 为什么不用 RestTemplate 或 WebClient？
     *   因为 DeepSeek 返回的是 SSE 流，需要逐行读取。
     *   HttpURLConnection 是最底层的方式，控制力最强。
     *
     * @param message  用户消息
     * @param apiKey   API 密钥
     * @param emitter  SSE 发射器
     */
    private void callDeepSeekApi(String message, String apiKey, SseEmitter emitter) throws Exception {
        // 1. 构建系统提示词
        String systemPrompt = buildSystemPrompt();

        // 2. 构建请求体（JSON 格式）
        String requestBody = String.format("""
                {
                    "model": "deepseek-chat",
                    "messages": [
                        {"role": "system", "content": "%s"},
                        {"role": "user", "content": "%s"}
                    ],
                    "stream": true,
                    "temperature": 0.7,
                    "max_tokens": 2048
                }
                """, escapeJson(systemPrompt), escapeJson(message));

        // 3. 建立 HTTP 连接
        URI uri = URI.create(DEEPSEEK_API_URL);
        HttpURLConnection connection = (HttpURLConnection) uri.toURL().openConnection();
        connection.setRequestMethod("POST");
        connection.setRequestProperty("Authorization", "Bearer " + apiKey);
        connection.setRequestProperty("Content-Type", "application/json");
        connection.setRequestProperty("Accept", "text/event-stream");
        connection.setDoOutput(true);
        connection.setConnectTimeout(30000);   // 30 秒连接超时
        connection.setReadTimeout(60000);      // 60 秒读取超时

        // 4. 发送请求体
        connection.getOutputStream().write(requestBody.getBytes(StandardCharsets.UTF_8));

        // 5. 检查响应状态
        int responseCode = connection.getResponseCode();
        if (responseCode != 200) {
            String errorBody = new String(
                    connection.getErrorStream() != null
                            ? connection.getErrorStream().readAllBytes()
                            : "".getBytes(),
                    StandardCharsets.UTF_8);
            log.error("DeepSeek API 错误 {}: {}", responseCode, errorBody);
            emitter.send(SseEmitter.event()
                    .name("error")
                    .data("{\"error\":\"AI 服务错误 (" + responseCode + ")\"}"));
            emitter.complete();
            return;
        }

        // 6. 逐行读取 SSE 流并转发
        // DeepSeek 返回的 SSE 格式：
        //   data: {"choices":[{"delta":{"content":"你好"},"index":0}]}
        //   data: {"choices":[{"delta":{"content":"！"},"index":0}]}
        //   data: [DONE]  ← 结束标志
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(connection.getInputStream(), StandardCharsets.UTF_8))) {

            String line;
            while ((line = reader.readLine()) != null) {
                if (line.startsWith("data: ")) {
                    String data = line.substring(6).trim();  // 去掉 "data: " 前缀
                    if ("[DONE]".equals(data)) {
                        emitter.send(SseEmitter.event().name("done").data("[DONE]"));
                        break;  // 结束标志，退出循环
                    }
                    // 转发数据块到前端
                    emitter.send(SseEmitter.event().name("message").data(data));
                }
            }
        }

        // 7. 告诉前端传输完成
        emitter.complete();
    }

    /**
     * ── 演示模式 ─────────────────────────────────────────────
     *
     * 没配置 API Key 时，根据用户消息返回预设回答。
     * 这样即使没有 AI 的 API Key，网站功能也是完整的。
     *
     * 演示回答是写死在代码里的中文字符串。
     *
     * @param request  用户消息
     * @param emitter  SSE 发射器
     */
    private void sendDemoResponse(ChatRequest request, SseEmitter emitter) {
        try {
            // 获取预设回答
            String answer = demoAnswerFor(request.getMessage());

            // 模拟 AI 的响应格式，拼成一个完整的 SSE 消息
            String fakeChunk = "{\"choices\":[{\"delta\":{\"content\":\""
                    + escapeJson(answer) + "\"},\"index\":0}]}";

            emitter.send(SseEmitter.event().name("message").data(fakeChunk));
            emitter.send(SseEmitter.event().name("done").data("[DONE]"));
            emitter.complete();
        } catch (Exception e) {
            log.error("演示模式回答失败", e);
            emitter.completeWithError(e);
        }
    }

    /**
     * ── 构建系统提示词 ─────────────────────────────────────
     *
     * 系统提示词（System Prompt）告诉 AI 它是什么身份、
     * 应该怎么回答问题。
     *
     * 这是 AI 对话中最关键的设置。
     * 好的系统提示词 = 好的 AI 回答质量。
     *
     * @return 系统提示词字符串
     */
    private String buildSystemPrompt() {
        return """
                You are a helpful AI assistant embedded in Xiong Kuobiao's personal portfolio website.

                About Xiong Kuobiao (熊阔彪):
                - Role: Full-stack Developer with 5+ years of experience
                - Location: China
                - Tech Stack: React, Next.js, TypeScript, Node.js, Java Spring Boot, Python, Go
                - Cloud: AWS (EC2, S3, Lambda), Alibaba Cloud (ECS, OSS), Docker, Nginx
                - Interests: Web development, system design, open source, AI/LLM applications
                - Languages: Chinese (native), English (professional working proficiency)

                Rules:
                1. Answer questions about Xiong professionally and concisely.
                2. For technical questions, provide practical, modern solutions.
                3. Be helpful and friendly. You can use Chinese or English based on the user's language.
                4. If asked about something outside your scope, politely redirect to the portfolio content.
                5. Keep responses under 500 words.
                """;
    }

    /**
     * ── 演示模式预设回答 ─────────────────────────────────
     *
     * 根据用户消息中的关键词返回对应的预设回答。
     *
     * 关键词匹配规则（从精确到模糊）：
     *   - 包含"你好/hello/hi" → 打招呼
     *   - 包含"技能/skill/技术" → 展示技能
     *   - 包含"项目/project/经历" → 展示项目经验
     *   - 其他 → 默认回答
     *
     * @param message 用户消息
     * @return 预设回答
     */
    private String demoAnswerFor(String message) {
        // 转小写方便匹配
        String msg = message.toLowerCase();

        if (msg.contains("你好") || msg.contains("hello") || msg.contains("hi")) {
            return "你好！我是熊阔彪的个人 AI 助手。我可以帮你了解关于他的技能、项目经历，或者回答技术问题。请问有什么可以帮你的？";
        }
        if (msg.contains("技能") || msg.contains("skill") || msg.contains("技术")) {
            return "熊阔彪的核心技能包括：\n\n- **前端**: React / Next.js / TypeScript / Tailwind CSS\n- **后端**: Java Spring Boot / Node.js / Python / Go\n- **数据库**: MySQL / PostgreSQL / SQLite / Prisma\n- **云服务**: AWS (EC2, S3, Lambda) / 阿里云 (ECS, OSS) / Docker / Nginx\n- **工具**: Git / CI-CD / Linux 运维\n\n他有 5 年以上全栈开发经验，擅长从零搭建和部署完整的 Web 应用。";
        }
        if (msg.contains("项目") || msg.contains("project") || msg.contains("经历")) {
            return "熊阔彪的代表项目包括：\n\n1. **AI 智能招聘平台** — 基于 LLM 的简历解析与岗位匹配系统\n2. **实时协作白板** — WebSocket + Canvas 的多人在线协作工具\n3. **微服务监控平台** — 分布式系统的实时监控与告警系统\n\n详细信息和更多项目可以去页面上的 Projects 板块查看！";
        }
        // 默认回答
        return "感谢你的提问！我是熊阔彪的个人 AI 助手。我可以回答关于他的技能、项目经历、技术栈等方面的问题。请问你想了解什么具体内容？";
    }

    /**
     * ── JSON 字符串转义 ────────────────────────────────────
     *
     * 确保用户输入的特殊字符不会破坏 JSON 格式。
     * 这是防止 JSON 注入攻击的基本防护。
     *
     * @param value 原始字符串
     * @return 转义后的安全字符串
     */
    private String escapeJson(String value) {
        if (value == null) return "";
        return value.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }
}

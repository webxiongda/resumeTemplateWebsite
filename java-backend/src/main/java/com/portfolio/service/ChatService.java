package com.portfolio.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.dto.ChatRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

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

    /** DeepSeek API 地址（可用 DEEPSEEK_API_URL 覆盖为本地 mock） */
    @Value("${deepseek.api-url:https://api.deepseek.com/chat/completions}")
    private String deepseekApiUrl;

    /**
     * API 密钥，从环境变量读取
     * 没有配置时进入演示模式
     */
    @Value("${deepseek.api-key}")
    private String deepseekApiKey;

    /** 简历快照解析器与缓存（内容来自 content/resume.ts 的导出） */
    private final ObjectMapper objectMapper = new ObjectMapper();
    private volatile JsonNode resumeCache;

    /**
     * 流式返回 AI 回答（纯文本增量，与 Next.js 版 /api/chat 契约一致）
     *
     * 工作流程：
     *   1. 有 API Key → 调用 DeepSeek API，流式转发最终答案
     *   2. 无 API Key → 推送预设的演示回答
     *   3. 上游失败 → 推送一句提示，HTTP 仍为 200
     *
     * @param request 用户发送的消息
     * @return 由 Spring MVC 异步写出的响应体
     */
    public StreamingResponseBody streamResponse(ChatRequest request) {
        return output -> {
            String apiKey = deepseekApiKey;
            if (apiKey == null || apiKey.isBlank()) {
                output.write(demoAnswerFor(request.getMessage()).getBytes(StandardCharsets.UTF_8));
                output.flush();
                return;
            }
            try {
                callDeepSeekApi(request.getMessage(), apiKey, output);
            } catch (Exception e) {
                log.error("DeepSeek API 调用失败", e);
                output.write("AI 服务暂时不可用，请稍后重试。".getBytes(StandardCharsets.UTF_8));
                output.flush();
            }
        };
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
     * @param output   响应输出流（逐块写出纯文本增量）
     */
    private void callDeepSeekApi(String message, String apiKey, OutputStream output) throws Exception {
        // 1. 构建系统提示词
        String systemPrompt = buildSystemPrompt();

        // 2. 构建请求体（JSON 格式）
        String requestBody = String.format("""
                {
                    "model": "deepseek-flash",
                    "messages": [
                        {"role": "system", "content": "%s"},
                        {"role": "user", "content": "%s"}
                    ],
                    "stream": true,
                    "thinking": {"type": "enabled"},
                    "reasoning_effort": "high",
                    "max_tokens": 2048
                }
                """, escapeJson(systemPrompt), escapeJson(message));

        // 3. 建立 HTTP 连接
        URI uri = URI.create(deepseekApiUrl);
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
            output.write(("AI 服务暂时不可用（" + responseCode + "），请稍后重试。")
                    .getBytes(StandardCharsets.UTF_8));
            output.flush();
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
                if (!line.startsWith("data: ")) continue;
                String data = line.substring(6).trim();  // 去掉 "data: " 前缀
                if ("[DONE]".equals(data)) break;         // 结束标志，退出循环

                // 只取最终答案 delta.content，不把 reasoning_content 暴露给前端
                String delta = extractContent(data);
                if (delta != null && !delta.isEmpty()) {
                    output.write(delta.getBytes(StandardCharsets.UTF_8));
                    output.flush();
                }
            }
        }

        // 7. 关闭连接由 Spring MVC 处理
    }

    /**
     * ── 构建系统提示词 ─────────────────────────────────────
     *
     * 提示词由 classpath:resume.json 序列化而来（该文件由 `npm run resume:export`
     * 从 content/resume.ts 生成），保证 AI 不会编造简历里没有的经历。
     *
     * @return 系统提示词字符串
     */
    private String buildSystemPrompt() {
        JsonNode root = loadResume();
        if (root == null) {
            return "你是个人技术品牌站的 AI 助手。只能基于已知简历信息回答，不确定时坦承不知道。";
        }

        JsonNode profile = root.path("profile");
        StringBuilder sb = new StringBuilder();
        sb.append("你是「").append(profile.path("name").asText("")).append("」个人技术品牌站上的 AI 助手，")
          .append("负责基于他的简历回答访客（多为招聘方）的提问。\n\n");

        sb.append("【个人信息】\n")
          .append("姓名：").append(profile.path("name").asText("")).append('\n')
          .append("求职意向：").append(profile.path("objective").asText("")).append('\n')
          .append("经验年限：").append(profile.path("yearsOfExperience").asText("")).append('\n')
          .append("所在城市：").append(profile.path("location").asText("")).append('\n')
          .append("学历：").append(profile.path("education").asText("")).append('\n')
          .append("一句话简介：").append(profile.path("summary").asText("")).append("\n\n");

        sb.append("【技能矩阵】\n");
        root.path("skills").fields().forEachRemaining(entry -> {
            sb.append("- ").append(entry.getKey()).append("：");
            List<String> items = new ArrayList<>();
            entry.getValue().forEach(node -> items.add(node.asText()));
            sb.append(String.join("、", items)).append('\n');
        });
        sb.append('\n');

        sb.append("【工作经历】\n");
        for (JsonNode exp : root.path("experience")) {
            sb.append("- ").append(exp.path("company").asText(""))
              .append("｜").append(exp.path("role").asText(""))
              .append("｜").append(exp.path("period").asText(""))
              .append("｜方向：").append(exp.path("focus").asText("")).append('\n');
        }
        sb.append('\n');

        // 项目按「痛点 / 难点 / 亮点」三段展开，与 Next.js 版 lib/ai-context.ts 的口径一致
        sb.append("【代表项目（痛点 / 难点 / 亮点）】\n");
        for (JsonNode project : root.path("projects")) {
            sb.append("- ").append(project.path("name").asText(""))
              .append("（").append(project.path("org").asText(""))
              .append("｜").append(project.path("period").asText(""))
              .append("｜技术栈：").append(joinText(project.path("stack"), "、")).append("）：")
              .append(project.path("summary").asText("")).append('\n')
              .append("    痛点：").append(project.path("pain").asText("")).append('\n')
              .append("    难点：").append(joinText(project.path("challenges"), "；")).append('\n')
              .append("    亮点：").append(joinText(project.path("highlights"), "；")).append('\n');
        }

        sb.append("""

                【回答规则】
                1. 只能基于以上简历信息回答，不要编造简历里没有的经历、公司或技能。
                2. 如果问题超出简历范围（如具体薪资期望、未提及的技术细节），坦诚说明简历中没有相关信息，可建议直接联系本人。
                3. 回答用中文，简洁专业，控制在 3-5 句话以内，必要时用要点。
                4. 以第三人称或客观口吻介绍，语气自信但不浮夸。
                """);
        return sb.toString();
    }

    /** 把 JSON 字符串数组拼成一段文本；字段缺失时返回空串。 */
    private static String joinText(JsonNode array, String separator) {
        List<String> items = new ArrayList<>();
        array.forEach(node -> items.add(node.asText()));
        return String.join(separator, items);
    }

    /** 读取并缓存 resume.json；缺失或解析失败时返回 null（调用方走兜底提示词）。 */
    private JsonNode loadResume() {
        if (resumeCache != null) return resumeCache;
        try (InputStream in = getClass().getResourceAsStream("/resume.json")) {
            if (in == null) {
                log.warn("未找到 resume.json，请先运行 npm run resume:export");
                return null;
            }
            resumeCache = objectMapper.readTree(in);
            return resumeCache;
        } catch (Exception e) {
            log.error("读取 resume.json 失败", e);
            return null;
        }
    }

    /**
     * ── 演示模式预设回答 ─────────────────────────────────
     *
     * 未配置 API Key 时按关键词返回基于真实简历的预设回答，
     * 与 Next.js 版 lib/ai-context.ts 的口径保持一致。
     *
     * @param message 用户消息
     * @return 预设回答
     */
    private String demoAnswerFor(String message) {
        String msg = message == null ? "" : message.trim();
        String lower = msg.toLowerCase();

        if (msg.contains("鸿蒙") || lower.contains("harmony")) {
            return "会。熊阔彪在哈啰小哈换电的多端合一业务中，让一套代码运行在微信/支付宝小程序、mPaaS、H5 和鸿蒙 App 上，"
                    + "处理过鸿蒙容器的 API、生命周期与返回行为差异。";
        }
        if (msg.contains("全栈") || lower.contains("full-stack") || lower.contains("fullstack") || msg.contains("后端")) {
            return "能。前端用 React / Next.js / Taro，后端用 Node.js（Next.js Route Handlers、Hono）和 Java Spring Boot，"
                    + "本站就是他一个人从页面、接口、zod 校验、限流、Prisma 数据库到阿里云 ECS 部署完整交付的。";
        }
        if (msg.contains("AI") || msg.contains("ai") || msg.contains("提效") || msg.contains("agent")) {
            return "两类。一是研发提效：他在哈啰推动 AI + Agent 研发工作流，把 PRD 分析、技术方案、任务拆解、AI Coding、"
                    + "测试补全、CR 报告到发布复盘串成完整链路，并沉淀为团队模板；"
                    + "二是能上线的 AI 功能：本站的 AI 问答以简历为唯一数据源、流式输出，无 Key 或上游失败时自动降级。";
        }
        if (msg.contains("擅长") || msg.contains("技能") || msg.contains("技术") || lower.contains("skill")) {
            return "多端合一与 C 端业务：基于 Taro 封装支付、登录、跳转、导航、授权、缓存等跨端核心链路，"
                    + "同时具备 React18 复杂中后台与移动端的性能优化和工程化经验。";
        }
        if (msg.contains("项目") || msg.contains("经历") || lower.contains("project")) {
            JsonNode root = loadResume();
            if (root != null) {
                StringBuilder sb = new StringBuilder("他的代表项目包括：\n");
                for (JsonNode project : root.path("projects")) {
                    sb.append("- ").append(project.path("name").asText(""))
                      .append("（").append(project.path("org").asText("")).append("）\n");
                }
                return sb.append("\n每个项目的痛点、难点与亮点可以看页面上的「项目」板块。").toString();
            }
        }
        return "当前为演示模式（未配置 AI 服务）。你可以点击上方示例问题查看预设回答，或直接通过页面底部的方式联系熊阔彪本人。";
    }

    /**
     * 从上游 SSE 的 data 行里取出最终答案增量 delta.content。
     * 没有 content（例如只有 reasoning_content 的推理片段）时返回 null。
     *
     * @param data 形如 {"choices":[{"delta":{"content":"你好"},"index":0}]}
     * @return 增量文本；解析失败或无内容时为 null
     */
    private String extractContent(String data) {
        int key = data.indexOf("\"content\"");
        if (key < 0) return null;

        int colon = data.indexOf(':', key + 9);
        if (colon < 0) return null;

        int start = colon + 1;
        while (start < data.length() && Character.isWhitespace(data.charAt(start))) start++;
        if (start >= data.length() || data.charAt(start) != '"') return null;

        StringBuilder out = new StringBuilder();
        for (int i = start + 1; i < data.length(); i++) {
            char c = data.charAt(i);
            if (c == '\\' && i + 1 < data.length()) {
                char next = data.charAt(++i);
                switch (next) {
                    case 'n' -> out.append('\n');
                    case 'r' -> out.append('\r');
                    case 't' -> out.append('\t');
                    case 'b' -> out.append('\b');
                    case 'f' -> out.append('\f');
                    case 'u' -> {
                        if (i + 4 < data.length()) {
                            out.append((char) Integer.parseInt(data.substring(i + 1, i + 5), 16));
                            i += 4;
                        }
                    }
                    default -> out.append(next);
                }
            } else if (c == '"') {
                return out.toString();
            } else {
                out.append(c);
            }
        }
        return null;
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

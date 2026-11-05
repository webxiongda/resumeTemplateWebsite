package com.portfolio.service;

import com.portfolio.dto.ContactRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

/**
 * ================================================================
 * 联系表单服务 — 发送邮件通知
 * ================================================================
 *
 * 当访问者在"联系我"表单中填写信息后，
 * 这个 Service 会通过 Resend API 把内容发送到站长邮箱。
 *
 * 如果没配置 RESEND_API_KEY，会进入"日志模式"，
 * 只打印日志，不真正发送邮件。
 *
 * 扩展思路：
 *   可以用 Spring Mail（spring-boot-starter-mail）代替 Resend，
 *   那样就可以直接用自家 SMTP 服务器发邮件了。
 * ================================================================
 */
@Service
public class ContactService {

    /**
     * SLF4J 日志记录器
     * LoggerFactory.getLogger(当前类.class) 是标准写法
     * 日志级别：trace < debug < info < warn < error
     */
    private static final Logger log = LoggerFactory.getLogger(ContactService.class);

    /** Resend API 地址（可用 RESEND_API_URL 覆盖为本地 mock） */
    @Value("${resend.api-url:https://api.resend.com/emails}")
    private String resendApiUrl;

    /**
     * @Value 注解：从 application.yml 读取配置
     * "${resend.api-key}" 对应 yml 里的 resend.api-key
     * 如果环境变量 RESEND_API_KEY 没设置，默认为空字符串
     */
    @Value("${resend.api-key}")
    private String resendApiKey;

    /** 收件人（站长邮箱）；未配置时进入日志模式 */
    @Value("${contact.to-email:}")
    private String contactToEmail;

    /** 发件人；未验证自有域名时只能使用 Resend 测试发件人 */
    @Value("${contact.from-email:Portfolio <onboarding@resend.dev>}")
    private String contactFromEmail;

    /**
     * Java 11+ 内置的 HTTP 客户端
     * 不需要额外依赖就能发 HTTP 请求。
     * 比旧版的 HttpURLConnection 更好用。
     */
    private final HttpClient httpClient = HttpClient.newHttpClient();

    /**
     * 发送联系表单的邮件通知
     *
     * 有两种模式：
     *   1. 有 API Key：通过 Resend 发送真实邮件
     *   2. 无 API Key：只打印日志（不会真的发邮件）
     *
     * 优雅降级（Graceful Degradation）：
     *   即使邮件发送失败，也不会影响用户使用网站。
     *   这是一种"拥抱失败"的设计理念。
     *
     * @param request 联系表单数据（已校验）
     */
    public boolean sendContactEmail(ContactRequest request) {
        // ── 缺少密钥或收件人，进入日志模式 ────────────────
        if (resendApiKey == null || resendApiKey.isBlank()
                || contactToEmail == null || contactToEmail.isBlank()) {
            log.info("联系人表单（未配置 Resend）: from={}<{}>, message={}",
                    request.getName(), request.getEmail(), request.getMessage());
            return false;
        }

        // ── 有 API Key，调用 Resend API ───────────────────
        try {
            // 构建请求体 JSON
            String json = String.format("""
                    {
                        "from": "%s",
                        "to": ["%s"],
                        "reply_to": "%s",
                        "subject": "品牌站留言 · 来自 %s",
                        "text": "姓名：%s\\n邮箱：%s\\n\\n%s"
                    }
                    """,
                    escapeJson(contactFromEmail),
                    escapeJson(contactToEmail),
                    escapeJson(request.getEmail()),
                    escapeJson(request.getName()),
                    escapeJson(request.getName()),
                    escapeJson(request.getEmail()),
                    escapeJson(request.getMessage()));

            // 构建 HTTP 请求
            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(resendApiUrl))
                    .header("Authorization", "Bearer " + resendApiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();

            // 发送请求（同步阻塞）
            HttpResponse<String> response = httpClient.send(
                    httpRequest, HttpResponse.BodyHandlers.ofString());

            log.info("Resend API 响应: {} {}", response.statusCode(), response.body());
            return response.statusCode() >= 200 && response.statusCode() < 300;

        } catch (Exception e) {
            // 即使发送失败也不抛异常：访客看到成功，内容留在服务端日志里
            log.error("发送联系邮件失败", e);
            return false;
        }
    }

    /**
     * 转义 JSON 特殊字符（防止 XSS 和 JSON 注入）
     *
     * 为什么需要这个？
     *   用户可能输入 " 或 \ 等特殊字符，
     *   直接拼接到 JSON 字符串里会导致格式错误。
     *
     * @param value 原始字符串
     * @return 经过转义的、安全的字符串
     */
    private String escapeJson(String value) {
        if (value == null) return "";
        return value.replace("\\", "\\\\")    // 反斜杠 → \\
                .replace("\"", "\\\"")        // 双引号 → \"
                .replace("\n", "\\n")         // 换行 → \n
                .replace("\r", "\\r")         // 回车 → \r
                .replace("\t", "\\t");        // 制表符 → \t
    }
}

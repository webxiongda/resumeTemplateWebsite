package com.portfolio.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * ================================================================
 * 限流拦截器（Rate Limiter）
 * ================================================================
 *
 * 作用：防止某个 IP 疯狂刷接口，保护后端不被打垮。
 *
 * 算法：固定窗口（Fixed Window）
 *   - 1 分钟内，一个 IP 最多发 30 次 POST/PATCH 请求
 *   - 超过 30 次就返回 429 Too Many Requests
 *
 * 为什么不用 Redis？
 *   对于这种小项目，ConcurrentHashMap 够用了。
 *   分布式部署时才会用 Redis + Lua 脚本做限流。
 *
 * 实现思路（面试常考题）：
 *   1. 每个 IP 有一个"窗口"对象（记录开始时间和已用次数）
 *   2. 请求来了，找到对应 IP 的窗口
 *   3. 如果窗口过期了（超过 1 分钟），重置
 *   4. 如果次数超了，拒绝请求
 * ================================================================
 */
@Component  // 注册为 Spring 组件，让 Spring 管理它的生命周期
public class RateLimitInterceptor implements HandlerInterceptor {

    // ── 限流参数 ──────────────────────────────────────────────

    /** 时间窗口大小（毫秒）。1 分钟 = 60000ms */
    private static final int WINDOW_MS = 60_000;

    /** 每个窗口最多允许的请求数 */
    private static final int MAX_REQUESTS = 30;

    /**
     * ── 限流数据容器 ──────────────────────────────────────────
     *
     * ConcurrentHashMap 是线程安全的 HashMap。
     * 多个请求同时访问时不会出问题。
     *
     * 数据结构：
     *   key   = 客户端 IP（字符串）
     *   value = Window 对象（开始时间 + 计数器）
     *
     * 注意：这个 Map 会无限增长！
     * 改进方案：用 Guava Cache 或 Caffeine 实现自动过期
     */
    private final Map<String, Window> windows = new ConcurrentHashMap<>();

    /**
     * ── 请求预处理 ──────────────────────────────────────────
     *
     * 每个 HTTP 请求到达 Controller 之前都会经过这个方法。
     *
     * @param request   HTTP 请求对象（可以拿到 IP、请求头等）
     * @param response  HTTP 响应对象（可以写回错误信息）
     * @param handler   被调用的处理器（一般是 Controller 方法）
     * @return true  = 放行请求
     *         false = 拦截请求（返回 429 给客户端）
     */
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws Exception {

        // 只限制 POST 和 PATCH 请求（GET 查询不限制）
        String method = request.getMethod();
        if (!"POST".equalsIgnoreCase(method) && !"PATCH".equalsIgnoreCase(method)) {
            return true;  // GET 请求直接放行
        }

        // 获取客户端真实 IP（考虑代理转发的情况）
        String clientIp = getClientIp(request);

        // ── 核心逻辑：限流判断 ──────────────────────────────
        // compute() 是 ConcurrentHashMap 的原子操作方法
        // 它保证了"先检查、再更新"的原子性
        Window window = windows.compute(clientIp, (key, existing) -> {
            long now = System.currentTimeMillis();

            // 如果窗口不存在 或 已经过期，新建一个窗口
            if (existing == null || now - existing.startTime > WINDOW_MS) {
                return new Window(now, new AtomicInteger(1));
            }

            // 窗口还在有效期内，计数器 +1
            existing.count.incrementAndGet();
            return existing;
        });

        // 检查是否超限
        if (window.count.get() > MAX_REQUESTS) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());  // 429
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"请求过于频繁，请稍后再试。\"}");
            return false;  // 拦截请求
        }

        return true;  // 放行
    }

    /**
     * ── 获取客户端真实 IP ──────────────────────────────────
     *
     * 如果前端用了 Nginx 或 CDN 代理，request.getRemoteAddr()
     * 拿到的是代理的 IP，不是真实用户 IP。
     *
     * 所以需要从 X-Forwarded-For 或 X-Real-IP 请求头里拿。
     *
     * X-Forwarded-For 格式：
     *   用户IP, 代理1IP, 代理2IP, ...
     *   取第一个就是真实用户 IP。
     */
    private String getClientIp(HttpServletRequest request) {
        // 尝试从 X-Forwarded-For 获取（标准代理头）
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            return xff.split(",")[0].trim();
        }
        // 尝试从 X-Real-IP 获取（Nginx 常用）
        String xri = request.getHeader("X-Real-IP");
        if (xri != null && !xri.isBlank()) {
            return xri;
        }
        // 都没有就用直接连接的 IP
        return request.getRemoteAddr();
    }

    /**
     * ── 内部类：时间窗口 ──────────────────────────────────
     *
     * Java 16+ 的 record 是"数据载体"的简洁写法。
     * 相当于一个只有 getter 的类，没有 setter（不可变的）。
     *
     * 字段：
     *   startTime — 窗口开始时间戳（毫秒）
     *   count     — 已用请求数（AtomicInteger 保证线程安全）
     */
    private record Window(long startTime, AtomicInteger count) {}
}

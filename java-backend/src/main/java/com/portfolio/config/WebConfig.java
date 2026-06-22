package com.portfolio.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;

/**
 * ================================================================
 * Web 配置类 — 管理 CORS、拦截器、线程池
 * ================================================================
 *
 * @Configuration 表示这是一个 Java 配置类。
 * 相当于以前 Spring 的 XML 配置文件，但用 Java 代码更安全、更直观。
 *
 * 这个类主要做三件事：
 *   1. 配置 CORS（跨域）— 允许前端 3000 端口访问后端 8080 端口
 *   2. 注册拦截器（Interceptor）— 给 API 加上限流保护
 *   3. 创建线程池 — 用于异步任务（比如 AI 聊天）
 * ================================================================
 */
@Configuration  // 标记这是一个 Spring 配置类（相当于 XML 配置文件）
public class WebConfig implements WebMvcConfigurer {

    // 注入限流拦截器（Spring 自动从容器中取）
    private final RateLimitInterceptor rateLimitInterceptor;

    /**
     * 构造方法注入（Spring 推荐的依赖注入方式）
     * 效果：Spring 自动把 RateLimitInterceptor 对象传进来
     */
    public WebConfig(RateLimitInterceptor rateLimitInterceptor) {
        this.rateLimitInterceptor = rateLimitInterceptor;
    }

    /**
     * ── 跨域配置（CORS） ──────────────────────────────────────
     *
     * 什么是跨域？
     *   浏览器的安全策略：A 网站的 JS 不能直接请求 B 网站的 API。
     *   前端 localhost:3000 → 后端 localhost:8080 是不同端口 = 跨域。
     *
     * 解决方案：
     *   后端告诉浏览器"允许来自 3000 端口的请求"。
     *   这就是 CORS（跨域资源共享）。
     *
     * 生产环境注意：
     *   allowedOriginPatterns("*") 表示允许所有来源。
     *   生产环境应该改成具体的前端域名，比如 "https://my-site.com"。
     */
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")          // 只对 /api/* 开头的路径生效
                .allowedOriginPatterns("*")     // 【开发环境】允许所有来源
                .allowedMethods("GET", "POST", "PATCH", "OPTIONS")  // 允许的 HTTP 方法
                .allowedHeaders("*")            // 允许所有请求头
                .allowCredentials(true);        // 允许携带 Cookie
    }

    /**
     * ── 注册拦截器 ──────────────────────────────────────────
     *
     * 拦截器的工作原理：
     *   请求进入 Controller 之前，先经过拦截器。
     *   拦截器可以：
     *   - 记录日志
     *   - 检查登录状态
     *   - 限流（本项目的用途）
     *   - IP 黑名单
     *
     * 这里给 /api/** 路径注册了限流拦截器。
     */
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(rateLimitInterceptor)
                .addPathPatterns("/api/**");    // 拦截所有 API 请求
    }

    /**
     * ── 线程池（用于异步任务） ─────────────────────────────
     *
     * @Bean 表示这个方法返回的对象会被 Spring 管理。
     * 其他地方可以通过 @Autowired 或构造方法注入使用。
     *
     * 为什么需要线程池？
     *   当用户和 AI 聊天时，我们需要：
    *     1. 接受用户的请求（主线程）
    *     2. 调用 DeepSeek API（新线程）
    *     3. 流式返回结果到前端（主线程）
     *   如果不另开线程，主线程会被卡住，不能处理其他请求。
     *
     * 线程池参数：
     *   newScheduledThreadPool(4) = 4 个线程
     *   对于本项目够用了。大型项目可能需要更精细的配置。
     */
    @Bean
    public ScheduledExecutorService taskExecutor() {
        return Executors.newScheduledThreadPool(4);
    }
}

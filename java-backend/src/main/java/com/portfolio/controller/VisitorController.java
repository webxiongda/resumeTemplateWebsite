package com.portfolio.controller;

import com.portfolio.service.VisitorService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * ================================================================
 * 访客统计控制器 — 管理网站访问计数
 * ================================================================
 *
 * 什么是 Controller（控制器）？
 *   Controller 是 MVC 模式中的"大脑"：
 *   - 接收 HTTP 请求（前端发来的）
 *   - 调用 Service 处理业务
 *   - 把结果返回给前端（JSON 格式）
 *
 * @RestController = @Controller + @ResponseBody
 *   表示这个类的所有方法都返回 JSON（而不是 HTML 页面）
 *
 * @RequestMapping("/api/visitors")
 *   所有接口都以 /api/visitors 开头
 *   比如 POST /api/visitors、GET /api/visitors
 *
 * RESTful API 设计原则：
 *   POST /api/visitors  → 创建资源（访客计数 +1）
 *   GET  /api/visitors  → 查询资源（查看当前计数）
 * ================================================================
 */
@RestController  // 标记为 REST 控制器（返回 JSON 数据）
@RequestMapping("/api/visitors")  // 所有接口的基础路径
public class VisitorController {

    /**
     * 注入 VisitorService（构造方法注入）
     * Service 处理具体的业务逻辑，Controller 只负责"接"和"传"
     */
    private final VisitorService visitorService;

    public VisitorController(VisitorService visitorService) {
        this.visitorService = visitorService;
    }

    /**
     * POST /api/visitors — 访客计数 +1
     *
     * 每次有人访问首页时，前端会调这个接口。
     *
     * ResponseEntity<Map<String, Integer>> 表示：
     *   返回一个 HTTP 响应，body 是 JSON：{"count": 123}
     *
     * @return {"count": 123} — 最新的访客总数
     */
    @PostMapping  // 处理 HTTP POST 请求
    public ResponseEntity<Map<String, Object>> increment() {
        // 调用 Service 层处理业务
        int count = visitorService.incrementAndGet();

        // 与前端（及 Next.js 实现）保持一致：{ ok, count }
        return ResponseEntity.ok(Map.of("ok", true, "count", count));
    }

    /**
     * GET /api/visitors — 查询当前访客数
     *
     * 注意：这个接口只查不改，不会增加计数。
     *
     * @return {"count": 123}
     */
    @GetMapping  // 处理 HTTP GET 请求
    public ResponseEntity<Map<String, Object>> getCount() {
        int count = visitorService.getCount();
        return ResponseEntity.ok(Map.of("ok", true, "count", count));
    }
}

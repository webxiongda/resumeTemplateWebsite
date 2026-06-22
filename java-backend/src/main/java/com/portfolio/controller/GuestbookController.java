package com.portfolio.controller;

import com.portfolio.dto.GuestbookEntryDTO;
import com.portfolio.dto.GuestbookRequest;
import com.portfolio.service.GuestbookService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * ================================================================
 * 留言墙控制器 — 管理访客留言
 * ================================================================
 *
 * 三个接口对应三种操作：
 *   GET   /api/guestbook  → 获取已审核留言（谁都可以看）
 *   POST  /api/guestbook  → 提交新留言（谁都可以写）
 *   PATCH /api/guestbook  → 审核留言（仅管理员）
 *
 * 审核机制：
 *   新留言默认不显示 → 管理员审核通过后才展示
 *   这样可以防止恶意留言出现在公开展示区
 * ================================================================
 */
@RestController
@RequestMapping("/api/guestbook")
public class GuestbookController {

    private final GuestbookService guestbookService;

    /**
     * @Value("${admin.api-key}")
     * 从配置文件读取 ADMIN_API_KEY，用于验证管理员身份
     */
    @Value("${admin.api-key}")
    private String adminApiKey;

    public GuestbookController(GuestbookService guestbookService) {
        this.guestbookService = guestbookService;
    }

    /**
     * GET /api/guestbook — 获取所有已审核的留言
     *
     * 公开接口，任何人都可以调用。
     * 只返回 approved=true 的留言。
     *
     * 返回示例：
     *   [
     *     {"id": "xxx", "name": "张三", "message": "好棒！", "createdAt": "2026-06-22T14:30:47"},
     *     {"id": "yyy", "name": "李四", "message": "加油！", "createdAt": "2026-06-22T12:00:00"}
     *   ]
     *
     * @return 留言列表（JSON 数组）
     */
    @GetMapping
    public ResponseEntity<List<GuestbookEntryDTO>> getEntries() {
        List<GuestbookEntryDTO> entries = guestbookService.getApprovedEntries();
        return ResponseEntity.ok(entries);
    }

    /**
     * POST /api/guestbook — 提交新留言
     *
     * @Valid 注解：自动校验请求体是否符合 GuestbookRequest 的校验规则
     * 如果 name 或 message 为空，Spring 自动返回 400 错误
     * 不需要自己写 if (name == null) ... 这种代码
     *
     * @RequestBody 注解：把 HTTP 请求体（JSON）自动转成 Java 对象
     * 前端发 JSON：{"name": "张三", "message": "好棒！"}
     * Spring 自动填充到 GuestbookRequest 对象里
     *
     * @param request 留言请求（已校验）+ 校验失败时 GlobalExceptionHandler 处理
     * @return 创建的留言（含 id 和 createdAt）
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> createEntry(@Valid @RequestBody GuestbookRequest request) {
        GuestbookEntryDTO entry = guestbookService.createEntry(request);
        return ResponseEntity.status(HttpStatus.CREATED)  // 201 Created
                .body(Map.of(
                        "id", entry.getId(),
                        "name", entry.getName(),
                        "message", entry.getMessage(),
                        "createdAt", entry.getCreatedAt()
                ));
    }

    /**
     * PATCH /api/guestbook — 审核留言（仅管理员）
     *
     * PATCH 表示"部分更新"，这里只更新 approved 字段。
     *
     * 安全机制：
     *   需要 x-admin-key 请求头，值必须和配置文件中的 ADMIN_API_KEY 一致
     *   这是最简单的 API 鉴权方式（适合个人网站）
     *
     * @param body     {"id": "xxx"} — 要审核的留言 ID
     * @param adminKey 从请求头获取的管理员密钥
     * @return 审核结果
     */
    @PatchMapping
    public ResponseEntity<Map<String, Object>> approveEntry(
            @RequestBody Map<String, String> body,
            @RequestHeader("x-admin-key") String adminKey) {

        // 1. 校验管理员密钥
        if (adminApiKey == null || adminApiKey.isBlank() || !adminApiKey.equals(adminKey)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)  // 403
                    .body(Map.of("error", "管理员密钥无效"));
        }

        // 2. 获取要审核的留言 ID
        String id = body.get("id");
        if (id == null || id.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "缺少留言 ID"));
        }

        // 3. 执行审核
        try {
            GuestbookEntryDTO entry = guestbookService.approveEntry(id);
            return ResponseEntity.ok(Map.of(
                    "id", entry.getId(),
                    "name", entry.getName(),
                    "message", entry.getMessage(),
                    "approved", true
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)  // 404
                    .body(Map.of("error", e.getMessage()));
        }
    }
}

package com.portfolio.controller;

import com.portfolio.dto.ContactRequest;
import com.portfolio.service.ContactService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * ================================================================
 * 联系表单控制器
 * ================================================================
 *
 * 只有一个接口：POST /api/contact
 * 访客填写的联系表单 → 发送邮件通知站长
 *
 * 这个 Controller 非常薄（只有几行代码），
 * 所有业务逻辑都在 ContactService 里。
 * 这是"瘦 Controller、胖 Service"的设计模式。
 * ================================================================
 */
@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    /**
     * POST /api/contact — 提交联系表单
     *
     * 前端发送：
     *   {"name": "张三", "email": "zhangsan@example.com", "message": "你好，我对你的项目很感兴趣！"}
     *
     * @Valid 自动校验三个字段：
     *   - name 不能为空
     *   - email 必须符合邮箱格式
     *   - message 不能为空且最长 5000 字符
     *
     * @param request 联系表单数据
     * @return {"ok": true, "mode": "email" | "demo"}
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> submitContact(@Valid @RequestBody ContactRequest request) {
        // 调用 Service 发送邮件；未配置或发送失败时降级为 demo（访客仍看到成功）
        boolean sent = contactService.sendContactEmail(request);
        return ResponseEntity.ok(Map.of("ok", true, "mode", sent ? "email" : "demo"));
    }
}

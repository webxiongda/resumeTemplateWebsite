package com.portfolio.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

/**
 * ================================================================
 * 全局异常处理器 — 优雅地处理所有错误
 * ================================================================
 *
 * 没有这个类的时候：
 *   如果参数校验失败，Spring 会返回丑陋的默认错误页面
 *   前端拿到 {"timestamp": "...", "status": 400, "error": "Bad Request"}
 *
 * 有了这个类：
 *   我们可以自定义错误格式，让前端好处理
 *   返回 {"error": "名称不能为空"}
 *
 * @RestControllerAdvice = @ControllerAdvice + @ResponseBody
 *   可以拦截所有 Controller 抛出的异常
 *
 * 面试考点：
 *   Q: Spring Boot 如何统一处理异常？
 *   A: 用 @RestControllerAdvice + @ExceptionHandler
 * ================================================================
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * 处理参数校验失败（@Valid 触发的异常）
     *
     * 当前端传了不合法的参数时（比如 name 为空），
     * Spring 会抛出 MethodArgumentNotValidException。
     * 这里捕获它，返回友好的中文错误信息。
     *
     * 例如 POST 请求体 {"name": "", "message": "hi"}
     * 返回：{"error": "name: 名称不能为空"}
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException ex) {
        // 遍历所有校验失败，把错误消息拼接成一条字符串
        String message = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> e.getField() + ": " + e.getDefaultMessage())
                .reduce((a, b) -> a + "; " + b)
                .orElse("参数校验失败");
        return ResponseEntity.badRequest().body(Map.of("error", message));
    }

    /**
     * 处理参数错误（比如留言找不到）
     *
     * 当 Service 层抛出 IllegalArgumentException 时，
     * 返回 400 错误和具体的原因。
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadArgument(IllegalArgumentException ex) {
        return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
    }

    /**
     * 兜底：处理所有未预期的异常
     *
     * 这是最后一道防线。
     * 防止服务器返回 500 时暴露堆栈信息给前端。
     * 总是返回通用的"服务器内部错误"。
     *
     * 生产环境应该记录日志（用 SLF4J），方便排查问题。
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleGeneral(Exception ex) {
        // 在实际项目中，这里应该用 Logger 记录堆栈
        // log.error("Unexpected error", ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "服务器内部错误"));
    }
}

package com.portfolio;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * ================================================================
 * Portfolio 后端 — 应用入口（程序的"大门口"）
 * ================================================================
 *
 * 这是整个 Spring Boot 应用的入口类。
 * 就像 C 语言的 main() 函数一样，这里是程序启动的地方。
 *
 * 注解说明：
 *   @SpringBootApplication = @Configuration + @EnableAutoConfiguration + @ComponentScan
 *   它是一个"组合注解"，相当于一句话干了三件事：
 *     1. @Configuration          — 标记这是一个配置类
 *     2. @EnableAutoConfiguration — 自动配置（Spring Boot 的魔法）
 *     3. @ComponentScan           — 扫描当前包及子包下的所有组件
 *
 * 启动方式：
 *   1. IDE 里直接运行这个 main() 方法
 *   2. 命令行：mvn spring-boot:run
 *   3. 生产环境：java -jar portfolio-backend-1.0.0.jar
 *
 * Spring Boot 启动过程（面试高频题）：
 *   1. 加载 application.yml 配置
 *   2. 启动内嵌 Tomcat
 *   3. 自动配置 DataSource（连接池）
 *   4. 扫描 @Component、@Service、@Controller 等注解
 *   5. 执行 schema.sql 建表
 *   6. 启动完成，打印日志 "Started PortfolioApplication"
 * ================================================================
 */
@SpringBootApplication
public class PortfolioApplication {

    /**
     * Java 程序的入口方法。
     * SpringApplication.run() 是启动 Spring Boot 的"总开关"。
     *
     * @param args 命令行参数（比如 --server.port=9090）
     */
    public static void main(String[] args) {
        SpringApplication.run(PortfolioApplication.class, args);
    }
}

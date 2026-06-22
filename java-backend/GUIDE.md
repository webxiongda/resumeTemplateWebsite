# 📘 Portfolio Backend 完整使用指南

> 从零开始，一步步带你了解这个 Java 后端项目：环境安装 → 本地启动 → API 测试 → 生产部署

---

## 📑 目录

1. [项目概述](#1-项目概述)
2. [技术栈介绍](#2-技术栈介绍)
3. [环境准备](#3-环境准备)
4. [项目结构速览](#4-项目结构速览)
5. [快速启动（5 分钟上手）](#5-快速启动5-分钟上手)
6. [API 接口详解](#6-api-接口详解)
7. [用 Docker 启动 MySQL](#7-用-docker-启动-mysql)
8. [开发技巧](#8-开发技巧)
9. [生产部署](#9-生产部署)
10. [常见问题](#10-常见问题)

---

## 1. 项目概述

这是一个**个人简历网站的后端 API 服务**，用 Java Spring Boot 构建。

### 它做了什么？

| 功能 | 说明 |
|------|------|
| 👋 **访客计数** | 记录网站被访问了多少次 |
| 📝 **留言墙** | 访问者可以留言，管理员审核后展示 |
| 📧 **联系我** | 访问者填写表单，发邮件通知站长 |
| 🤖 **AI 助手** | 和 AI 对话，了解站长的技能和项目 |

### 谁会用这个项目？

- **求职者** — 作为个人简历站的 API 后端，面试时展示技术能力
- **Java 初学者** — 学习 Spring Boot + MyBatis 的完整项目范例
- **全栈开发者** — 学习前后端分离的项目架构

---

## 2. 技术栈介绍

### 核心框架

```
Java 21         ← 编程语言（LTS 长期支持版）
Spring Boot 3.4 ← 后端框架（"一站式"的 Java Web 开发框架）
MyBatis 3.0     ← 数据库 ORM（写 SQL 的框架）
MySQL 8.0       ← 数据库（企业级关系型数据库）
Maven           ← 构建工具（管理依赖、打包）
```

### 辅助工具

```
HikariCP        ← 数据库连接池（业界最快）
Lombok          ← 代码简化工具（自动生成 getter/setter）
Docker          ← 容器化（一键启动 MySQL）
SLF4J + Logback ← 日志框架
JUnit 5         ← 单元测试
```

### 为什么选这些技术？

> **Spring Boot** — Java 后端开发的"事实标准"，几乎所有 Java 企业都在用。
>
> **MyBatis** — SQL 写 XML 里，比 JPA 更透明、更可控，国内大厂最爱。
>
> **MySQL** — 最流行的开源关系型数据库，面试必问。
>
> **Maven** — 和 Gradle 并称 Java 两大构建工具，入门选 Maven 更稳妥。

---

## 3. 环境准备

在开始之前，你的电脑需要安装以下软件。

### 3.1 JDK 21（Java 开发工具包）

```bash
# macOS（通过 Homebrew）
brew install openjdk@21

# 验证安装
java --version
# 输出示例：openjdk 21.0.11 2026-04-21
```

### 3.2 Maven（项目构建工具）

```bash
# macOS（通过 Homebrew）
brew install maven

# 验证安装
mvn --version
# 输出示例：Apache Maven 3.9.16
```

### 3.3 MySQL 8.0（数据库）

```bash
# 方式一：通过 Homebrew 安装（推荐）
brew install mysql
brew services start mysql

# 方式二：通过 Docker（见第 7 章）
```

### 3.4 IDE（集成开发环境）

推荐 IntelliJ IDEA Community（免费版就有 Java 支持）：

```bash
brew install --cask intellij-idea-ce
```

> 💡 **小贴士**：用 IDEA 打开 `java-backend/` 目录，它会自动识别为 Maven 项目。

### 3.5 一键检查环境

```bash
# 把下面命令复制到终端执行
echo "=== 环境检查 ==="
java -version 2>&1 && echo "✅ JDK" || echo "❌ JDK"
mvn -version 2>&1 | head -1 && echo "✅ Maven" || echo "❌ Maven"
mysql -V 2>&1 && echo "✅ MySQL" || echo "❌ MySQL"
```

---

## 4. 项目结构速览

```
java-backend/                          ← Java 后端根目录
│
├── pom.xml                            ← Maven 配置文件（依赖管理）
├── Makefile                           ← 快捷命令（make xxx）
├── docker-compose.yml                 ← Docker 配置（启动 MySQL）
├── start.sh                           ← 一键启动脚本
│
├── src/
│   ├── main/
│   │   ├── java/com/portfolio/
│   │   │   ├── PortfolioApplication.java    ← 入口类（main 方法）
│   │   │   │
│   │   │   ├── config/
│   │   │   │   ├── WebConfig.java           ← CORS + 拦截器 + 线程池
│   │   │   │   └── RateLimitInterceptor.java ← API 限流保护
│   │   │   │
│   │   │   ├── controller/        ← 接收 HTTP 请求
│   │   │   │   ├── VisitorController.java   ← /api/visitors
│   │   │   │   ├── GuestbookController.java ← /api/guestbook
│   │   │   │   ├── ContactController.java   ← /api/contact
│   │   │   │   └── ChatController.java      ← /api/chat（SSE 流式）
│   │   │   │
│   │   │   ├── service/           ← 业务逻辑
│   │   │   │   ├── VisitorService.java
│   │   │   │   ├── GuestbookService.java
│   │   │   │   ├── ContactService.java
│   │   │   │   └── ChatService.java
│   │   │   │
│   │   │   ├── mapper/            ← MyBatis 接口
│   │   │   │   ├── GuestbookEntryMapper.java
│   │   │   │   └── VisitorStatMapper.java
│   │   │   │
│   │   │   ├── entity/            ← 数据库表映射
│   │   │   │   ├── GuestbookEntry.java
│   │   │   │   └── VisitorStat.java
│   │   │   │
│   │   │   ├── dto/               ← 数据传输对象
│   │   │   │   ├── GuestbookRequest.java
│   │   │   │   ├── ContactRequest.java
│   │   │   │   ├── ChatRequest.java
│   │   │   │   └── GuestbookEntryDTO.java
│   │   │   │
│   │   │   └── exception/
│   │   │       └── GlobalExceptionHandler.java ← 统一错误处理
│   │   │
│   │   └── resources/
│   │       ├── application.yml              ← 主配置文件
│   │       ├── schema.sql                   ← 建表脚本
│   │       └── mapper/                      ← MyBatis XML（SQL）
│   │
│   └── test/                     ← 单元测试
│
├── scripts/
│   └── setup-mysql.sh            ← 一键创建 MySQL 数据库和用户
│
└── docker/
    └── mysql/
        └── init/
            └── 01-init.sql       ← MySQL 初始化种子数据
```

### 请求处理流程（面试高频题）

```
浏览器 / Postman                    Spring Boot 内部
     │                                   │
     │  POST /api/guestbook              │
     │  {"name":"张三","message":"hi"}   │
     │ ──────────────────────────────►   │
     │                                   ├─ RateLimitInterceptor
     │                                   │   └─ 检查 IP 是否超限
     │                                   │
     │                                   ├─ GuestbookController
     │                                   │   └─ @Valid 校验参数
     │                                   │
     │                                   ├─ GuestbookService
     │                                   │   └─ 业务逻辑（生成 ID 等）
     │                                   │
     │                                   ├─ GuestbookEntryMapper
     │                                   │   └─ INSERT INTO SQL
     │                                   │
     │                                   ├─ MySQL 数据库
     │                                   │   └─ 存储数据
     │                                   │
     │  ← 201 Created                    │
     │  {"id":"xxx","name":"张三",...}   │
     │ ◄──────────────────────────────   │
```

---

## 5. 快速启动（5 分钟上手）

### 第 1 步：配置数据库

如果你已经安装好了 MySQL，先创建数据库和用户：

```bash
cd java-backend

# 方式 A：使用一键脚本
bash scripts/setup-mysql.sh

# 方式 B：手动执行 SQL
mysql -u root -h 127.0.0.1 -e "
  CREATE DATABASE IF NOT EXISTS portfolio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  CREATE USER IF NOT EXISTS 'portfolio'@'%' IDENTIFIED BY 'portfolio';
  GRANT ALL PRIVILEGES ON portfolio.* TO 'portfolio'@'%';
  FLUSH PRIVILEGES;
"
```

### 第 2 步：启动（方式一：一键脚本）

```bash
cd java-backend
bash start.sh
```

这个脚本会自动帮你：
1. ✅ 检测 MySQL 是否运行（没运行就用 Docker 启动）
2. ✅ 用 Maven 构建项目（下载依赖、编译、打包）
3. ✅ 启动 Spring Boot 后端

看到以下日志说明启动成功：

```
Started PortfolioApplication in 1.147 seconds
Portfolio Backend on http://localhost:8080
```

### 第 2 步（备选）：启动（方式二：手动 Maven）

如果你更喜欢手动操作：

```bash
cd java-backend

# 1. 编译打包
mvn package -DskipTests

# 2. 启动
java -jar target/portfolio-backend-1.0.0.jar
```

### 第 3 步：验证是否启动成功

打开浏览器访问：http://localhost:8080/api/visitors

或者用命令行：

```bash
curl http://localhost:8080/api/visitors
```

看到 `{"count":0}` 就说明启动成功了！🎉

### 完整的启动验证

```bash
# 测试所有接口是否正常
echo "=== 访客计数 ==="
curl -X POST http://localhost:8080/api/visitors
echo ""

echo "=== 提交留言 ==="
curl -X POST http://localhost:8080/api/guestbook \
  -H 'Content-Type: application/json' \
  -d '{"name":"Hello World","message":"我的第一条留言！"}'
echo ""

echo "=== 查询留言 ==="
curl http://localhost:8080/api/guestbook
echo ""

echo "=== 联系表单 ==="
curl -X POST http://localhost:8080/api/contact \
  -H 'Content-Type: application/json' \
  -d '{"name":"测试","email":"test@test.com","message":"你好"}'
echo ""

echo "=== AI 对话 ==="
curl -X POST http://localhost:8080/api/chat \
  -H 'Content-Type: application/json' \
  -d '{"message":"你好"}'
echo ""
```

---

## 6. API 接口详解

### 6.1 访客计数

**POST /api/visitors** — 访问计数 +1

```bash
curl -X POST http://localhost:8080/api/visitors
# 返回：{"count": 42}
```

**GET /api/visitors** — 查看当前计数

```bash
curl http://localhost:8080/api/visitors
# 返回：{"count": 42}
```

### 6.2 留言墙

**GET /api/guestbook** — 获取已审核留言

```bash
curl http://localhost:8080/api/guestbook
# 返回：[{"id":"xxx","name":"张三","message":"好棒","createdAt":"2026-06-22T14:30:47"}, ...]
```

**POST /api/guestbook** — 提交留言

```bash
curl -X POST http://localhost:8080/api/guestbook \
  -H 'Content-Type: application/json' \
  -d '{"name":"张三","message":"好棒的网站！"}'
# 返回：201 Created
# {"id":"xxx","name":"张三","message":"好棒的网站！","createdAt":"2026-06-22T14:30:47"}
```

**PATCH /api/guestbook** — 审核留言（管理员）

```bash
curl -X PATCH http://localhost:8080/api/guestbook \
  -H 'Content-Type: application/json' \
  -H 'x-admin-key: 你的管理员密钥' \
  -d '{"id":"要审核的留言ID"}'
# 返回：{"id":"xxx","name":"张三","message":"...","approved":true}
```

### 6.3 联系表单

**POST /api/contact** — 提交联系信息

```bash
curl -X POST http://localhost:8080/api/contact \
  -H 'Content-Type: application/json' \
  -d '{"name":"张三","email":"zhangsan@example.com","message":"我对你的项目很感兴趣！"}'
# 返回：{"message":"消息已发送成功！我会尽快回复您。"}
```

### 6.4 AI 对话

**POST /api/chat** — 和 AI 助手聊天

```bash
curl -X POST http://localhost:8080/api/chat \
  -H 'Content-Type: application/json' \
  -d '{"message":"你好"}'
# 返回：SSE 流式数据（event:message → event:done）
```

> ⚠️ 这个接口返回的是 **SSE 流**，不是一次性 JSON。
> 用浏览器或 Postman 可能看到不完整的内容。
> 需要用 JavaScript 的 `response.body.getReader()` 读取。

### 常见 HTTP 状态码

| 状态码 | 含义 | 出现场景 |
|--------|------|---------|
| 200 | 成功 | GET/POST/PATCH 请求成功 |
| 201 | 创建成功 | POST 留言成功 |
| 400 | 参数错误 | 必填字段为空、邮箱格式不对 |
| 403 | 无权限 | 审核留言时密钥错误 |
| 404 | 找不到 | 要审核的留言 ID 不存在 |
| 429 | 请求太频繁 | 1 分钟内同一个 IP 发了超过 30 次 POST |

---

## 7. 用 Docker 启动 MySQL

如果你不想在电脑上直接安装 MySQL，用 Docker 更干净。

### 7.1 安装 Docker Desktop

```bash
brew install --cask docker
```

安装后打开 Docker Desktop，等它启动完成。

### 7.2 启动 MySQL

```bash
cd java-backend

# 启动 MySQL（后台运行）
docker compose up -d

# 查看启动日志
docker compose logs -f mysql

# 确认 MySQL 已就绪
docker compose ps
# 应该显示：portfolio-mysql  Up 几秒
```

### 7.3 初始化数据库

```bash
# MySQL 启动后，初始化数据库和用户
docker exec -i portfolio-mysql mysql -u root -proot <<SQL
CREATE DATABASE IF NOT EXISTS portfolio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'portfolio'@'%' IDENTIFIED BY 'portfolio';
GRANT ALL PRIVILEGES ON portfolio.* TO 'portfolio'@'%';
FLUSH PRIVILEGES;
SQL
```

### 7.4 停止 MySQL

```bash
cd java-backend
docker compose down
```

### 7.5 常用 Docker 命令

```bash
docker compose up -d          # 启动 MySQL（后台）
docker compose down           # 停止并删除容器
docker compose logs -f        # 查看实时日志
docker compose restart        # 重启 MySQL
docker compose ps             # 查看运行状态
```

---

## 8. 开发技巧

### 8.1 热重启（修改代码后自动重启）

```bash
# 方案一：用 Spring Boot DevTools（推荐）
# 在 pom.xml 添加：
# <dependency>
#   <groupId>org.springframework.boot</groupId>
#   <artifactId>spring-boot-devtools</artifactId>
#   <scope>runtime</scope>
# </dependency>
# 然后 IDE 保存文件时就自动重启

# 方案二：手动重新打包运行
mvn package -DskipTests -q && java -jar target/portfolio-backend-1.0.0.jar
```

### 8.2 查看 SQL 日志

`application.yml` 中默认打印 SQL：

```yaml
mybatis:
  configuration:
    log-impl: org.apache.ibatis.logging.stdout.StdOutImpl
```

启动后每次 SQL 操作都会打印类似：

```
==>  Preparing: UPDATE visitor_stat SET count = count + 1 WHERE id = ?
==> Parameters: 1(Integer)
<==    Updates: 1
```

> 💡 生产环境记得关掉这个配置，否则 SQL 日志会泄露数据！

### 8.3 用 Postman 测试 API

推荐使用 [Postman](https://www.postman.com/) 或 [Apifox](https://apifox.com/) 测试接口。

![Postman 示例](https://res.cloudinary.com/postman/image/upload/v1/icon/icon-256x256.png)

每个接口的测试方法：
1. 选择 HTTP 方法（GET/POST/PATCH）
2. 输入 URL：`http://localhost:8080/api/xxx`
3. POST/PATCH 请求选 Body → raw → JSON
4. 点击 Send

### 8.4 通过环境变量配置

不想修改 `application.yml`？用环境变量覆盖：

```bash
# 修改数据库配置
export MYSQL_HOST=192.168.1.100
export MYSQL_PORT=3306
export MYSQL_USER=myuser
export MYSQL_PASSWORD=mypass
export MYSQL_DATABASE=myportfolio

# 修改端口
export SERVER_PORT=9090

# 然后正常启动
java -jar target/portfolio-backend-1.0.0.jar
```

### 8.5 常用 Make 命令

```bash
cd java-backend

make help           # 查看所有命令
make setup-db       # 初始化数据库
make mysql-start    # Docker 启动 MySQL
make build          # 编译打包
make run            # 一键启动
make run-quick      # 快速启动（不重新编译）
```

---

## 9. 生产部署

### 9.1 打包成可执行 JAR

```bash
cd java-backend

# 跳过测试，打包
mvn package -DskipTests

# 找到打包好的文件
ls -lh target/portfolio-backend-1.0.0.jar
# 大约 30-40 MB（包含了内嵌的 Tomcat）
```

### 9.2 部署到服务器

```bash
# 把 JAR 文件传到服务器
scp target/portfolio-backend-1.0.0.jar user@your-server:/app/

# SSH 登录服务器
ssh user@your-server
```

### 9.3 用 PM2 守护进程

在服务器上安装 Node.js 和 PM2（PM2 是 Node.js 的进程管理工具，
但也可以用来管理 Java 进程）：

```bash
# 安装 Node.js + PM2
brew install node   # macOS
# 或 apt install nodejs  # Ubuntu

npm install -g pm2

# 用 PM2 启动 Java 后端
pm2 start java \
  --name portfolio-backend \
  -- -jar /app/portfolio-backend-1.0.0.jar

# 保存 PM2 配置（开机自启）
pm2 save
pm2 startup

# 常用 PM2 命令
pm2 status              # 查看所有进程状态
pm2 logs                # 查看日志
pm2 restart portfolio-backend  # 重启
pm2 stop portfolio-backend     # 停止
```

### 9.4 配置 Nginx 反向代理

```nginx
# /etc/nginx/sites-enabled/portfolio
server {
    listen 80;
    server_name your-domain.com;

    location /api/ {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;

        # SSE 支持（AI 对话需要）
        proxy_buffering off;
        proxy_cache off;
        chunked_transfer_encoding on;
    }

    # 前端静态文件（如果前端也部署在同一台服务器）
    location / {
        root /var/www/portfolio;
        try_files $uri $uri/ /index.html;
    }
}
```

### 9.5 生产环境 Checklist

```bash
# ✅ 1. 修改数据库密码（不要用默认密码）
export MYSQL_PASSWORD=你的强密码

# ✅ 2. 配置 API 密钥
export DEEPSEEK_API_KEY=sk-xxx
export RESEND_API_KEY=re_xxx
export ADMIN_API_KEY=你的管理密钥

# ✅ 3. 关闭 SQL 日志
# 修改 application.yml：
# log-impl: 改为 org.apache.ibatis.logging.slf4j.Slf4jImpl
# 并把 logging.level.com.portfolio.mapper 设为 WARN

# ✅ 4. 配置 CORS 白名单
# 修改 WebConfig.java：
# allowedOriginPatterns("*") → allowedOrigins("https://your-domain.com")

# ✅ 5. 启动 HTTPS（通过 Nginx 或直接配置 SSL 证书）
```

---

## 10. 常见问题

### Q1: 启动时报错 "Unsupported character encoding 'utf8mb4'"

**原因**：JDBC URL 的字符编码参数写错了。

**解决**：把 `characterEncoding=utf8mb4` 改为 `characterEncoding=UTF-8`。

---

### Q2: 启动时报错 "Access denied for user 'portfolio'@'...'"

**原因**：数据库用户没有创建，或者密码不对。

**解决**：
```bash
# 重新创建用户和数据库
mysql -u root -h 127.0.0.1 -e "
  CREATE USER IF NOT EXISTS 'portfolio'@'%' IDENTIFIED BY 'portfolio';
  GRANT ALL PRIVILEGES ON portfolio.* TO 'portfolio'@'%';
  FLUSH PRIVILEGES;
"
```

---

### Q3: 启动时报错 "Unknown database 'portfolio'"

**原因**：数据库还没创建。

**解决**：
```bash
mysql -u root -h 127.0.0.1 -e "CREATE DATABASE IF NOT EXISTS portfolio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

---

### Q4: 前端跨域报错（浏览器 Console 显示 CORS 错误）

**原因**：前端和前端端口不同，浏览器阻止了跨域请求。

**解决**：
1. 确认后端的 CORS 配置中 `allowedOriginPatterns("*")` 存在
2. 或者用 Next.js rewrite 代理（推荐）：
   ```
   USE_JAVA_BACKEND=true npm run dev
   ```

---

### Q5: 如何修改端口号？

**方法一**：命令行参数
```bash
java -jar target/portfolio-backend-1.0.0.jar --server.port=9090
```

**方法二**：环境变量
```bash
export SERVER_PORT=9090
java -jar target/portfolio-backend-1.0.0.jar
```

---

### Q6: 如何清除所有数据重新开始？

```bash
# 删除数据库重新创建
mysql -u root -h 127.0.0.1 -e "DROP DATABASE IF EXISTS portfolio; CREATE DATABASE portfolio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Spring Boot 启动时会自动重新建表
```

---

### Q7: AI 对话返回"AI 服务暂时不可用"

**原因**：没有配置 `DEEPSEEK_API_KEY`，进入了演示模式。

**解决**：
1. 演示模式有基本回答，功能正常
2. 如果想用真实 AI，在 `.env` 中配置 `DEEPSEEK_API_KEY=你的密钥`

---

### Q8: Maven 下载依赖太慢

**解决方法**：配置阿里云镜像

在 `~/.m2/settings.xml` 中添加：

```xml
<mirrors>
  <mirror>
    <id>aliyun</id>
    <mirrorOf>central</mirrorOf>
    <name>阿里云 Maven 镜像</name>
    <url>https://maven.aliyun.com/repository/public</url>
  </mirror>
</mirrors>
```

---

### Q9: Mac M1/M2 芯片的兼容性问题

MySQL 8.0 已经完全支持 Apple Silicon，不会有兼容性问题。

Docker Desktop 也支持 M 系列芯片，但建议在设置中勾选 "Use Rosetta for x86/amd64 emulation"。

---

## 附：推荐学习路线

如果你是 Java 初学者，建议按这个顺序学习：

```
1. Java 基础语法（变量、循环、面向对象）
2. MySQL 基础（建表、CRUD、索引）
3. Spring Boot 入门（Controller → 返回 JSON）
4. MyBatis 入门（Mapper → 操作数据库）
5. 本项目源码（结合本文档逐层理解）
6. 自己动手修改（加一个新接口试试）
```

> 💡 本项目的每个 Java 文件都有详细的中文注释，
> 建议从 `entity` 包开始看，再到 `mapper` → `service` → `controller`。

---

*祝你学习愉快！如果还有问题，随时在留言墙留言或联系我。* 🚀

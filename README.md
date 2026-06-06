# 熊阔彪 · 个人技术品牌站

面向前端工程师个人品牌展示的滚动式作品站，带真实后端与数据面板。网站本身即一份可被审查的全栈作品（DevTools / Lighthouse / 源码皆可查）。

## 技术栈

| 层 | 选型 |
|---|---|
| 框架 | Next.js 16（App Router）+ TypeScript（strict） |
| 样式 | Tailwind CSS v4 |
| 动画 | Motion + GSAP + Lenis |
| 后端 | Next.js API Routes（Node runtime） |
| 数据库 | SQLite + Prisma（留言墙 + 访客计数） |
| AI 问答 | DeepSeek V4-Pro（思考模式，OpenAI 兼容，流式） |
| 部署 | 阿里云 ECS + PM2（`output: standalone`） |

## 架构决策

- **内容唯一数据源**：所有文案来自 [`content/resume.ts`](content/resume.ts)，组件不硬编码文案；AI system prompt 也由它序列化（`lib/ai-context.ts`）。
- **优雅降级是一等公民**：缺 `DEEPSEEK_API_KEY` → AI 演示模式；缺 `GITHUB_USERNAME` → 隐藏 GitHub 面板；缺 `RESEND_API_KEY` → 联系/邮件静默降级；DB 不可用 → 返回空数据而非崩溃。
- **可访问性**：全局 `prefers-reduced-motion` context（`useSyncExternalStore`），每个特效组件据此关闭/简化动画；另有全局 CSS 兜底。
- **性能**：动画只用 transform/opacity；粒子背景用 2D canvas 而非 three.js 以保 Lighthouse；重特效按需挂载。
- **写接口防护**：内存限流（`lib/ratelimit.ts`）+ zod 入参校验（`lib/validation.ts`）+ 统一错误响应。

## 页面区块

终端启动动画 → 首屏介绍 → 关于我 → 技能图谱 → 职业轨迹 → 代表项目 → 实时数据 → AI 问答 → 联系方式。页面使用传统纵向滚动结构，适合快速阅读与移动端浏览。
彩蛋：按 `~` 唤起命令行终端（`whoami` / `skills` / `resume` / `contact` / `goto` / `help`）。

## 本地开发

```bash
cp .env.example .env        # 按需填写 DEEPSEEK_API_KEY / GITHUB_USERNAME 等
npm install                 # postinstall 自动 prisma generate
npx prisma migrate dev      # 初始化 SQLite
npm run dev                 # http://localhost:3000
```

## 部署（阿里云 ECS + PM2）

执行一键部署脚本时，通过环境变量传入 ECS 密码：

```bash
SERVER_PW='<服务器密码>' bash deploy/ecs-deploy.sh
```

服务端构建和 PM2 启动步骤如下：

```bash
npm ci
npx prisma migrate deploy   # 应用迁移
npm run build               # 产出 .next/standalone
cp -r public .next/standalone/
mkdir -p .next/standalone/.next
cp -r .next/static .next/standalone/.next/
# PM2 守护（端口 8083，避开公司官网后端 8082）
PORT=8083 pm2 start "node .next/standalone/server.js" --name portfolio
```

## 环境变量

见 [`.env.example`](.env.example)。`DATABASE_URL` / `SITE_URL` / `DEEPSEEK_API_KEY` / `GITHUB_USERNAME` / `GITHUB_TOKEN` / `RESEND_API_KEY` / `ADMIN_API_KEY`。

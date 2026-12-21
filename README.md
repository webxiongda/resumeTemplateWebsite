# 熊阔彪 · 个人技术品牌站

AI Agent 开发工程师 / FDE 的个人履历站，书写式排版（参考 [mole.fit](https://mole.fit/ja/)）。页面只留首屏、项目、联系三块，每个项目按**痛点 / 难点 / 亮点**三段写。网站本身也是一份可被审查的全栈作品（DevTools / Lighthouse / 源码皆可查），后端接口与 AI 问答接口保留并有端到端测试。

## 技术栈

| 层 | 选型 |
|---|---|
| 框架 | Next.js 16（App Router）+ TypeScript（strict） |
| 样式 | Tailwind CSS v4（自定义 token 单一来源）；「纸与墨」视觉：暖白纸、蓝黑墨水正文、朱砂名章，细线与留白，不用渐变与光效 |
| 字体 | Source Serif 4（拉丁）+ Noto Serif SC（汉字，unicode-range 切片按需加载）+ Geist Mono，均经 `next/font` 构建期自托管 |
| UI 组件 | shadcn/ui 风格源码内联（`components/ui/`：Button / Dialog / Popover / Tooltip / Slider） |
| 图标 | Lucide |
| 动画 | Motion + Lenis，只保留克制的入场淡入（首屏纯 CSS、其余 `Reveal` 一次性）；项目内容全部直接展开，不折叠；reduced-motion 全部关闭 |
| 状态 | zustand（主题 / 背景音乐 / 终端开关）+ React Context（语言内容层） |
| 后端 | Next.js API Routes（Node runtime） |
| 数据库 | SQLite + Prisma（留言 / 访客计数接口；页面当前不调用） |
| AI 问答接口 | DeepSeek V4-Pro（思考模式，OpenAI 兼容，流式）；`/api/chat` 保留，页面已不调用 |
| 部署 | 阿里云 ECS + PM2（`output: standalone`） |

## 架构决策

- **内容唯一数据源**：所有文案来自 [`content/resume.ts`](content/resume.ts)，组件不硬编码文案；AI system prompt 也由它序列化（`lib/ai-context.ts`）。
- **三个关键词 + 项目三段式是叙事骨架**：`profile.keywords`（体系化 / 端到端 / 可交付）驱动首屏关键词条、项目区左栏的关键词标记、页脚回扣与 AI 提示词。`projects[]` 每项写 `pain`（痛点，一句话）、`challenges`（难点，2–3 条）、`highlights`（亮点，2–4 条，带加粗），`org` 必须是 `experience` 里的公司或「个人项目」，`keyword` 必须在词表里；单测校验条数、归属、中英对齐，以及每个关键词至少有一个项目印证。
- **设计 token 单一来源**：`app/globals.css` 的 `--paper/--rule/--ink/--brand/--seal` 是唯一配色来源，`--bg/--fg/--accent` 与 shadcn 语义变量（`--primary/--card/--popover/--muted/--ring`）全部指向它们，组件源码不写死颜色。`dark:` 变体通过 `@custom-variant` 绑定 `[data-theme="dark"]`。排版组件类（`.section-head`、`.ledger-row`、`.btn-primary` 等）也在这里，区块组件只做结构。
- **组件源码可控**：`components/ui/` 里的 Button / Dialog / Popover / Tooltip / Slider 是内联的 shadcn 风格源码，可直接改；`components.json` 指向 `@/components/ui`，后续可用 `npx shadcn add` 增量添加。
- **不引入无场景依赖**：`react-resizable-panels`（本站无分栏工作区）与 `dnd-kit`（简历内容无拖拽语义）暂不安装，避免空壳依赖。
- **优雅降级是一等公民**：缺 `DEEPSEEK_API_KEY` → AI 演示模式；缺 `RESEND_API_KEY` → `/api/contact` 静默降级；DB 不可用 → 返回空数据而非崩溃。
- **可访问性**：全局 `prefers-reduced-motion` context（`useSyncExternalStore`），每个特效组件据此关闭/简化动画；另有全局 CSS 兜底。
- **性能**：动画只用 transform/opacity；汉字字体不 preload，按页面实际用到的字形切片加载；OG 图用随仓库提交的字形子集（`assets/noto-serif-sc-og.ttf`，重新生成命令见 `app/opengraph-image.tsx`）。
- **写接口防护**：内存限流（`lib/ratelimit.ts`）+ zod 入参校验（`lib/validation.ts`）+ 统一错误响应。
- **后端可观测**：API 统一写 `Server-Timing`（`lib/server-timing.ts`，desc 只保留 ASCII 防止 Headers 抛错）；页面问答区已移除，这个响应头仍可在 DevTools 的 Network 面板里查看；只读体检接口 `GET /api/stack` 汇总限流 / 数据库 / AI 上下文三段耗时。
- **背景音乐**：`public/audio/bach-goldberg-aria.mp3`，巴赫《哥德堡变奏曲》BWV 988 咏叹调，Kimiko Ishizaka 演奏（[Open Goldberg Variations](https://opengoldbergvariations.org)，演奏录音以 CC0 1.0 释出，作品本身属公有领域），取自 [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Goldberg_Variations_01_Aria.ogg)。处理：去掉开头 1.2 秒静音、截到 298 秒，两遍 `loudnorm` 线性归一到 −20 LUFS（不压缩动态），首尾淡入淡出便于循环，LAME V4 编码（约 126 kbps、4.7 MB）。默认开启并尝试自动播放，被浏览器拦截时首次点击 / 按键补播；访客主动暂停后记住偏好。默认音量 40%。播放器 `preload="none"`，开始播放前不下载；iOS Safari 无法用 JS 调音量，那里不显示音量按钮。
- **内容优先的滚动淡入**：`Reveal` 不在服务端 HTML 里写 `opacity:0`，只在挂载后把视口下方的元素标成待淡入。JS 慢、被拦截或报错时页面依然完整可读。
- **保留但页面不再调用的接口**：`/api/chat`、`/api/guestbook`、`/api/visitors`、`/api/contact`、`/api/stack` 五个接口与它们的端到端测试原样保留（2026-12-12 页面删去留言簿、实验室与联系表单；2026-12-22 删去关于、履历、能力与问答四块），联系方式是页面上直接给出的 mailto 邮箱与 tel 电话。

## 页面区块

开场题签（每个会话一次，约 1 秒）→ 首屏（姓名 + 名章 + 三个关键词 + 履历名片：三段经历、经验、学历、城市、邮箱）→ 01 项目（4 个，按对目标岗位的价值排序；每个按痛点 / 难点 / 亮点直接展开，左栏标出它印证的关键词，个人项目附公开仓库）→ 02 联系（邮箱 + 电话）→ 深色页脚（三词回扣主题）。纵向滚动、两栏账本式排版，适合快速阅读与移动端浏览。
彩蛋：按 `~` 或点页脚「按 ~ 打开命令行」唤起终端（`whoami` / `skills` / `resume` / `contact` / `goto projects|contact` / `help`）。

## 本地开发

```bash
cp .env.example .env        # 按需填写 DEEPSEEK_API_KEY 等
npm install                 # postinstall 自动 prisma generate
npx prisma migrate dev      # 初始化 SQLite
npm run dev                 # http://localhost:3000
```

## 测试

```bash
npm test           # 全量：单元测试 + 端到端（真实构建 + 双服务实例 + mock 上游）
npm run test:unit  # 只跑纯逻辑单元测试（毫秒级，快速反馈）
npm run verify     # 验收门控：lint + tsc --noEmit + 全量测试
```

**验收规则：只有 `npm run verify` 全绿，才算功能全部通过。** CI / 发布前只需执行这一条命令。

### 分层结构

| 层 | 文件 | 覆盖 |
|---|---|---|
| 单元测试 | `tests/unit-*.test.mjs` | `lib/` 纯逻辑（类名合并、zod 校验、限流 / 客户端 IP、AI 提示词与演示答案、动效 token、UI store、Server-Timing 序列化 / 解析、项目锚点与中英对齐、`**加粗**` 解析）、项目三段式形状（含反例）、中英简历数据一致性、`resume.json` 快照、元数据路由 |
| 端到端 | `tests/e2e.test.mjs` | 生产构建 + 两个 `next start` 实例（演示模式 / 全量配置）+ 本地 mock 上游；页面 SSR / 元信息 / sitemap / robots / OG / 404；5 个 API 的正常、降级、鉴权、校验、限流分支与 Server-Timing |
| 静态契约 | `tests/classic-home.test.mjs`、`tests/language-toggle.test.mjs`、`tests/deploy-standalone.test.mjs` | 页面区块挂载、语言切换接线、ECS 部署脚本关键命令（源码级检查） |

`tests/e2e.test.mjs` 用 `NEXT_DIST_DIR=.next-e2e` 独立构建，不依赖真实密钥与外网。
单元测试直接 `import` `.ts` 源码（Node 24 原生类型擦除），`tests/setup/ts-alias.mjs` 只负责解析 tsconfig 的 `@/` 别名；无 vitest / jest / playwright 等额外依赖。

Java 后端（可选，`USE_JAVA_BACKEND=true` 时启用）另有一套契约测试，需 JDK 21（Mockito 在更高版本 JDK 上无法 mock）：

```bash
JAVA_HOME=$(/usr/libexec/java_home -v 21) npm run test:java   # macOS 指定 JDK 21
# 或：cd java-backend && mvn test（已设好 JAVA_HOME=21 的环境）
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

见 [`.env.example`](.env.example)。`DATABASE_URL` / `SITE_URL` / `DEEPSEEK_API_KEY` / `ADMIN_API_KEY`。

`/api/contact` 发信需要 **`RESEND_API_KEY` + `CONTACT_TO_EMAIL` 同时配置**，否则接口走演示模式（调用方仍看到成功，内容只进服务端日志）；页面已不再调用该接口。`CONTACT_FROM_EMAIL` 默认 `onboarding@resend.dev`——Resend 的测试发件人只能投递给注册账号本人邮箱，正式对外发信必须先验证自有域名。`RESEND_API_URL` 可指向本地 mock，便于端到端测试。

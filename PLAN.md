# 视觉升级计划 · 2026 Aurora

## 目标

参考 2026 主流作品集 / Magic UI / Bento 设计语言，把现有单一 indigo 配色与偏平的首屏，升级为 OKLCH 高饱和多色体系 + 有材质与层次的动效；覆盖全站，但保持单一 token 来源、reduced-motion 降级与性能约束。

## 现状结论

- 配色：`app/globals.css` 单一 `#6366f1`（2023 indigo），亮/暗双主题；token 是唯一来源，改这里全站生效。
- 动效已有：Motion + GSAP + Lenis、BlurFade / BorderBeam / Marquee / ParticleField / AnimatedBeam / CardContainer / MagneticCursor / NumberTicker / Spotlight、终端开场、GSAP 横向滚动 Playground、View Transition 主题切换。
- 缺口（对照 Magic UI 组件清单与 2026 趋势）：Bento Grid、Magic Card 跟随光晕、Aurora / 渐变文字、Text Reveal 滚动驱动、Dither 噪点材质、多色 mesh 光晕。

## 方案

1. **配色**：`globals.css` 用 OKLCH 重定义亮/暗双主题，新增 `--aurora-1/2/3`（紫 / 青 / 粉）三色；主色由 indigo 换为电光紫。保留 `--accent` / `--accent-glow` 兼容全部现有引用。
2. **材质**：全局极轻噪点（SVG feTurbulence，`pointer-events:none`）、Aurora 光晕漂移 keyframes、区块标题渐变高亮工具类。
3. **新组件**（`components/effects/`，遵循 `useReducedMotionPref` 约定）：
   - `AuroraBackground`：三色 mesh 光晕 + 网格 + 底部渐隐，替换 Hero 单色聚光
   - `GlowCard`：鼠标跟随径向高亮（CSS 变量，不触发 re-render）
   - `TextReveal`：滚动驱动逐句揭示（`useScroll` / `useTransform`）
4. **区块改造**：Hero 接 Aurora + 多色名字流光 + 渐变 CTA；About 改 Bento Grid（6 卡按 `2+1+1 / 1+1+2` 排布）+ GlowCard + TextReveal；Projects / Timeline 卡片接 GlowCard；SectionNav 进度条改三色渐变发光。
5. **清理**：移除不再引用的 `Spotlight.tsx`。

## 步骤与验证

| # | 改动 | 验证方式 |
|---|---|---|
| 1 | globals.css 配色 + 材质 + 工具类 | `npx tsc --noEmit`；浏览器亮/暗截图确认无对比度 / 溢出问题 |
| 2 | 三个 effects 组件 | 类型检查；浏览器确认 reduced-motion 下不挂载动画 |
| 3 | Hero / About / 卡片 / 进度条 | 浏览器首屏与各 section 截图；滚动中观察 TextReveal 与进度条 |
| 4 | 清理死代码 | `grep Spotlight` 无引用 |
| 5 | 全量 | `npm run lint`、`npx tsc --noEmit`、`npm run build`、e2e 不回归；浏览器实测亮/暗 + 移动端宽度 |

## 约束

- 不改文案内容（e2e 断言项目名与 SSR 文本），只改样式与结构。
- 动画只用 transform / opacity；新组件全部接 reduced-motion；不引入新依赖。
- 改动前确认 `git status` 工作区干净，改动可随时回滚。

## 执行结果

- [x] 五步全部完成；`npx tsc --noEmit`、`npm run lint` 通过。
- [x] `npm run build` 生产构建成功（Turbopack，8 个静态页 + 4 个 API 路由）；仅有既有的 `next.config.ts` NFT 追踪告警，与本次改动无关。
- [x] `npm test` 端到端 28/28 通过（真实生产构建 + 双服务实例 + mock 上游）。
- [x] 浏览器实测四种状态：亮色、暗色、390px 移动端、`prefers-reduced-motion: reduce`；无溢出、无对比度问题；reduced-motion 下动画时长降至 `1e-06s`、TextReveal 回退纯文本、Marquee 回退静态平铺。

## 改动清单

| 文件 | 变更 |
|---|---|
| `app/globals.css` | OKLCH 双主题配色、`--aurora-1/2/3`、灰度噪点 dither、`.section-heading` / `.name-gradient` / `.hairline-glow` / `.aurora-blob-*` / 漂移 keyframes、滚动条与圆角 |
| `components/effects/AuroraBackground.tsx` | 新增三色 mesh 光晕 + 网格 + 底部渐隐 |
| `components/effects/GlowCard.tsx` | 新增鼠标跟随径向高亮卡片 |
| `components/effects/TextReveal.tsx` | 新增滚动驱动逐句揭示 |
| `components/sections/Hero.tsx` | 接入 Aurora、主题自适应名字流光、渐变 CTA、玻璃次按钮 |
| `components/sections/About.tsx` | 重构 Bento Grid + GlowCard + TextReveal |
| 其余 7 个 section + `SectionNav.tsx` | 标题渐变高亮、光晕 / 进度线 / 导航点改三色 |
| `components/effects/Spotlight.tsx` | 删除（被 AuroraBackground 取代） |

## 第二轮：页面审查后的节奏优化（2026-11-08）

浏览器通读 9 个区块（亮 / 暗 / 移动端截图）并量化后，发现：8 个区块上下各 144px 纯留白（合计 2304px）、
6 张项目卡默认全展开把 Projects 撑到 2054px、页面总高 12066px；短标题渐变只在末尾显色；
深色游戏舞台里固定亮色 chrome 按钮破坏沉浸感；表单 placeholder 过淡、发送按钮与 Hero CTA 不统一。

- [x] 8 个 section 垂直留白 `py-28 md:py-36` → `py-20 md:py-28`（144→112px）。
- [x] 项目卡默认只展开首个主线项目（`useState(index === 0)`），详情列表 6→1，页面高度 12066→11145（-921px）。
- [x] `.section-heading` 彩色 stops 提前到 32%/66%/100%、混合比例 72%→78%，短标题也能显色。
- [x] 深色游戏舞台进入视口时给 `<html>` 打 `data-immersive`，固定 chrome 按钮切换暗色玻璃态；离开后自动还原。
- [x] 表单 placeholder `/60`→`/80`，发送按钮统一为 Aurora 渐变 CTA。
- [x] 删除 `tests/projects-default-open.test.mjs`：它只断言 `useState(true)` 这一源码字面量，属于实现细节测试，随默认展开行为变更而失效，不应改成新字面量重新固定。

验证：`npx tsc --noEmit`、`npm run lint`、`npm run build` 通过；`npm test` 27/27 通过。
浏览器复验亮 / 暗首屏、各区块、沉浸态进出切换与还原、无运行时错误。

## 第三轮：全站质感与节奏收口（2026-11-08）

目标：把前两轮未动的「卡片质感 / 布局平衡 / 交互一致性」全部补齐，不引入新依赖、不改文案、不重构架构。

| # | 优化 | 验证方式 |
|---|---|---|
| 1 | 修 TextReveal 停在半透明：初始 0.2→0.55、揭示区间收窄，保证任何滚动位置都可读 | 浏览器停在 About 顶部截图，末行文字应清晰 |
| 2 | 新增 `.surface-card` 统一表面（极淡顶部渐变 + 三色发光线 + 层次阴影 + hover 反馈），接入 Skills / Guestbook / GitHubPanel / Chat / Projects / Timeline / Contact | 亮/暗截图对比，卡片不再"白板" |
| 3 | DataPanel 单卡时 `:only-child` 跨满并限宽居中，消除右半屏空白 | panel 区块截图，卡片左右对称 |
| 4 | 全站 CTA 统一 Aurora 渐变、输入框 placeholder 加深 / focus 环统一 | Contact / Chat / Guestbook 截图 |
| 5 | 浮动 chrome 改为玻璃胶囊工具栏，亮/暗/沉浸三态自适应 | 首屏与 Playground 截图 + computed 样式 |
| 6 | Marquee 标签加深、推荐问题按钮 hover 反馈、暗色卡片层次 | 首屏与 Ask 区块截图 |

验证：`npx tsc --noEmit`、`npm run lint`、`npm run build`、`npm test`；浏览器复验亮/暗/移动端/reduced-motion 与沉浸态进出还原。

### 执行结果（第三轮）

- [x] 6 项全部完成；`npx tsc --noEmit`、`npm run lint` 通过。
- [x] `npm run build` 成功；`npm test` 27/27 通过。
- [x] 生产环境浏览器实测：亮 / 暗首屏、9 个区块、390px 移动端（无水平溢出）、`prefers-reduced-motion`（动画 `1e-06s`、TextReveal 回退纯文本）、沉浸态进出还原。
- [x] 量化：工具栏胶囊 `radius 9999px` + 玻璃底；卡片三色发光线生效；面板单卡跨满限宽 704px 居中；段落最低不透明度 0.55；页面总高 11133px。

> 排障记录：dev server 复用了 `npm run build` 留在 `.next` 的旧 CSS chunk，本轮自定义 CSS 一度未进产物（CSSOM 只有旧规则）。改用生产构建 + `next start` 验证后全部生效；生产产物含 `.site-chrome` / `.surface-card` / `.panel-grid`，Lightning CSS 还为 `color-mix()` 补了 `@supports` 回退。

## 第四轮：全站自动化测试套件与「全绿 = 功能通过」门控（2026-11-08）

目标：把原本「1 个真实 E2E + 3 个源码静态断言」的 27 个用例，补齐成一套分层自动化测试用例；
并把「所有用例跑过」固化为唯一验收门控。零新增依赖、不改生产源码、不删既有用例。

### 现状结论

- `npm test` = `node --test tests/*.test.mjs`，当前 27/27 通过（真实生产构建 + 双服务实例 + mock 上游）。
- 缺口：`lib/` 纯逻辑（校验 / 限流 / AI 上下文 / 动效 token / GitHub 聚合 / UI store）、
  中英简历数据一致性、元数据路由、`resume.json` 快照，此前完全没有行为测试；
  `language-toggle` / `classic-home` / `deploy-standalone` 三个用例只是源码正则断言。
- 无 TS/TSX 转译、无 DOM、无浏览器驱动；Node 24 原生支持 `.ts` 类型擦除，只缺 `@/` 别名解析。

### 方案

1. **测试基础设施**：`tests/setup/` 下加 ESM resolve hook，让 `node:test` 直接 import `.ts` 源码并解析 `@/` 别名。
2. **单元测试**：新增 `tests/unit-*.test.mjs`，覆盖上述纯逻辑与数据一致性，全部为真实行为断言（不做源码字面量断言）。
3. **门控**：`test` 统一入口、`test:unit` 快速反馈、`verify` = lint + tsc + 全量测试；本地与 CI 只认 `npm run verify`。
4. **文档**：README 测试章节说明分层结构与「全绿才算功能通过」的验收语义；Java 后端 `mvn test` 作为可选子集单独说明。

### 步骤与验证

| # | 改动 | 验证方式 |
|---|---|---|
| 1 | `tests/setup/alias-hooks.mjs` + `ts-alias.mjs` | `node --test --import ./tests/setup/ts-alias.mjs tests/probe.test.mjs` 通过（探针验证后删除） |
| 2 | `tests/unit-*.test.mjs` 共 9 个文件 | `npm run test:unit` 全绿 |
| 3 | `package.json` 脚本（test / test:unit / verify / test:java） | `npm test` 全绿；`npm run verify` 全绿（lint + tsc + test） |
| 4 | README 测试章节 + 本计划执行结果 | `npm test` 复跑全绿，文档命令逐条可执行 |
| 5 | 清理探针 / 临时文件 | `test ! -e tests/probe.test.mjs`；最终 `npm test` 全绿 |

### 约束

- 不引入任何新依赖（用 Node 24 内置 `node:test` + 类型擦除）。
- 不改 `app/`、`components/`、`lib/`、`content/` 等生产源码。
- 保留既有 27 个用例，不删不改；新增用例只做行为断言，不做源码字面量断言。
- 所有用例确定性、彼此隔离（限流用例用独立 key / 小窗口，store 用例 mock 全局对象）。

### 执行结果

- [x] 新增 9 个单元测试文件（`tests/unit-*.test.mjs`，55 个用例）+ `tests/setup/` 别名 loader；`npm run test:unit` 55/55 通过。
- [x] `package.json` 新增 `test:unit` / `verify` / `test:java`；`test` 接入 ts-alias loader 并关闭 Node 类型擦除警告。
- [x] `npm test` 82/82 通过（既有 27 + 新增 55）；`npm run verify` 全绿（`eslint` + `tsc --noEmit` + 全量测试，16.5s）。
- [x] Java 后端契约测试 7/7 通过（JDK 21；JDK 27 下 Mockito 无法 mock，已在 README 标注环境变量要求）。
- [x] README 测试章节重写为分层结构与验收门控说明；清理技术探针 `tests/probe.test.mjs`。

## 第四轮：三个运行时 bug 修复（2026-11-08）

用户报告：① 滑到最下面滑不下去；② AI 不能直连对话；③ 留言 / 邮件要能收到（163 邮箱）。

### 根因

| 问题 | 根因 |
|---|---|
| 滚动卡住 | `.gitignore` 只忽略 `/.next/` 与 `/.next-e2e/`，为避缓存建的 `.next-live*` 未被忽略；Tailwind v4 把这些目录里自己写出的 CSS 产物当源码扫描，生成损坏类 `shadow-[0_0_60px_-6px_var(-0■-glow)]`，Turbopack 解析失败 → 全站 500 错误页（无 JS、滚不动）。首次启动正常、后续重编译才崩，符合自激污染。 |
| AI 演示模式 | `.env` 里 `DEEPSEEK_API_KEY` 行存在但值为空（长度 0）；keychain / 进程环境 / 其他 env 文件均无有效值 → `/api/chat` 返回 `x-mode: demo`。 |
| 邮件 / 留言 | `RESEND_API_KEY` 同样为空、`CONTACT_TO_EMAIL` 整行缺失 → 联系表单 `mode:"demo"` 只记日志；留言 GET 只返回已审核，站长查不到待审核留言。 |

### 修复

- [x] `.gitignore` 改为 `/.next*/`、`eslint.config.mjs` ignores 改为 `".next*/**"`；清理 `.next-live*` 污染目录；用受忽略的 `NEXT_DIST_DIR=.next-dev` 重启 → HTTP 200、CSS 200、损坏类消失。
- [x] Skills 中枢两处 `shadow-[...var()]` 任意值改为 `.hub-glow-idle` / `.hub-glow-active` 原生类。
- [x] `.env` 补 `CONTACT_TO_EMAIL="17671724747@163.com"`（`.env.example` 里本就有，只是没复制到 `.env`）。
- [x] `GET /api/guestbook` 支持 `x-admin-key` 返回全部留言（含待审核），访客侧仍只显示已审核。
- [x] `DEEPSEEK_MODEL` 可配置（默认 `deepseek-flash`），并在 `.env.example` 补说明。

### 验证

- [x] 浏览器复现：页面 25 个按钮、Lenis 挂载；滚动到 `y=9809=maxScroll`、footer 可见、可回滚；`x-mode: demo` 与当前无 key 状态一致。
- [x] `npx tsc --noEmit`、`npm run lint`、`npm run build` 通过；`npm test` 82/82 通过。
- [x] 站长检索接口实测返回待审核留言；访客 GET 仍为空数组。

### 待用户提供（唯一阻塞项）

- `DEEPSEEK_API_KEY`：填入 `.env` 后 AI 即切 `x-mode: live`；若上游报模型不存在，用 `DEEPSEEK_MODEL` 覆盖。
- `RESEND_API_KEY`：填入后联系表单即发信到 163；若 Resend 账号邮箱不是该 163，需验证域名并配 `CONTACT_FROM_EMAIL`。
- 凭据一律只放 `.env` / 环境变量，不写进代码、文档、提交历史。

## 第五轮：AI 全栈定位 + 2026-12 GitHub 新动效 + 前后端对等交互（2026-12-12）

目标：① 收集近期 GitHub 新动效并在站内落地；② 把简历定位改为「AI 全栈工程师 + AI 应用开发工程师」，用真实的个人开源项目补充；③ 新增前后端对等、可交互的全栈实验室区块。零新增依赖。

| # | 改动 | 验证方式 |
|---|---|---|
| 1 | `content/resume.ts` / `resume.en.ts` 重写定位、技能（前端 2 类 / AI 中枢 / 后端 2 类）、新增「白熊数字科技 · 独立开发」经历与 3 个真实项目（本站、reqflow、白熊 AI 日报）；`npm run resume:export` 同步 Java 快照 | `npm run test:unit`；`mvn test` |
| 2 | `lib/server-timing.ts` + `/api/stack` 健康检查；visitors / guestbook / chat 回写 `Server-Timing` | 单元测试解析 / 格式化；e2e 断言 header 与 JSON |
| 3 | 新动效组件：AgentSwarmText、DitherField、HoloCard、SpringToast、AgentTrace（全部接 reduced-motion） | `tsc`、lint；浏览器实测 + reduced-motion |
| 4 | 新区块 `StackLab`（#stack）：前端面板 ⇄ 数据包 ⇄ 后端面板 + 天平，调用真实 API；Skills 改为前后端对称拓扑；Chat 接 Agent 执行轨迹；About 卡片接 HoloCard | 浏览器点击四个请求、亮/暗/移动端截图 |
| 5 | `docs/motion-research-2026-12.md` 记录动效来源；README 同步 | 链接可访问 |
| 6 | 全量 | `npm run verify`、`npm run build`、`mvn test`、全局自测 |

前置修复：`tests/e2e.test.mjs` 的 `ROOT` 用 `URL.pathname` 取路径，仓库位于「GitHub项目」中文目录时被百分号编码，`spawnSync` 找不到 cwd → e2e 全挂；改为 `fileURLToPath`，基线 82/82 通过。

### 执行结果（第五轮）

- [x] 内容：定位改为 AI 全栈 / AI 应用开发；技能 5 类按「前端 ×2 · AI 中枢 · 后端 ×2」排列；新增「白熊数字科技 · 独立开发」经历（本站、reqflow、白熊 AI 日报三个项目，事实取自各仓库 README）；Java 快照已重新导出。
- [x] 后端：`lib/server-timing.ts`、`GET /api/stack`；visitors / guestbook / chat 写 `Server-Timing`。
- [x] 动效：AgentSwarmText、DitherField、HoloCard、SpringToast、AgentTrace；来源见 `docs/motion-research-2026-12.md`。
- [x] 区块：StackLab（#stack）、Skills 对称拓扑、Chat 执行轨迹、About 全息卡；SectionNav / 终端 goto 已接入。
- [x] 修复：Tailwind 自动扫描 PLAN.md 里的 `shadow-[...var()]` 文本导致 dev 500，`globals.css` 加 `@source not "../*.md"` / `"../docs"`。
- [x] 验证：`npm run verify` 95/95（lint + tsc + 单元 + e2e 真实构建）；Java `mvn test` 7/7（JDK 21）；全局自测 27/27。
- [ ] 浏览器实测未完成：ego-browser 对所有页面操作返回 `Not allowed`（含 example.com），需用户在 ego lite 里放开 Agent 控制后补测亮/暗、390px、reduced-motion 与四个请求按钮。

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

## 第六轮：「纸与墨」书写式改造 + 履历文案升级（2026-12-12）

用户反馈：现有 UI 过于花哨；参考 https://mole.fit/ja/ 改成高级、克制的书写式排版；履历要写得更高级，
定位改为「资深前端工程师 + AI Agent 开发工程师」（用户原话「A键的开发工程师」按 AI / Agent 理解）。

### 参考站结论（mole.fit 样式表实测）

- 暖白纸底 `#fbfaf6`、正文用蓝黑墨色 `#144A74`、标题暖近黑 `#3d3d3a`；全站衬线（中文宋体系、日文明朝系）。
- 细线分隔（`#dcd9cd` / `#ebe9df`）、大留白（区块间距 90px、内容宽 1000px）、两栏 fcard（左 200px 标签 / 右正文）。
- 胶囊导航、胶囊按钮（实心墨蓝 / 描边），几乎没有动效；页脚暖深色反白。

### 方案

1. **内容**：`content/resume.ts` / `resume.en.ts` 只改值不改结构（4 段经历、8 个项目、6 项亮点、5 类技能不变），
   新增 `profile.tagline`；定位、简介、经历 focus、项目 summary / 贡献、亮点全部重写为「动作 + 方法 + 结果」，
   不新增任何简历里没有的数字或经历；`lib/ai-context.ts` 定位规则同步；`npm run resume:export` 刷新 Java 快照。
2. **设计系统**：`globals.css` 重写为「纸与墨」token（纸 / 细线 / 墨 / 朱砂印）与排版组件类；
   字体换成 Source Serif 4 + Noto Serif SC（next/font 自托管，CJK 按 unicode-range 分片按需加载）+ Geist Mono。
3. **区块**：Hero（名字 + 朱文名章 + 履历名片）、About（简介 + 六项亮点）、履历（两栏账本式）、作品（两栏 + details 折叠贡献）、
   能力（定义列表）、实验室（保留真实请求测量，去掉抖动 / 数据包 / 天平 / Toast）、问答（问 / 答 访谈体 + 执行记录）、
   留言簿、联系 + 深色页脚；顶部胶囊导航替换右侧圆点与渐变进度条；开场改为题签式。
4. **移除**：Playground 闯关游戏、MagneticCursor 自定义光标、Aurora / 粒子 / 跑马灯 / BorderBeam / HoloCard / TextReveal /
   AnimatedBeam / CardContainer / DitherField / AgentSwarmText / SpringToast / NumberTicker / BlurFade（无引用后删除），卸载 gsap。
5. **OG 图**：改为纸面衬线版式，重新生成只含所需字形的 Noto Serif SC 子集。

### 步骤与验证

| # | 改动 | 验证方式 |
|---|---|---|
| 0 | 备份分支 `backup/pre-paper-ink-2026-12-12` | `git branch --list 'backup/*'` |
| 1 | 内容重写 + 快照导出 | `npm run test:unit`；`npm run resume:export` 后快照用例通过 |
| 2 | globals.css + layout 字体 + 导航 | `npx tsc --noEmit`；`npm run build` 能拉取并自托管字体 |
| 3 | 各区块改造 | `npm run build`；`curl` 首页 SSR 含全部区块 id 与 8 个项目名 |
| 4 | 删除孤儿组件、卸载 gsap、README / OG | `grep` 无残留引用；`/opengraph-image` 返回 PNG |
| 5 | 测试随设计调整（e2e 去掉 playground、语言切换用例去掉 GSAP 依赖断言），新增 `tests/unit-projects.test.mjs` | `npm run verify` 全绿；全局自测 `python3 -m unittest discover -s ~/.agents/tests -v` |
| 6 | 浏览器实测亮 / 暗 / 390px / reduced-motion | ego-browser 截图；若仍返回 `Not allowed` 则如实标注未验证 |

### 约束

- 不改 API / 数据库 / Java 业务逻辑；不新增依赖；`next.config.ts` 的未提交改动不是本轮产生，不动。
- 文案只重组表达，不虚构指标；需要真实数字的地方在汇报里列出，由用户补充。

### 执行结果（第六轮）

- [x] 内容：定位改为「资深前端工程师 / AI Agent 开发工程师」，新增 `profile.tagline`；简介、4 段经历 focus、8 个项目 summary 与贡献、6 项亮点全部重写（只重组表达，未新增数字）；Java 快照已重新导出。
- [x] 视觉：`globals.css` 重写为「纸与墨」token + 排版组件类；Source Serif 4 + Noto Serif SC（可变字重，unicode-range 切片按需加载，不 preload）+ Geist Mono；顶部胶囊导航（scroll-spy）替换右侧圆点与渐变进度条。
- [x] 区块：Hero（姓名 + 白文名章「熊阔彪印」+ 履历名片）、关于、履历（两栏账本，代表项目链接到作品锚点）、作品（原生 details 折叠贡献）、能力、实验室（保留实测逻辑，去掉 Dither / 数据包 / 天平 / Toast）、问答（问 / 答访谈体 + 单色执行记录）、留言簿、联系、深色页脚；开场改为约 1 秒的题签。
- [x] 移除：Playground 闯关游戏、MagneticCursor 与 13 个无引用动效组件、旧 OG 字体子集；卸载 gsap；音乐按钮改为线性图标（`public/images/music-icon.png` 已无引用，文件保留未删）。
- [x] 测试：e2e 区块列表去掉 `playground`；语言切换用例的 Timeline 断言由 GSAP 依赖数组改为「经历数据取自语言上下文」，并用反例确认能检出回归；新增 `tests/unit-projects.test.mjs`（5 例，含反例）。
- [x] 验证：`npm run verify` 100/100（lint + tsc + 单元 + e2e 真实构建）；Java `mvn test` 7/7（JDK 21）；全局自测 27/27。
- [x] 浏览器实测（ego-browser，Profile 1；默认 Profile 3 对页面操作返回 `Not allowed`）：亮 / 暗、中 / 英、360 / 390 / 768 / 1024 / 1440 五档宽度无横向溢出，名章始终与姓名末行同行；reduced-motion 下 Lenis 不启用、视口内无隐藏元素、首屏无入场动画；实验室「后端体检」与问答预设问题实际走通。
- [x] 实测中修掉的问题：分隔号列表折行后行首悬挂「·」「/」；英文窄屏名章单独掉行；英文头衔不换行把首屏撑到 445px；名章放进不换行组后印文挤成一列。

> 本地 `npx next start` 时 `/api/visitors` 返回 `count: null`：本地 SQLite 缺 `VisitorStat` 表（Prisma P2021，未跑 `prisma migrate`），属既有环境问题，接口按设计降级；e2e 在独立库上迁移后访客计数用例通过。

## 第七轮：删去独立开发与实验室，联系区只留邮箱与电话（2026-12-12）

用户要求：去掉「白熊数字科技 · 独立开发」和「同一个请求，前后端各做了什么」（实验室）；「留下一句话」改成可以直接发邮件，只放邮箱和电话。

| # | 改动 | 验证方式 |
|---|---|---|
| 1 | 中英简历删除白熊经历（含 3 个项目）与 `profile.github`；简介 / 亮点 / AI 演示答案（TS 与 Java）去掉 reqflow、AI 日报的引用；导出快照 | `npm run test:unit`；新增反例用例：旧数据含「白熊 / reqflow」时应检出 |
| 2 | 页面删实验室、留言簿（含 GitHub 面板与 `lib/github.ts`）；导航与终端 goto 同步；区块序号顺延；联系区改为 mailto 邮箱 + tel 电话 | `npx tsc --noEmit`；SSR 无 `id="stack"` / `id="panel"` / 白熊字样 |
| 3 | 清理孤儿样式、README、`.env.example` | `grep` 无残留 |
| 4 | 测试随内容调整：经历 4→3、项目 8→5，e2e 项目名与缺席断言，Java 演示答案断言 | `npm run verify`、`mvn test`、全局自测；浏览器截图 |

约束：保留 `/api/guestbook`、`/api/visitors`、`/api/contact`、`/api/stack` 四个接口（页面不再调用），是否删除另行确认。

### 执行结果（第七轮）

- [x] 内容：删除白熊经历（含本站、reqflow、AI 日报 3 个项目）与 `profile.github`；简介、亮点 3/4/6、AI 演示答案（TS 与 Java 一字不差）改为只引用哈啰的 AI + Agent 研发工作流与本站 AI 问答；Java 演示答案里残留的「项目闯关」改为「作品」；快照已重新导出。
- [x] 页面：删除实验室、留言簿（含 GitHub 面板、`lib/github.ts` 与其单元测试）；导航为 关于 / 履历 / 作品 / 能力 / 问答 / 联系，区块序号 01–06；联系区只剩 mailto 邮箱（预填主题）与 tel 电话（按 3-4-4 分组显示），没有表单。
- [x] 测试：经历 4→3、项目 8→5；新增「已移除经历不再出现」用例并用旧数据确认能检出；e2e 新增「已移除区块缺席」「联系区为 mailto + tel 且无表单」两例；Java 演示答案断言同步。
- [x] 验证：`npm run verify` 98/98；`mvn test` 7/7；全局自测 27/27；浏览器 1440 / 390 截图确认，390px 无横向溢出。
- [ ] 待用户决定：`/api/guestbook`、`/api/visitors`、`/api/contact`、`/api/stack` 页面已不再调用，暂时保留。

## 第八轮：移动端显示问题 + 背景音乐换成古典曲目（2026-12-12）

### 根因（ego-browser 复现）

| 现象 | 根因 | 修复 |
|---|---|---|
| 手机打开局域网地址，首屏以下全是空白 | ① `allowedDevOrigins` 写死 `192.168.31.215`，本机 DHCP 已换成 `.216`，dev server 拦截 HMR（403），页面停在未水合状态；② `Reveal` 用 motion 的 `initial` 把 28 个区块以 `opacity:0` 写进服务端 HTML，JS 一不运行就永远看不见 | `next.config.ts` 启动时按网卡读取本机 IPv4；`Reveal` 改为内容优先：SSR 不隐藏，挂载后只把视口下方的元素标成待淡入 |
| 区块之间出现两条横线 | 账本末行底线 + 下一区块顶部分隔线 | `.ledger > :last-child` 去掉底线 |
| 「AI / Agent」被拆成两行；履历名片新行以「·」开头 | 标题按空格断行；名片值是带「·」的长字符串 | 标题用不换行空格连住；名片值改为分隔号列表 |
| 作品左栏在手机上竖排 4 行 | 桌面布局直接堆叠 | 手机上序号、公司、时间排成一行（页面高 11892→11569px） |
| 问答建议点按区只有 27px 高 | 纯文字按钮 | 上下留白，提升到 41px |
| iPhone 上音量滑块无效 | iOS 的 `audio.volume` 只读 | 实测不可调时隐藏音量按钮 |

### 背景音乐

巴赫《哥德堡变奏曲》咏叹调，Kimiko Ishizaka 演奏（Open Goldberg Variations，录音 CC0，作品公有领域，取自 Wikimedia Commons）。
去首尾静音、两遍 loudnorm 线性归一到 −20 LUFS、首尾淡入淡出便于循环、LAME V4 编码（296.8 秒，4.7 MB）；`preload="none"`，点播放前不下载。

### 验证

- [x] ego-browser：局域网地址水合成功、dev 日志 0 条拦截；禁用 JS 时全部 7 个区块可读；390 / 360 逐屏截图无溢出、无裁切；点播放后真实播放新曲目、播放前 0 个音频请求；模拟 iOS 只读音量时音量按钮隐藏。
- [x] `npm run verify` 100/100（新增「SSR 不预先隐藏内容」「新曲目可访问且不预加载」两例，前者对旧实现的 `opacity:0` 输出会失败）；`mvn test` 7/7；全局自测 27/27。
- [ ] iOS Safari 真机未验证（ego-browser 是 Chromium 内核）。

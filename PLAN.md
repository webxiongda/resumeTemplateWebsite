# 特效试做版（2026-12-13）

## 目标

在**完全保留当前版本**的前提下，试做一版零新依赖的视觉升级：Hero 逐字揭示、作品区行级 hover 微交互、BootScreen 逐字入场序列。不引入 three.js / gsap，不破坏纸墨风与「不用渐变光晕噪点」的设定，严格遵守「SSR 内容始终可读」与 reduced-motion。

## 留存与回滚

- git 留存点：`backup/pre-effects-20261213`（指向改动前 HEAD `7ec78ca`），另有更早的 `backup/pre-paper-ink-2026-12-12`
- 文件级副本：`.research/pre-effects-backup/{Hero.tsx,BootScreen.tsx,globals.css}`（改动前原样，md5 已校验一致）
- 回滚：文件级用副本覆盖；整体用 `git reset --hard backup/pre-effects-20261213`（仅在确认需要丢弃本版时）

## 步骤与验证

- [x] **1. 备份现状**：建 git 分支 + 复制 3 个待改文件。
  验证：`git branch --list 'backup/*'` 见新分支；副本 md5 与原文件一致（已通过）。

- [x] **2. Hero 逐字揭示**：`h1` 名字拆成逐字 span，复用现有 `@keyframes rise` + `--rise-delay` 纯 CSS 机制，逐字递增 55ms；外层去掉整行 rise 避免动画叠加；保留 Seal 跟随末词、SSR 可见、reduced-motion 关闭；`aria-label` + `aria-hidden` 保证读屏读完整姓名。
  验证：`npm run verify` 全绿；`curl` SSR HTML 含 `aria-label="熊阔彪"` + 3 个 `hero-char` span + 文本完整；浏览器截图见 `.research/trial-hero.png` / `trial-hero-light.png`，名章位置无偏移。

- [x] **3. 作品区 hover 微交互**：纯 CSS 给 `.ledger-row` 增加 hover 时标题右移 6px + 朱砂细线自左展开；伪元素绝对定位不占文档流；仅 `@media (hover: hover)` 生效，reduced-motion 下去掉过渡。
  验证：计算样式 BEFORE `titleTransform:none / lineTransform:scaleX(0)` → AFTER `translateX(6px) / scaleX(1)`，线色 `rgb(196,82,59)`；截图 `.research/trial-projects-before.png` / `trial-projects-hover.png`，无布局跳动。

- [x] **4. BootScreen 仪式感入场**：motion `variants` 名字逐字 stagger（0.06s），名章作为末字落下，细线 delay 0.3s，新增朱砂小点 delay 0.55s；总时长约 1.1s 不变；reduced-motion 与已展示过仍跳过；点击提前跳过保留。
  验证：截图 `.research/trial-bootscreen.png` / `trial-bootscreen-mid.png` 见细线与朱砂点；点击跳过主页面 `heroOpacity:1`。

- [x] **5. 全量验证**：`npm run verify`（lint + tsc + 100 单测全过）、`npm run build`（成功，仅既有 prisma 警告）、浏览器实测首屏 / hover / BootScreen / reduced-motion / 深浅主题。
  验证：reduced-motion 下 `charAnimation:none / charOpacity:1 / riseAnimation:none / bootVisible:false`；全局上下文自测 27 项全过。

- [x] **6. 汇报**：说明改动、验证证据、留存点位置、未推送原因（试做版待评审）。
  验证：见回复。

## 明确不做

- 不加 three.js / gsap / 任何新依赖
- 不加渐变、光晕、噪点、粒子画布（与现有 CSS 注释冲突）
- 不改 `motionin.design` 相关（站点当前不可达，未取到素材）
- 不在试做阶段推送 main（待用户确认效果后再决定）

## AI 问答接入 DeepSeek Flash（2026-12-13）

- [x] 核对官方文档 `https://api-docs.deepseek.com/zh-cn/`：确认模型名 `deepseek-flash`（已升级为 V4.1-Flash-1017）、端点 `/chat/completions`、`thinking` + `reasoning_effort` 参数与现有代码一致，无需改接口
- [x] 配置密钥：写入被 gitignore 的 `.env.local`（`DEEPSEEK_API_KEY`、`DEEPSEEK_MODEL=deepseek-flash`、`DEEPSEEK_API_URL`），密钥不进代码库、不进文档
- [x] 真实调用：`curl POST /api/chat` 返回 HTTP 200、`x-mode: live`，回答基于简历并如实说明能力边界；demo 降级逻辑保留
- [x] 前端实测：推荐问题与自由输入均流式返回，执行记录显示 `live · 338 chars · TTFT 840ms`；截图 `.research/trial-ai-answer.png` / `trial-ai-render.png`
- [x] 体验优化：`lib/ai-context.ts` 增加纯文本输出约束；`Chat.tsx` 新增 `RichText` 把 `**加粗**` 安全渲染为真实 `<strong>`（纯 React 节点，不注入 HTML）
- [x] 验证：`npm run verify`（100 单测全过）、`npm run build` 成功；浏览器两轮提问均无裸星号
- 备注：本轮模型按约束输出纯文本，加粗渲染分支未被实际触发，作为防御性代码保留

## 简历聚焦版（2026-12-22）

目标：页面只留「首屏 → 项目 → 联系」三块。每个项目按**痛点 / 难点 / 亮点**三段写，只保留有难度的项目；首屏的三个关键词（体系化 / 端到端 / 可交付）保留，每个项目标出它印证的关键词。问答区从页面移除，联系区保留。

留存点：`backup/pre-focus-20261222`（指向改动前 HEAD `929f926`）。回滚：`git checkout backup/pre-focus-20261222 -- <文件>`。

- [x] **1. 先改测试（红）**：content / projects / ai-context / 页面契约 / e2e 改成新结构，对旧数据跑应失败。
  验证：对旧数据跑 72 个用例，14 个按预期失败（新字段缺失、旧区块仍在），58 个未改动用例照常通过。
- [x] **2. 数据重组**：`experience` 只留公司、职位、时间与方向；新增顶层 `projects`（org / period / keyword / summary / pain / challenges / highlights / stack / link）；删 `summaryPoints`、`strengths`。项目收敛为 4 个：AI + Agent 研发工作流、AI Agent 开发机（个人项目，附公开仓库）、小哈换电多端合一、武汉市民热线（后台 + 市民端合并）；水利项目不再单列，公司保留在履历里。
  验证：单测 70/70；形状检查的反例（7 条亮点、未知公司、未知关键词、缺痛点、http 链接）全部检出。
- [x] **3. 页面**：删 About / Timeline / Skills / Chat 区块与 AgentTrace；Projects 改为三段式；Hero 名片改为「履历」三段经历；导航、终端 goto、页脚文案同步。
  验证：SSR 只有 hero / projects / contact；痛点 / 难点 / 亮点各 4 处；`npm run build` 成功（仅既有 prisma 追踪警告）。
  实测中发现并修复两处：句尾加粗 `**…**` 被旧的流式兜底误删成裸星号（抽出 `lib/rich-text.ts` 并加回归用例）；分隔号列表里单项折行时首字母被裁（英文学历显示成 "d Technology"，分隔号改为绝对定位）。
- [x] **4. 下游同步**：AI 提示词（TS 与 Java）改读 projects；`resume.json` 重新导出；README 更新区块与接口说明。
  验证：`npm run verify` 110/110（含真实构建 + 双实例 e2e）；`mvn test`（JDK 21）7/7。
- [x] **5. 浏览器实测**：桌面 / 平板 / 手机三档视口，浅色 / 深色，中 / 英切换，导航锚点，控制台无报错。
  验证：ego-browser（Profile 1 独立窗口）1440 / 768 / 390 三档无横向溢出、无文字被裁、控制台 0 报错；导航连点 3 次停在项目区；「联系我」与终端 `goto contact` 把邮箱带进视口；`goto about` 提示未知区块；截图存 `.research/focus-*.png`。
- [x] **6. 提交推送**：只暂存本次文件，推送后比对 `git ls-remote` 与 `git rev-parse HEAD`。

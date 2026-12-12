/**
 * 全站唯一数据源。所有 section 组件从此对象渲染，禁止把内容写死在 JSX 里。
 */
export const resume = {
  profile: {
    name: "熊阔彪",
    titles: ["AI 全栈工程师", "AI 应用开发工程师", "资深前端 · 多端合一"],
    phone: "17671724747",
    email: "17671724747@163.com",
    location: "武汉",
    education:
      "武汉大学珞珈学院 · 计算机科学与技术 · 统招全日制本科 · 2016.09–2020.06",
    yearsOfExperience: "8 年+",
    github: "", // 用于 GitHub 面板，留空则隐藏该面板
    objective: "AI 全栈工程师 / AI 应用开发工程师",
    summary:
      "8 年+ 研发经验，前端深耕 React / TypeScript / Taro / Vue3，后端使用 Node.js（Next.js Route Handlers、Hono）与 Java Spring Boot，能一个人把页面、接口、数据库、部署上线串成闭环。近两年聚焦 AI 应用开发：接入 DeepSeek 等大模型做流式问答，用简历级知识约束防止模型编造，并为无 Key、上游失败准备降级兜底；把 PRD 分析→技术方案→AI Coding→测试→CR→发布复盘做成带质量门禁的 Agent 工作流，开源为 reqflow。主业在哈啰出行负责小哈换电 C 端多端合一业务，一套代码覆盖微信 / 支付宝 / mPaaS / H5 / 鸿蒙五端。",
  },
  // 技能矩阵：前端两类 + AI 中枢 + 后端两类，Skills 区按「前端 ⇄ AI ⇄ 后端」对称排布
  skills: {
    前端工程: [
      "React19",
      "Next.js 16",
      "TypeScript",
      "Vue3",
      "Pinia",
      "Zustand",
      "Redux Toolkit",
      "Tailwind CSS",
      "Motion / GSAP",
    ],
    多端移动端: [
      "Taro",
      "uni-app",
      "微信小程序",
      "支付宝小程序",
      "mPaaS 小程序",
      "H5",
      "鸿蒙 App",
    ],
    AI应用开发: [
      "DeepSeek / OpenAI 兼容 API",
      "SSE 流式输出",
      "Prompt 工程",
      "知识约束防幻觉",
      "Agent 工作流",
      "MCP",
      "Agent Skills",
      "Claude Code",
      "Codex",
      "OpenCode / Kiro",
    ],
    后端服务: [
      "Node.js",
      "Next.js Route Handlers",
      "Hono",
      "Java",
      "Spring Boot",
      "RESTful 接口设计",
      "zod 参数校验",
      "限流与降级",
    ],
    数据与DevOps: [
      "Prisma",
      "SQLite",
      "MySQL",
      "Nginx",
      "PM2",
      "阿里云 ECS",
      "GitHub Actions",
      "GitLab CI",
      "node:test / JUnit",
    ],
  },
  // 经历时间轴
  experience: [
    {
      company: "哈啰出行",
      role: "资深前端开发工程师",
      period: "2025.06 – 至今",
      focus: "小哈换电 C 端多端合一 / AI Agent 研发工作流 / 前后端接口协同",
      highlight: true, // 标记为主线，UI 上重点突出
      projects: [
        {
          name: "小哈换电 C 端多端合一业务",
          flow: ["扫码换电", "下单支付", "订单管理", "站点查询", "套餐权益", "异常反馈"],
          stack: [
            "React18",
            "TypeScript",
            "Taro",
            "Redux Toolkit",
            "微信小程序",
            "支付宝小程序",
            "mPaaS 小程序",
            "H5",
            "鸿蒙 App",
          ],
          summary:
            "一套代码同时运行在微信小程序、支付宝小程序、哈啰 App mPaaS 小程序、H5、鸿蒙 App 多端。难点在于各端 API 能力、支付方式、跳转、导航栏、TabBar、授权、生命周期差异，通过统一适配层降低复杂度。",
          contributions: [
            "扫码换电、订单支付、套餐购买、站点查询、用户权益、订单管理、异常反馈等核心模块开发",
            "基于 Taro 封装多端适配能力，统一处理各端口差异",
            "封装多端支付链路：微信/支付宝/App 内/H5 支付的调用、回调、状态查询与异常兜底",
            "封装多端路由跳转，统一 navigateTo/redirectTo/switchTab/H5/App 容器跳转",
            "统一导航栏与 TabBar 适配（高度、安全区域、返回按钮、展示规则）",
            "处理小程序/mPaaS/鸿蒙容器兼容性（API、生命周期、返回行为差异）",
            "沉淀支付、登录、授权、弹窗、埋点、端能力判断等通用 Hooks 与组件",
            "性能优化：分包、组件懒加载、接口合并、数据缓存、骨架屏、状态复用",
            "结合日志/埋点/异常监控定位多端差异问题，完善兜底、重试、降级",
            "与后端对齐支付回调、订单状态流转与错误码契约，前后端共用状态枚举，减少联调返工",
          ],
        },
        {
          name: "AI + Agent 研发工作流落地",
          flow: ["PRD 分析", "技术方案", "任务拆解", "AI Coding", "测试补全", "CR 报告", "发布复盘"],
          stack: [
            "Claude Code",
            "Codex",
            "DeepSeek",
            "Cursor",
            "Kiro CLI",
            "Superpowers",
            "CodeGraph",
            "GitLab",
          ],
          summary:
            "在团队推动 AI 辅助研发工作流，覆盖 PRD 分析→技术方案→任务拆解→AI Coding→测试用例补全→CR 报告→发布复盘的完整链路。",
          contributions: [
            "梳理 AI 辅助研发流程并落地为可执行模板",
            "用 Claude Code/Codex/DeepSeek 辅助代码生成、组件封装、重构、排查",
            "用 Superpowers/CodeGraph 增强 AI 对项目上下文（结构索引、依赖、调用链）的理解",
            "沉淀 PRD 分析模板、技术方案模板、任务拆解模板",
            "推动 AI 生成测试用例（主流程/异常/边界/多端差异/支付失败/弱网/权限）",
            "建立 CR 报告机制：对比分支总结变更点、影响范围、风险点、遗漏",
            "工作流覆盖前端与接口两侧：AI 依据接口文档生成请求层、Mock 与联调用例，前后端变更一起进入 CR",
          ],
        },
      ],
    },
    {
      company: "白熊数字科技 · 独立开发",
      role: "AI 全栈工程师 / AI 应用开发",
      period: "业余 · 持续迭代",
      focus: "AI 应用 / Agent 工作流 / 全栈产品从 0 到 1 并部署上线",
      highlight: false,
      projects: [
        {
          name: "AI 简历站 · 全栈作品集（本站）",
          flow: ["页面渲染", "Route Handler", "zod 校验", "限流", "Prisma / SQLite", "DeepSeek 流式", "ECS 部署"],
          stack: [
            "Next.js 16",
            "React19",
            "TypeScript",
            "Prisma",
            "SQLite",
            "DeepSeek",
            "Spring Boot",
            "Nginx",
            "PM2",
          ],
          summary:
            "前台与后端同仓交付的个人站：Next.js App Router 渲染页面，Route Handlers 提供访客计数、留言审核、邮件联系、AI 问答四类接口，另有一套 Java Spring Boot 后端读取同一份简历快照，前后端契约由测试保证一致。",
          contributions: [
            "AI 问答以简历为唯一数据源拼装 system prompt，解析上游 SSE 只透传最终答案，不暴露推理内容",
            "无 API Key 或上游失败时自动降级为演示模式，响应头 x-mode 标明 live / demo / fallback",
            "接口层统一 zod 校验 + 内存限流，返回 Server-Timing，页面上的全栈实验室直接展示每段耗时",
            "留言墙带审核闭环，站长用 x-admin-key 检索待审核留言；联系表单经 Resend 投递到邮箱",
            "Java Spring Boot 备用后端复用 resume.json 快照，契约测试防止提示词与经历漂移",
            "node:test 用例覆盖真实生产构建 + mock 上游，全绿才算功能通过；部署在阿里云 ECS（PM2 + Nginx）",
          ],
        },
        {
          name: "reqflow · 从 PRD 到上线的 Agent 工作流",
          flow: ["需求进入", "需求澄清", "技术方案", "TDD 实现", "CR 协同", "验收验证", "发布观察", "结项沉淀"],
          stack: ["Node.js", "JSON Schema", "Git Hooks", "Agent Skills", "Claude Code", "Codex", "OpenCode"],
          summary:
            "开源的端到端需求 Agent 工作流：4 层能力架构、8 阶段闭环、3 道质量门禁，配套可移植的 skill 模板、产物模板和零依赖 CLI，可被 Claude Code / Codex / 自研 Agent 加载。",
          contributions: [
            "设计上下文输入 / 业务编排 / 工具执行 / 反馈学习四层架构，反馈可蒸馏回长期知识",
            "workflow.json 作为唯一事实源，用 JSON Schema 约束阶段、门禁与产物",
            "G1 需求澄清门、G2 技术方案门由人确认，G3 内部质量门用 git pre-push hook 硬卡口",
            "8 个阶段的可移植提示词模板 + 7 份过程产物模板，附完整示例需求",
            "零依赖 Node CLI 与端到端自检脚本，门禁正例 / 反例都纳入自检",
          ],
        },
        {
          name: "白熊 AI 日报自动化流水线",
          flow: ["资讯抓取", "去重", "LLM 选题改写", "事实校验", "图文卡片", "飞书推送", "自动发布"],
          stack: ["Python", "LLM", "OpenCode", "飞书 CLI", "launchd", "浏览器自动化"],
          summary:
            "每天定时抓取 RSS / 官方博客 / 论文，交给大模型挑选并改写成大白话，生成图文卡片与多平台文案，推送到飞书并自动发布。",
          contributions: [
            "模型改写只允许引用候选资讯里的事实，原文链接由程序从候选回填，杜绝编造来源",
            "输出做长度、标签、引用三重校验，不合格直接重试",
            "seen 去重库 + 发布标记文件，保证同一天只发一次",
            "launchd 定时调度，飞书机器人推送成品，失败写入月度日志",
            "离线单元测试覆盖选题、校验与发布预演流程",
          ],
        },
      ],
    },
    {
      company: "吉奥时空股份有限公司",
      role: "高级前端开发工程师",
      period: "2022.07 – 2025.06",
      focus: "政务热线后台 / 移动端 / 微信小程序",
      highlight: false,
      projects: [
        {
          name: "武汉市民热线后台管理系统",
          flow: ["工单创建", "流转", "派发", "处理", "反馈", "评价", "考核"],
          stack: [
            "React18",
            "Hooks",
            "React Router6",
            "Redux Toolkit",
            "Ant Design",
            "Webpack",
            "GitLab CI",
          ],
          summary:
            "服务政府部门/区级单位/委办局/街道办，覆盖工单全生命周期、办件派发、话务、统计分析、考核评价。",
          contributions: [
            "工单创建/流转/派发/处理/反馈/评价/考核全流程模块开发",
            "封装通用业务组件与 Hooks（表格查询、弹窗表单、状态流转、权限、CRUD）",
            "React 渲染性能优化：组件拆分、状态粒度、useSelector 比较方式",
            "大数据量渲染结合 React18 并发能力优化交互响应",
            "接入前端异常监控 + 企业微信告警，提升问题发现定位效率",
            "GitLab CI / GitHub Actions 自动构建部署，ESLint/Prettier/Git Hook 规范",
            "与 Java 后端协作设计工单状态流转接口与权限字段，前端按角色渲染操作项",
          ],
        },
        {
          name: "武汉市民热线多端移动平台",
          flow: ["实名授权", "诉求上报", "办件追踪", "评价反馈", "工单处理", "数据查询", "政务资讯"],
          stack: ["Taro", "React", "Redux Toolkit", "H5", "微信小程序", "JWT", "CDN"],
          summary:
            "基于 Taro 构建市民端多端移动平台，一套代码覆盖 H5 和微信小程序，实现诉求上报、办件追踪、评价反馈与政务资讯等核心功能，确保市民随时随地可办理。",
          contributions: [
            "Taro 多端架构，一套代码同时输出 H5 和微信小程序，统一 UI 与交互逻辑",
            "封装统一请求中间层：Token 注入、错误码映射、登录态失效自动重定向、请求重试",
            "表单离线缓存机制，弱网/中断不丢用户输入",
            "多媒体上传（小程序原生 API + 后端 CDN），兼容多端文件选择与上传差异",
            "微信授权登录 + 实名认证 + JWT 权限控制体系",
            "主包体积优化：分包策略、资源压缩、按需引入，控制小程序包大小",
            "路由懒加载、按需加载、非关键资源延迟加载提升首屏速度",
            "弱网与异常场景全覆盖：重试、加载态、空状态、超时兜底",
          ],
        },
      ],
    },
    {
      company: "东深智水科技（深圳）股份有限公司",
      role: "中级前端开发工程师",
      period: "2020.03 – 2022.07",
      focus: "水利数据平台 / 年报系统 / 中后台",
      highlight: false,
      projects: [
        {
          name: "水利开发后台与年报系统",
          flow: ["数据采集", "数据监控", "审核上报", "年报统计", "异常预警", "可视化分析"],
          stack: ["Vue3", "Pinia", "Vite", "iframe", "postMessage", "Element Plus"],
          summary:
            "水资源数据监控、年报统计、采集、审核上报、异常预警、可视化分析。",
          contributions: [
            "Vue3/Pinia/Vite 搭建业务模块",
            "动态搜索框：实时搜索、下拉联想、历史记录（Pinia 持久化）",
            "解决主页面跳转登录页闪屏问题",
            "接入 Sentry 错误监控",
            "postMessage 实现 iframe 主子应用通信与登录态同步",
            "接口兼容层支持新旧系统平滑迁移",
          ],
        },
      ],
    },
  ],
  // 六大亮点（用于 About 区的 Bento 卡片）
  strengths: [
    {
      title: "AI 应用开发",
      desc: "接入 DeepSeek 等大模型做流式问答与内容流水线：知识约束防编造、SSE 解析、无 Key / 上游失败自动降级，做的是能上线的 AI 功能。",
    },
    {
      title: "Agent 工作流工程化",
      desc: "把 PRD→方案→AI Coding→测试→CR→发布复盘做成带质量门禁的 Agent 工作流（开源 reqflow），并在团队研发中落地。",
    },
    {
      title: "前后端对等交付",
      desc: "前端 React / Next.js / Taro，后端 Node.js / Hono / Spring Boot；接口契约、参数校验、限流、数据库、部署一个人闭环。",
    },
    {
      title: "多端合一能力",
      desc: "Taro 多端实战，处理小程序/支付宝/mPaaS/App/H5/鸿蒙差异，封装支付/登录/跳转/导航/TabBar/授权/缓存/生命周期核心链路。",
    },
    {
      title: "C 端与复杂业务",
      desc: "哈啰小哈换电 C 端核心链路 + 政务热线复杂中后台：组件封装、状态管理、性能优化、异常监控，有体验与稳定性意识。",
    },
    {
      title: "工程化与质量门禁",
      desc: "测试即验收、CI/CD、Git Hook 硬卡口、Server-Timing 可观测、ECS 部署运维；改动先有验证，再说完成。",
    },
  ],
} as const;

type Widen<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends boolean
      ? boolean
      : T extends readonly (infer U)[]
        ? readonly Widen<U>[]
        : T extends object
          ? { readonly [K in keyof T]: Widen<T[K]> }
          : T;

export type Resume = Widen<typeof resume>;
export type Experience = Resume["experience"][number];
export type Project = Experience["projects"][number];
export type Strength = Resume["strengths"][number];

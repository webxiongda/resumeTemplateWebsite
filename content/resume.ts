/**
 * 全站唯一数据源。所有 section 组件从此对象渲染，禁止把内容写死在 JSX 里。
 * 文案原则：只重组表达，不虚构简历里没有的数字、职级与经历。
 */
export const resume = {
  profile: {
    name: "熊阔彪",
    titles: ["资深前端工程师", "AI Agent 开发工程师", "多端架构 · 全栈交付"],
    phone: "17671724747",
    email: "17671724747@163.com",
    location: "武汉",
    education:
      "武汉大学珞珈学院 · 计算机科学与技术 · 统招全日制本科 · 2016.09–2020.06",
    yearsOfExperience: "8 年+",
    github: "", // 用于 GitHub 面板，留空则隐藏该面板
    objective: "资深前端工程师 / AI Agent 开发工程师",
    // Hero 区的一句话标语
    tagline:
      "八年来，把复杂业务做成稳定、好用的产品；近两年，把大模型与 Agent 带进真实的研发流程与线上功能。",
    summary:
      "资深前端工程师，也是 AI Agent 开发工程师，8 年+ 研发经验。前端深耕 React / TypeScript / Taro / Vue3，现于哈啰出行负责小哈换电 C 端多端合一业务，以一套代码交付微信、支付宝、mPaaS、H5 与鸿蒙五端；后端熟悉 Node.js（Next.js Route Handlers、Hono）与 Java Spring Boot，能独立打通页面、接口、数据与部署。近两年专注 AI 应用与 Agent 工程：上线以简历为唯一知识来源、失败可自动降级的流式 AI 问答；把 PRD 分析到发布复盘的研发链路沉淀为带质量门禁的 Agent 工作流，在团队落地并开源为 reqflow。",
  },
  // 技能矩阵：前端两类 + AI 中枢 + 后端两类（顺序被测试与 AI 提示词依赖，勿调整 key）
  skills: {
    前端工程: [
      "React 19",
      "Next.js 16",
      "TypeScript",
      "Vue 3",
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
      "Agent 工作流",
      "MCP",
      "Agent Skills",
      "Prompt 工程",
      "知识约束防幻觉",
      "SSE 流式输出",
      "DeepSeek / OpenAI 兼容 API",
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
  // 经历时间轴（新 → 旧）
  experience: [
    {
      company: "哈啰出行",
      role: "资深前端开发工程师",
      period: "2025.06 – 至今",
      focus:
        "负责小哈换电 C 端多端合一业务的核心链路与多端架构；在团队推动 AI + Agent 研发工作流落地，并与后端共建接口契约。",
      highlight: true, // 标记为主线，UI 上重点突出
      projects: [
        {
          name: "小哈换电 C 端多端合一业务",
          flow: ["扫码换电", "下单支付", "订单管理", "站点查询", "套餐权益", "异常反馈"],
          stack: [
            "React 18",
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
            "一套代码同时运行在微信小程序、支付宝小程序、哈啰 App 内 mPaaS 小程序、H5 与鸿蒙 App 五端。五端在 API 能力、支付、路由、导航栏、TabBar、授权与生命周期上各有差异，通过一层统一的多端适配层收敛在底层，业务代码只写一次。",
          contributions: [
            "负责扫码换电、下单支付、套餐购买、站点查询、用户权益、订单管理与异常反馈等核心链路的开发与迭代",
            "基于 Taro 设计多端适配层，统一端能力判断与差异处理，把各端分歧收敛在底层",
            "封装多端支付链路：微信、支付宝、App 内与 H5 支付的调起、回调、状态查询与异常兜底统一实现",
            "统一多端路由与导航：navigateTo / redirectTo / switchTab、H5 与 App 容器跳转，以及导航栏、TabBar 的高度、安全区、返回按钮与展示规则",
            "解决小程序、mPaaS 与鸿蒙容器在 API、生命周期与返回行为上的兼容问题",
            "沉淀支付、登录、授权、弹窗、埋点、端能力判断等通用 Hooks 与组件，供各业务模块复用",
            "从分包、组件懒加载、接口合并、数据缓存、骨架屏与状态复用多处入手优化性能",
            "以日志、埋点与异常监控为依据定位多端差异问题，补齐兜底、重试与降级策略",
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
            "在团队推动 AI 辅助研发，把 PRD 分析、技术方案、任务拆解、AI Coding、测试补全、CR 报告到发布复盘串成一条完整链路，沉淀为可复用的模板与机制。",
          contributions: [
            "梳理 AI 辅助研发流程，落地为 PRD 分析、技术方案与任务拆解三套可执行模板",
            "以 Claude Code、Codex、DeepSeek 参与代码生成、组件封装、重构与问题排查",
            "引入 Superpowers 与 CodeGraph，为 AI 补齐结构索引、依赖与调用链等项目上下文",
            "推动 AI 生成测试用例，覆盖主流程、异常、边界、多端差异、支付失败、弱网与权限场景",
            "建立 CR 报告机制：按分支对比，总结变更点、影响范围、风险点与遗漏项",
            "把工作流延伸到接口两侧：AI 依据接口文档生成请求层、Mock 与联调用例，前后端变更一并进入 CR",
          ],
        },
      ],
    },
    {
      company: "白熊数字科技 · 独立开发",
      role: "独立开发 · AI 应用与 Agent 工程",
      period: "业余 · 持续迭代",
      focus:
        "从 0 到 1 独立完成 AI 应用、Agent 工作流与全栈产品的设计、开发、部署与运维。",
      highlight: false,
      projects: [
        {
          name: "AI 简历站 · 全栈作品集（本站）",
          flow: ["页面渲染", "Route Handler", "zod 校验", "限流", "Prisma / SQLite", "DeepSeek 流式", "ECS 部署"],
          stack: [
            "Next.js 16",
            "React 19",
            "TypeScript",
            "Prisma",
            "SQLite",
            "DeepSeek",
            "Spring Boot",
            "Nginx",
            "PM2",
          ],
          summary:
            "前后端同仓交付的个人站：Next.js App Router 渲染页面，Route Handlers 提供访客计数、留言审核、邮件联系与 AI 问答四类接口；另有一套 Java Spring Boot 后端读取同一份简历快照，由契约测试保证两端一致。",
          contributions: [
            "AI 问答以简历为唯一数据源拼装 system prompt，解析上游 SSE 只透传最终答案，不暴露推理过程",
            "无 API Key 或上游失败时自动降级为演示模式，响应头 x-mode 标明 live / demo / fallback",
            "接口层统一 zod 校验与内存限流并回写 Server-Timing，页面上的实验室直接展示每一段耗时",
            "留言墙带审核闭环，站长凭 x-admin-key 检索待审核留言；联系表单经 Resend 投递到邮箱",
            "Java Spring Boot 备用后端复用 resume.json 快照，以契约测试防止提示词与经历漂移",
            "node:test 用例跑在真实生产构建与 mock 上游之上，全绿才算交付；部署于阿里云 ECS（PM2 + Nginx）",
          ],
        },
        {
          name: "reqflow · 从 PRD 到上线的 Agent 工作流",
          flow: ["需求进入", "需求澄清", "技术方案", "TDD 实现", "CR 协同", "验收验证", "发布观察", "结项沉淀"],
          stack: ["Node.js", "JSON Schema", "Git Hooks", "Agent Skills", "Claude Code", "Codex", "OpenCode"],
          summary:
            "开源的端到端需求 Agent 工作流：4 层能力架构、8 个阶段闭环、3 道质量门禁，配套可移植的 Skill 模板、产物模板与零依赖 CLI，可被 Claude Code、Codex 或自研 Agent 直接加载。",
          contributions: [
            "设计上下文输入、业务编排、工具执行、反馈学习四层架构，反馈可蒸馏回长期知识",
            "以 workflow.json 为唯一事实源，用 JSON Schema 约束阶段、门禁与产物",
            "G1 需求澄清门、G2 技术方案门由人确认，G3 内部质量门由 git pre-push hook 硬卡口",
            "提供 8 个阶段的可移植提示词模板与 7 份过程产物模板，并附完整示例需求",
            "零依赖 Node CLI 与端到端自检脚本，门禁的正例与反例都纳入自检",
          ],
        },
        {
          name: "白熊 AI 日报自动化流水线",
          flow: ["资讯抓取", "去重", "LLM 选题改写", "事实校验", "图文卡片", "飞书推送", "自动发布"],
          stack: ["Python", "LLM", "OpenCode", "飞书 CLI", "launchd", "浏览器自动化"],
          summary:
            "每天定时抓取 RSS、官方博客与论文，交由大模型选题并改写为通俗表达，生成图文卡片与多平台文案，推送飞书后自动发布。",
          contributions: [
            "模型改写只允许引用候选资讯中的事实，原文链接由程序从候选回填，杜绝编造来源",
            "输出经长度、标签、引用三重校验，不合格自动重试",
            "seen 去重库加发布标记文件，保证同一天只发一次",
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
      focus:
        "负责武汉市民热线后台管理系统与市民端多端移动平台的前端研发，服务政府部门、区级单位、委办局与街道办。",
      highlight: false,
      projects: [
        {
          name: "武汉市民热线后台管理系统",
          flow: ["工单创建", "流转", "派发", "处理", "反馈", "评价", "考核"],
          stack: [
            "React 18",
            "Hooks",
            "React Router 6",
            "Redux Toolkit",
            "Ant Design",
            "Webpack",
            "GitLab CI",
          ],
          summary:
            "面向政府部门、区级单位、委办局与街道办的政务热线平台，覆盖工单全生命周期、办件派发、话务、统计分析与考核评价。",
          contributions: [
            "负责工单创建、流转、派发、处理、反馈、评价到考核的全流程模块开发",
            "封装表格查询、弹窗表单、状态流转、权限、CRUD 等通用业务组件与 Hooks",
            "从组件拆分、状态粒度与 useSelector 比较方式入手优化 React 渲染性能",
            "大数据量列表结合 React 18 并发特性优化交互响应",
            "接入前端异常监控与企业微信告警，缩短问题发现与定位的链路",
            "以 GitLab CI / GitHub Actions 自动构建部署，配合 ESLint、Prettier 与 Git Hook 统一规范",
            "与 Java 后端共同设计工单状态流转接口与权限字段，前端按角色渲染操作项",
          ],
        },
        {
          name: "武汉市民热线多端移动平台",
          flow: ["实名授权", "诉求上报", "办件追踪", "评价反馈", "工单处理", "数据查询", "政务资讯"],
          stack: ["Taro", "React", "Redux Toolkit", "H5", "微信小程序", "JWT", "CDN"],
          summary:
            "基于 Taro 构建的市民端多端移动平台，一套代码覆盖 H5 与微信小程序，承载诉求上报、办件追踪、评价反馈与政务资讯，让市民随时随地办理诉求。",
          contributions: [
            "采用 Taro 多端架构，一套代码同时输出 H5 与微信小程序，统一 UI 与交互逻辑",
            "封装统一请求中间层：Token 注入、错误码映射、登录态失效自动重定向与请求重试",
            "实现表单离线缓存，弱网或中断时不丢失用户输入",
            "打通多媒体上传（小程序原生 API + 后端 CDN），兼容多端文件选择与上传差异",
            "搭建微信授权登录、实名认证与 JWT 权限控制体系",
            "通过分包策略、资源压缩与按需引入控制小程序主包体积",
            "以路由懒加载、按需加载与非关键资源延迟加载提升首屏速度",
            "覆盖弱网与异常场景：重试、加载态、空状态与超时兜底",
          ],
        },
      ],
    },
    {
      company: "东深智水科技（深圳）股份有限公司",
      role: "前端开发工程师",
      period: "2020.03 – 2022.07",
      focus:
        "参与水利数据平台与年报系统建设，负责数据采集、监控、审核上报与可视化等中后台模块。",
      highlight: false,
      projects: [
        {
          name: "水利开发后台与年报系统",
          flow: ["数据采集", "数据监控", "审核上报", "年报统计", "异常预警", "可视化分析"],
          stack: ["Vue 3", "Pinia", "Vite", "iframe", "postMessage", "Element Plus"],
          summary:
            "支撑水资源数据的采集、监控、审核上报、年报统计、异常预警与可视化分析。",
          contributions: [
            "基于 Vue3、Pinia 与 Vite 搭建业务模块",
            "实现动态搜索：实时搜索、下拉联想与历史记录（Pinia 持久化）",
            "解决主页面跳转登录页时的闪屏问题",
            "接入 Sentry 错误监控",
            "以 postMessage 实现 iframe 主子应用通信与登录态同步",
            "设计接口兼容层，支撑新旧系统平滑迁移",
          ],
        },
      ],
    },
  ],
  // 六项亮点：前端两项、AI 两项、工程两项（About 区按此顺序排版）
  strengths: [
    {
      title: "多端架构",
      desc: "Taro 多端实战：把微信、支付宝、mPaaS、H5 与鸿蒙的差异收敛进一层适配，支付、登录、路由、导航、授权、缓存与生命周期等核心链路一次封装、多端复用。",
    },
    {
      title: "C 端品质",
      desc: "负责哈啰小哈换电 C 端核心链路，也做过政务热线复杂中后台：组件封装、状态管理、性能优化与异常监控，对体验与稳定性有要求。",
    },
    {
      title: "AI Agent 工作流",
      desc: "把 PRD → 方案 → AI Coding → 测试 → CR → 发布复盘做成带质量门禁的 Agent 工作流，在团队研发中落地，并开源为 reqflow。",
    },
    {
      title: "AI 应用落地",
      desc: "接入 DeepSeek 等大模型做流式问答与内容流水线：以知识约束防止编造，解析 SSE，在无 Key 或上游失败时自动降级。做的是能上线的 AI 功能。",
    },
    {
      title: "全栈闭环",
      desc: "前端 React / Next.js / Taro，后端 Node.js / Hono / Spring Boot；接口契约、参数校验、限流、数据库与部署，一个人完整闭环。",
    },
    {
      title: "工程质量",
      desc: "测试即验收、CI/CD、Git Hook 硬卡口、Server-Timing 可观测与 ECS 运维：先有验证，再说完成。",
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

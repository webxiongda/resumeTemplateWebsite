/**
 * 全站唯一数据源。所有 section 组件从此对象渲染，禁止把内容写死在 JSX 里。
 * 文案原则：只重组表达，不虚构简历里没有的数字、职级与经历。
 */
export const resume = {
  profile: {
    name: "熊阔彪",
    titles: ["AI Agent 开发工程师", "FDE · AI 交付工程师", "全栈 · 端到端交付"],
    phone: "17671724747",
    email: "17671724747@163.com",
    location: "武汉",
    education:
      "武汉大学珞珈学院 · 计算机科学与技术 · 统招全日制本科 · 2016.09–2020.06",
    yearsOfExperience: "8 年+",
    objective: "AI Agent 开发 / FDE（AI 交付工程师）",
    /**
     * 三个关键词：全站叙事骨架，Hero 首屏亮出、关于区逐词展开、页脚回扣主题。
     * strengths[].keyword 必须与这里的 word 一一对应（单测校验）。
     */
    keywords: [
      { word: "体系化", thesis: "把零散工具沉淀成系统" },
      { word: "端到端", thesis: "从界面到上线，一人闭环" },
      { word: "可交付", thesis: "贴现场落地，验收复盘" },
    ],
    // Hero 区的一句话标语
    tagline:
      "八年工程底子，近两年把 AI Agent 做成可部署、可验收、可交付的能力。",
    summary:
      "AI Agent 开发工程师 / FDE（AI 交付工程师），8 年+ 研发经验。近两年专注 Agent 工程与交付：在哈啰推动 AI + Agent 研发工作流落地，把 PRD 分析、技术方案、任务拆解、AI Coding、测试补全、CR 报告到发布复盘串成有模板、有 CR 机制的链路；自建一键复刻的 AI 开发机（OpenCode + Orca + Magpie + 68 Skills + 18 子代理 + 6 MCP），bootstrap 支持 dry-run、幂等、备份与卸载，verify / selftest 做验收，配套 14 章文档、7 天上手计划与排错手册。以 FDE 的方式交付：贴业务现场拆问题，把方案落到真实的机器、账号与流程里，再培训、验收、复盘。工程底子来自八年全栈与多端交付：Node.js（Next.js Route Handlers、Hono）与 Java Spring Boot，接口契约、参数校验、限流降级、Prisma / MySQL、Nginx + PM2 + 阿里云 ECS；前端 React / TypeScript / Taro 是端侧能力，不是主岗位。本站的流式 AI 问答也出自他手。",
    /** 关于区逐行速览；**…** 在页面上渲染为加粗（见 RichText） */
    summaryPoints: [
      "**定位**：AI Agent 开发工程师 / FDE（AI 交付工程师），**8 年+** 研发经验，近两年专注 **Agent 工程与交付**。",
      "**哈啰 · AI + Agent 研发工作流**：把 **PRD 分析 → 技术方案 → 任务拆解 → AI Coding → 测试补全 → CR 报告 → 发布复盘**串成一条链路，有模板、有 CR 机制。",
      "**自建 AI 开发机**：**OpenCode + Orca + Magpie + 68 Skills + 18 子代理 + 6 MCP**，一键复刻。",
      "**安装与验收**：bootstrap 支持 **dry-run、幂等、备份与卸载**；verify / selftest 做验收；配套 **14 章文档、7 天上手计划与排错手册**。",
      "**FDE 式交付**：贴业务现场拆问题，把方案落到**真实机器、账号与流程**，再培训、验收、复盘。",
      "**工程底子**：**Node.js（Next.js Route Handlers、Hono）与 Java Spring Boot**；接口契约、参数校验、限流降级、**Prisma / MySQL**、**Nginx + PM2 + 阿里云 ECS**。",
      "**端侧能力**：**React / TypeScript / Taro** 是八年全栈底子，**不是主岗位**；**本站的流式 AI 问答**也出自他手。",
    ],
  },
  // 技能矩阵：AI 工程为主、后端与数据为辅、端侧工程垫底（顺序被测试与 AI 提示词依赖，改 key 需同步组件与测试）
  skills: {
    "AI Agent 工程": [
      "Agent 工作流",
      "任务编排与部署",
      "多智能体分工",
      "MCP",
      "Agent Skills",
      "全局规则（AGENTS.md）",
      "Prompt 工程",
      "知识约束防幻觉",
      "SSE 流式输出",
    ],
    "AI 工具链": [
      "Claude Code",
      "Codex",
      "DeepSeek / OpenAI 兼容 API",
      "OpenCode / Kiro",
      "Orca",
      "Magpie",
      "Superpowers",
      "CodeGraph",
      "Cursor",
    ],
    后端与集成: [
      "Node.js",
      "Next.js Route Handlers",
      "Hono",
      "Java",
      "Spring Boot",
      "RESTful 接口设计",
      "接口契约",
      "zod 参数校验",
      "限流与降级",
      "JWT 与权限",
    ],
    "数据与 DevOps": [
      "Prisma",
      "SQLite",
      "MySQL",
      "Nginx",
      "PM2",
      "阿里云 ECS",
      "GitHub Actions",
      "GitLab CI",
      "node:test / JUnit",
      "Server-Timing 可观测",
    ],
    端侧工程: [
      "React 19",
      "Next.js 16",
      "TypeScript",
      "Vue 3",
      "Taro",
      "微信 / 支付宝 / mPaaS 小程序",
      "鸿蒙 App",
      "Tailwind CSS",
    ],
  },
  // 经历时间轴（新 → 旧）
  experience: [
    {
      company: "哈啰出行",
      role: "资深前端开发工程师",
      period: "2025.06 – 至今",
      focus:
        "负责**小哈换电 C 端核心链路**的**端到端交付与多端架构**；在团队推动 **AI + Agent 研发工作流**落地，并与后端共建**接口契约**。",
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
            "一套代码同时运行在**微信小程序、支付宝小程序、mPaaS 小程序、H5 与鸿蒙 App 五端**。\n五端在 **API 能力、支付、路由、导航栏、TabBar、授权与生命周期**上各有差异。\n通过一层**统一的多端适配层**收敛在底层，**业务代码只写一次**。",
          contributions: [
            "负责扫码换电、下单支付、套餐购买、站点查询、用户权益、订单管理与异常反馈等核心链路的交付与迭代，一套代码覆盖五端",
            "与后端对齐支付回调、订单状态流转与错误码契约，前后端共用状态枚举，减少联调返工",
            "支付链路统一封装：微信、支付宝、App 内与 H5 支付的调起、回调、状态查询与异常兜底",
            "把端侧差异收敛在统一适配层：API 能力、路由、导航栏、TabBar、授权与生命周期，业务只维护一份实现",
            "从分包、组件懒加载、接口合并、数据缓存与骨架屏入手优化性能",
            "以日志、埋点与异常监控定位线上问题，补齐兜底、重试与降级策略",
            "沉淀支付、登录、授权、弹窗、埋点、端能力判断等通用 Hooks 与组件，供各业务模块复用",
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
            "在团队推动 **AI 辅助研发**，把 **PRD 分析、技术方案、任务拆解、AI Coding、测试补全、CR 报告到发布复盘**串成一条**完整链路**。\n沉淀为**可复用的模板与机制**，让 AI 按团队方式干活，而不是一次性聊天。",
          contributions: [
            "梳理 AI 辅助研发流程，落地为 PRD 分析、技术方案与任务拆解三套可执行模板",
            "以 Claude Code、Codex、DeepSeek 参与代码生成、组件封装、重构与问题排查",
            "引入 Superpowers 与 CodeGraph，为 AI 补齐结构索引、依赖与调用链等项目上下文",
            "推动 AI 生成测试用例，覆盖主流程、异常、边界、多端差异、支付失败、弱网与权限场景",
            "建立 CR 报告机制：按分支对比，总结变更点、影响范围、风险点与遗漏项",
            "把工作流延伸到接口两侧：AI 依据接口文档生成请求层、Mock 与联调用例，前后端变更一并进入 CR",
            "把模板、规则与验收方式沉淀成团队可复用的做法，新人按同一套流程上手",
          ],
        },
      ],
    },
    {
      company: "吉奥时空股份有限公司",
      role: "高级前端开发工程师",
      period: "2022.07 – 2025.06",
      focus:
        "负责**武汉市民热线后台管理系统**与**市民端多端平台**的交付，从**接口契约、权限模型到页面实现**端到端负责，服务政府部门、区级单位、委办局与街道办。",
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
            "面向**政府部门、区级单位、委办局与街道办**的政务热线平台。\n覆盖**工单全生命周期、办件派发、话务、统计分析与考核评价**。",
          contributions: [
            "负责工单创建、流转、派发、处理、反馈、评价到考核的全流程模块交付",
            "与 Java 后端共同设计工单状态流转接口与权限字段，前端按角色渲染操作项",
            "封装表格查询、弹窗表单、状态流转、权限、CRUD 等通用业务组件与 Hooks",
            "从组件拆分、状态粒度与 useSelector 比较方式入手优化 React 渲染性能",
            "大数据量列表结合 React 18 并发特性优化交互响应",
            "接入前端异常监控与企业微信告警，缩短问题发现与定位的链路",
            "以 GitLab CI / GitHub Actions 自动构建部署，配合 ESLint、Prettier 与 Git Hook 统一规范",
          ],
        },
        {
          name: "武汉市民热线多端移动平台",
          flow: ["实名授权", "诉求上报", "办件追踪", "评价反馈", "工单处理", "数据查询", "政务资讯"],
          stack: ["Taro", "React", "Redux Toolkit", "H5", "微信小程序", "JWT", "CDN"],
          summary:
            "基于 **Taro** 构建的**市民端多端移动平台**，一套代码覆盖 **H5 与微信小程序**。\n承载**诉求上报、办件追踪、评价反馈与政务资讯**，让市民随时随地办理诉求。",
          contributions: [
            "封装统一请求中间层：Token 注入、错误码映射、登录态失效自动重定向与请求重试",
            "搭建微信授权登录、实名认证与 JWT 权限控制体系",
            "实现表单离线缓存，弱网或中断时不丢失用户输入",
            "打通多媒体上传（小程序原生 API + 后端 CDN），兼容多端文件选择与上传差异",
            "采用 Taro 多端架构，一套代码同时输出 H5 与微信小程序，统一 UI 与交互逻辑",
            "通过分包策略、资源压缩与按需引入控制小程序主包体积",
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
        "参与**水利数据平台与年报系统**建设，负责**数据采集、审核上报、可视化**等业务模块与系统集成。",
      highlight: false,
      projects: [
        {
          name: "水利开发后台与年报系统",
          flow: ["数据采集", "数据监控", "审核上报", "年报统计", "异常预警", "可视化分析"],
          stack: ["Vue 3", "Pinia", "Vite", "iframe", "postMessage", "Element Plus"],
          summary:
            "支撑**水资源数据**的**采集、监控、审核上报、年报统计、异常预警与可视化分析**。",
          contributions: [
            "承接数据采集、监控、审核上报、年报统计与异常预警等业务模块的交付",
            "设计接口兼容层，支撑新旧系统平滑迁移，存量页面不改动即可切换",
            "以 postMessage 实现 iframe 主子应用通信与登录态同步",
            "接入 Sentry 错误监控，统一上报与归因前端异常",
            "实现动态搜索：实时搜索、下拉联想与历史记录（Pinia 持久化）",
            "解决主页面跳转登录页时的闪屏问题",
          ],
        },
      ],
    },
  ],
  // 六项亮点按三个关键词分组（2+2+2），顺序被 About 分组与测试依赖：
  // 体系化 → AI Agent 工作流 / AI Agent 任务部署；端到端 → 全栈闭环 / AI 能力上线；可交付 → FDE 式交付 / 工程质量
  strengths: [
    {
      keyword: "体系化",
      title: "AI Agent 工作流",
      desc: "在团队推动 **AI + Agent 研发工作流**：**PRD 分析 → 技术方案 → 任务拆解 → AI Coding → 测试补全 → CR 报告 → 发布复盘**，每一步都有可执行的模板与机制，AI 按团队方式干活，而不是一次性聊天。",
    },
    {
      keyword: "体系化",
      title: "AI Agent 任务部署",
      desc: "**环境**：OpenCode + Orca + Magpie 模型网关\n**能力装填**：68 Skills + 18 子代理 + 6 MCP\n**一键复刻**：bootstrap 支持 dry-run、幂等、备份与卸载\n**验收**：verify / selftest\n**文档**：14 章文档 + 7 天上手计划 + 排错手册\n**结果**：环境一致、行为一致、验收一致",
    },
    {
      keyword: "端到端",
      title: "全栈闭环",
      desc: "后端 **Node.js / Hono / Spring Boot**，接口契约、参数校验、限流、**Prisma 数据库**与 **ECS 部署**；前端 **React / Next.js / Taro** 与多端是八年的工程底子，**不当作主岗位**。",
    },
    {
      keyword: "端到端",
      title: "AI 能力上线",
      desc: "本站的 AI 问答就是一例：接入 **DeepSeek 流式输出**，以**简历为唯一知识来源**防止编造，只透传最终答案，**无 Key 或上游失败时自动降级**。做的是能上线的 AI 功能。",
    },
    {
      keyword: "可交付",
      title: "FDE 式交付",
      desc: "贴业务现场拆问题，把需求翻译成**可部署的方案**：**环境、账号、流程**一起落地，做**上手培训、验收与复盘**，交付后跟到真正用起来。",
    },
    {
      keyword: "可交付",
      title: "工程质量",
      desc: "**测试即验收**、**CI/CD**、**ESLint 与 Git Hook 规范**、**Server-Timing 可观测**与 **ECS 部署运维**：先有验证，再说完成。",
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

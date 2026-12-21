/**
 * 全站唯一数据源。所有 section 组件从此对象渲染，禁止把内容写死在 JSX 里。
 * 文案原则：只重组表达，不虚构简历里没有的数字、职级与经历。
 * 页面结构（2026-12-22 起）：首屏 → 项目 → 联系。项目按「痛点 / 难点 / 亮点」三段写，只收有难度的；
 * skills 与 experience[].focus 不再单列成区块，仍供 JSON-LD、终端命令与 AI 提示词使用。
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
     * 三个关键词：首屏亮出、每个项目标出它印证哪个词、页脚回扣主题。
     * projects[].keyword 必须是这里的某个 word，且每个词至少有一个项目印证（单测校验）。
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
      "AI Agent 开发工程师 / FDE（AI 交付工程师），8 年+ 研发经验。近两年专注 Agent 工程与交付：在哈啰推动 AI + Agent 研发工作流落地，把 PRD 分析、技术方案、任务拆解、AI Coding、测试补全、CR 报告到发布复盘串成有模板、有 CR 机制的链路；自建一键复刻的 AI 开发机（OpenCode + Orca + Magpie + 68 Skills + 18 子代理 + 6 MCP），bootstrap 支持 dry-run、幂等、备份与卸载，verify / selftest 做验收，配套 14 章文档、7 天上手计划与排错手册。以 FDE 的方式交付：贴业务现场拆问题，把方案落到真实的机器、账号与流程里，再培训、验收、复盘。工程底子来自八年全栈与多端交付：Node.js（Next.js Route Handlers、Hono）与 Java Spring Boot，接口契约、参数校验、限流降级、Prisma / MySQL、Nginx + PM2 + 阿里云 ECS；前端 React / TypeScript / Taro 是端侧能力，不是主岗位。",
  },
  // 技能矩阵：AI 工程为主、后端与数据为辅、端侧工程垫底。页面不再单列，供 JSON-LD、终端 skills 与 AI 提示词使用（顺序被测试依赖）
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
  // 经历（新 → 旧）：页面上只在首屏名片列出，项目各自写明所属公司
  experience: [
    {
      company: "哈啰出行",
      role: "资深前端开发工程师",
      period: "2025.06 – 至今",
      focus:
        "负责**小哈换电 C 端核心链路**的**端到端交付与多端架构**；在团队推动 **AI + Agent 研发工作流**落地，并与后端共建**接口契约**。",
      highlight: true, // 现任
    },
    {
      company: "吉奥时空股份有限公司",
      role: "高级前端开发工程师",
      period: "2022.07 – 2025.06",
      focus:
        "负责**武汉市民热线后台管理系统**与**市民端多端平台**的交付，从**接口契约、权限模型到页面实现**端到端负责，服务政府部门、区级单位、委办局与街道办。",
      highlight: false,
    },
    {
      company: "东深智水科技（深圳）股份有限公司",
      role: "前端开发工程师",
      period: "2020.03 – 2022.07",
      focus:
        "参与**水利数据平台与年报系统**建设，负责**数据采集、审核上报、可视化**等业务模块与系统集成。",
      highlight: false,
    },
  ],
  /**
   * 代表项目：按对目标岗位的价值排序（AI Agent 在前），只收有难度的。
   * 每个项目三段：pain 痛点（一句话）、challenges 难点（2–3 条）、highlights 亮点（2–4 条，带加粗）。
   * org 是 experience 里的公司名，个人项目写「个人项目」；link 只给可公开核验的地址，没有就是 null。
   */
  projects: [
    {
      name: "AI + Agent 研发工作流落地",
      org: "哈啰出行",
      period: "2025.06 – 至今",
      keyword: "体系化",
      summary:
        "在团队推动 **AI 辅助研发**：把 PRD 到发布复盘串成一条**有模板、有 CR 机制**的链路，让 AI 按团队的方式干活。",
      pain: "AI 只停留在个人的一次性聊天：各用各的、没有统一流程，做过的经验沉淀不下来，团队也没法复用。",
      challenges: [
        "隐性的研发流程要拆成 AI 能照着执行的**模板**，每一步还要有验收方式",
        "AI 不了解项目：缺**结构索引、依赖与调用链**，生成的代码容易脱离上下文",
        "多端差异、支付失败、弱网与权限这类场景**靠人工很难测全**，AI 的改动也难把关",
      ],
      highlights: [
        "**七步链路**：PRD 分析 → 技术方案 → 任务拆解 → AI Coding → 测试补全 → CR 报告 → 发布复盘，前三步落成可执行模板",
        "**补齐上下文**：引入 Superpowers 与 CodeGraph，给 AI 提供结构索引、依赖与调用链",
        "**测试与 CR 兜底**：AI 生成用例覆盖主流程、异常、边界、多端差异、支付失败、弱网与权限；CR 报告按分支对比，列出变更点、影响范围、风险点与遗漏项",
        "**团队可复用**：延伸到接口两侧，依据接口文档生成请求层、Mock 与联调用例；模板、规则与验收方式沉淀下来，新人按同一套流程上手",
      ],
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
      link: null,
    },
    {
      name: "一键复刻的 AI Agent 开发机",
      org: "个人项目",
      period: "2026 – 至今",
      keyword: "可交付",
      summary:
        "把 Agent 运行时、规则、Skills、子代理、MCP 与模型网关装成**一套 AI 开发环境**，新机器**一条命令**就能开工。",
      pain: "换一台电脑、换一个 Agent，就要把规则、Skills 和 MCP 重配一遍；每个人装的不一样，Agent 的行为和产出也不一样。",
      challenges: [
        "安装脚本要敢在真机上反复跑：**能预演、能重复执行、改坏了能回退**",
        "多个 Agent 要共用**同一份规则与 Skills**，不能各写一份、各自漂移",
        "「装好了、行为也对」要能**自动验收**，不能靠肉眼看",
      ],
      highlights: [
        "**一键复刻**：OpenCode V2 + Orca + Magpie 模型网关 + **68 Skills + 18 子代理 + 6 MCP**；bootstrap 支持 **dry-run、幂等、备份与卸载**",
        "**一份规则多 Agent 共享**：统一 AGENTS.md 约束 Agent 行为、Skills 沉淀可复用能力，各 Agent 软链到同一份源；Orca 用 worktree 隔离并行任务",
        "**验收自动化**：verify 做四层健康检查，selftest 跑正例与反例，在临时 HOME 里端到端验收安装、幂等与卸载，CI 跑 shellcheck 与 selftest",
        "**交给别人也能用**：配套分章指南、上手计划与排错手册，做到环境一致、行为一致、验收一致",
      ],
      stack: [
        "OpenCode V2",
        "Orca",
        "Magpie",
        "MCP",
        "Agent Skills",
        "AGENTS.md",
        "Bash",
        "GitHub Actions",
      ],
      link: "https://github.com/webxiongda/ai-workstation",
    },
    {
      name: "小哈换电 C 端多端合一业务",
      org: "哈啰出行",
      period: "2025.06 – 至今",
      keyword: "端到端",
      summary:
        "扫码换电、下单支付、套餐权益、站点与订单等核心链路，**一套代码**跑在**微信小程序、支付宝小程序、mPaaS 小程序、H5 与鸿蒙 App 五端**。",
      pain: "同一套业务要同时上五端：分开写就是五份代码、五份维护，五端的行为还容易不一致。",
      challenges: [
        "五端在 **API 能力、支付、路由、导航栏、TabBar、授权与生命周期**上各不相同，鸿蒙容器的返回行为也有差异",
        "支付链路每端都不同：**调起、回调、状态查询与异常兜底**都要覆盖到",
        "支付回调、订单状态流转与错误码要和后端**口径一致**，否则联调反复返工",
      ],
      highlights: [
        "**统一多端适配层**：端差异收敛在底层，**业务代码只写一次**；支付、登录、授权、埋点、端能力判断沉淀为通用 Hooks 与组件",
        "**支付统一封装**：微信、支付宝、App 内与 H5 支付走同一套调起、回调、状态查询与兜底流程",
        "**契约先行**：与后端对齐回调、状态流转与错误码，前后端**共用状态枚举**，减少联调返工",
        "**线上稳定**：分包、懒加载、接口合并、缓存与骨架屏优化性能；日志、埋点与异常监控定位问题，补齐兜底、重试与降级",
      ],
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
      link: null,
    },
    {
      name: "武汉市民热线平台（后台管理 + 市民端）",
      org: "吉奥时空股份有限公司",
      period: "2022.07 – 2025.06",
      keyword: "端到端",
      summary:
        "面向**政府部门、区级单位、委办局与街道办**的政务热线：后台覆盖**工单全生命周期、派发、话务、统计与考核**；市民端基于 Taro，一套代码输出 **H5 与微信小程序**。",
      pain: "一张工单要经过创建、流转、派发、处理、反馈、评价到考核，跨多级单位、多种角色；市民端要让人随时随地提交和跟进诉求。",
      challenges: [
        "多级单位、多角色的**权限模型与工单状态流转**，前后端要同一套口径",
        "**大数据量列表**下的渲染与交互响应",
        "市民端在**弱网或中断**时不能丢输入，H5 与小程序的**文件选择与上传**也各不相同",
      ],
      highlights: [
        "**状态与权限共建**：与 Java 后端共同设计工单状态流转接口与权限字段，前端按角色渲染操作项",
        "**大列表提速**：从组件拆分、状态粒度与 useSelector 比较方式入手，结合 React 18 并发特性保持交互流畅",
        "**弱网不丢数据**：表单离线缓存；统一请求层负责 Token 注入、错误码映射、登录态失效重定向与重试",
        "**问题早发现**：前端异常监控接入企业微信告警；GitLab CI 自动构建部署",
      ],
      stack: [
        "React 18",
        "Redux Toolkit",
        "Ant Design",
        "Taro",
        "H5",
        "微信小程序",
        "JWT",
        "GitLab CI",
      ],
      link: null,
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
export type Project = Resume["projects"][number];

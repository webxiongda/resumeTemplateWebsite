/**
 * 全站唯一数据源。所有 section 组件从此对象渲染，禁止把内容写死在 JSX 里。
 */
export const resume = {
  profile: {
    name: "熊阔彪",
    titles: ["高级前端开发工程师", "AI 提效型前端工程师", "全栈成长型工程师"],
    phone: "17671724747",
    email: "17671724747@163.com",
    location: "武汉",
    education:
      "武汉大学珞珈学院 · 计算机科学与技术 · 统招全日制本科 · 2016.09–2020.06",
    yearsOfExperience: "7 年+",
    github: "", // 用于 GitHub 面板，留空则隐藏该面板
    objective: "高级前端 / AI 应用型前端 / 全栈前端工程师",
    summary:
      "7 年+ 前端研发经验，主栈 React18 / TypeScript / Taro / Vue3。最近在哈啰出行负责小哈换电 C 端多端合一业务，支持微信小程序、支付宝小程序、哈啰 App mPaaS 小程序、H5、鸿蒙 App 多端运行，熟悉支付、跳转、导航栏、TabBar、授权、缓存等多端差异适配。近期重点推动 AI + Agent 辅助研发工作流，将 PRD 分析、技术方案、任务拆解、AI Coding、测试用例补全、CR 报告、发布复盘串成完整研发闭环。",
  },
  // 技能矩阵：用于 Skills 区的可视化（拓扑/雷达）
  skills: {
    前端: [
      "React18",
      "Hooks",
      "Redux Toolkit",
      "Zustand",
      "Vue3",
      "Pinia",
      "TypeScript",
      "ES6+",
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
    工程化: [
      "Webpack",
      "Vite",
      "Babel",
      "ESLint",
      "Prettier",
      "GitLab CI",
      "GitHub Actions",
      "semantic-release",
    ],
    AI提效: [
      "Claude Code",
      "Codex",
      "DeepSeek",
      "Cursor",
      "Kiro CLI",
      "Superpowers",
      "CodeGraph",
    ],
    后端基础: ["Java", "Spring Boot", "接口设计", "数据库 CRUD", "前后端联调"],
  },
  // 经历时间轴
  experience: [
    {
      company: "哈啰出行",
      role: "资深前端开发工程师",
      period: "2025.06 – 至今",
      focus: "小哈换电 C 端业务 / 多端合一 / AI 研发提效",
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
          ],
        },
        {
          name: "AI + Agent 前端研发工作流落地",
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
          ],
        },
        {
          name: "武汉市民热线移动端",
          flow: ["工单列表", "工单详情", "状态流转", "处理反馈", "数据查询"],
          stack: ["React18", "Hooks", "Redux Toolkit", "Ant Design Mobile", "H5"],
          summary: "工单系统移动端改造，实现移动办公能力。",
          contributions: [
            "工单列表/详情/状态流转/处理反馈/数据查询移动端开发",
            "Redux Toolkit + Immer 管理复杂状态",
            "路由懒加载、按需加载、非关键资源延迟提升首屏",
            "弱网与异常场景：重试、加载态、空状态、超时兜底",
          ],
        },
        {
          name: "武汉市民热线微信小程序",
          flow: ["实名授权", "诉求上报", "办件追踪", "评价反馈", "政务资讯"],
          stack: ["Taro", "React", "微信小程序", "JWT", "CDN"],
          summary:
            "市民端小程序：诉求上报、办件追踪、评价反馈、政务资讯、知识库。",
          contributions: [
            "表单离线缓存，弱网/中断不丢输入",
            "多媒体上传（小程序原生 API + 后端 CDN）",
            "统一请求中间层：Token、错误码、登录失效、重试",
            "主包体积优化：分包、资源压缩、按需引入",
            "微信授权登录 + 实名认证 + JWT 权限控制",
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
    {
      company: "武汉猎鹰网安",
      role: "前端开发实习生",
      period: "2019.07 – 2020.03",
      focus: "安全平台 / 前端基础开发 / 页面维护",
      highlight: false,
      projects: [
        {
          name: "内部安全平台与管理系统",
          flow: ["页面还原", "浏览器兼容", "接口联调", "异常提示", "Bug 修复"],
          stack: ["JavaScript", "HTML", "CSS"],
          summary: "基础页面/表单/列表/弹窗开发，UI 还原，接口联调，Bug 修复。",
          contributions: [
            "页面还原与浏览器兼容",
            "接口联调与异常提示",
            "建立组件化、规范、Git 协作意识",
          ],
        },
      ],
    },
  ],
  // 六大亮点（用于 About / 总结区的卡片）
  strengths: [
    {
      title: "多端合一能力",
      desc: "Taro 多端实战，处理小程序/支付宝/mPaaS/App/H5/鸿蒙差异，封装支付/登录/跳转/导航/TabBar/授权/缓存/生命周期核心链路。",
    },
    {
      title: "C 端业务经验",
      desc: "哈啰小哈换电 C 端核心链路：扫码换电、支付、订单、站点、套餐、权益、异常反馈，具备体验与稳定性意识。",
    },
    {
      title: "AI 研发提效",
      desc: "将 AI 工具落地真实研发流程：PRD 分析、技术方案、任务拆解、代码生成、测试用例、CR 报告全闭环。",
    },
    {
      title: "React 复杂项目",
      desc: "长期 React18/Hooks/RTK 开发中后台与移动端，组件封装、状态管理、性能优化、异常监控、工程化。",
    },
    {
      title: "工程化与质量意识",
      desc: "CI/CD、ESLint/Prettier/Git Hook、semantic-release、异常监控、CR 报告体系。",
    },
    {
      title: "全栈成长潜力",
      desc: "前端主导 + Java 后台基础认知 + 接口联调，向 AI 应用型全栈工程师发展。",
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

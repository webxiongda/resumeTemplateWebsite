import type { Resume } from "@/content/resume";

export const resumeEn: Resume = {
  profile: {
    name: "Xiong Kuobiao",
    titles: [
      "Senior Frontend Engineer",
      "AI Agent Engineer",
      "Multi-platform · Full-stack",
    ],
    phone: "17671724747",
    email: "17671724747@163.com",
    location: "Wuhan",
    education:
      "Wuhan University Luojia College · Computer Science and Technology · Bachelor's Degree · 2016.09–2020.06",
    yearsOfExperience: "8+ years",
    objective: "Senior Frontend Engineer / AI Agent Engineer",
    tagline:
      "For eight years I have turned complex business into stable, pleasant products. For the past two, I have been bringing LLMs and agents into real engineering workflows and production features.",
    summary:
      "Senior frontend engineer and AI agent engineer with 8+ years of experience. On the frontend I work deeply with React, TypeScript, Taro, and Vue 3; at HelloRide I own the Xiaoha Battery Swap consumer product, one codebase shipped to WeChat, Alipay, mPaaS, H5, and HarmonyOS. On the backend I use Node.js (Next.js Route Handlers, Hono) and Java Spring Boot, so I can carry a feature from page to API, data, and deployment on my own. For the past two years I have focused on AI applications and agent engineering: I drove an AI + agent engineering workflow in my team that connects PRD analysis to release retrospectives through templates and code review reports, and I built this site's streaming AI chat, grounded only in my resume and falling back automatically when the upstream fails.",
  },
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
      "WeChat Mini Program",
      "Alipay Mini Program",
      "mPaaS Mini Program",
      "H5",
      "HarmonyOS App",
    ],
    AI应用开发: [
      "Agent Workflows",
      "MCP",
      "Agent Skills",
      "Prompt Engineering",
      "Grounding against hallucination",
      "SSE Streaming",
      "DeepSeek / OpenAI-compatible APIs",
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
      "RESTful API Design",
      "zod Validation",
      "Rate Limiting & Fallbacks",
    ],
    数据与DevOps: [
      "Prisma",
      "SQLite",
      "MySQL",
      "Nginx",
      "PM2",
      "Alibaba Cloud ECS",
      "GitHub Actions",
      "GitLab CI",
      "node:test / JUnit",
    ],
  },
  experience: [
    {
      company: "HelloRide",
      role: "Senior Frontend Engineer",
      period: "2025.06 – Present",
      focus:
        "Own the core flows and multi-platform architecture of the Xiaoha Battery Swap consumer product, drive an AI + agent engineering workflow in the team, and co-design API contracts with the backend.",
      highlight: true,
      projects: [
        {
          name: "Xiaoha Battery Swap Multi-platform Consumer Product",
          flow: ["Scan & Swap", "Pay", "Orders", "Stations", "Plans & Benefits", "Issue Report"],
          stack: [
            "React 18",
            "TypeScript",
            "Taro",
            "Redux Toolkit",
            "WeChat Mini Program",
            "Alipay Mini Program",
            "mPaaS Mini Program",
            "H5",
            "HarmonyOS App",
          ],
          summary:
            "One codebase runs on WeChat Mini Program, Alipay Mini Program, the HelloRide app's mPaaS Mini Program, H5, and the HarmonyOS app. The five platforms differ in APIs, payments, routing, navigation bars, tab bars, authorization, and lifecycle; a shared adapter layer absorbs those differences so business code is written once.",
          contributions: [
            "Built and iterated on the core flows: battery-swap scanning, payments, package purchase, station search, user benefits, order management, and issue reporting",
            "Designed a Taro-based adapter layer that unifies capability detection and platform handling, keeping platform divergence at the bottom of the stack",
            "Unified the payment flow: invocation, callbacks, status checks, and fallbacks for WeChat, Alipay, in-app, and H5 payments in one implementation",
            "Unified routing and navigation: navigateTo / redirectTo / switchTab, H5 and app-container jumps, plus navigation-bar and TabBar height, safe areas, back buttons, and visibility rules",
            "Resolved compatibility issues across Mini Program, mPaaS, and HarmonyOS containers in APIs, lifecycle, and back behavior",
            "Built shared Hooks and components for payments, login, authorization, dialogs, analytics, and capability detection, reused across business modules",
            "Improved performance through code splitting, lazy components, request merging, caching, skeleton screens, and state reuse",
            "Diagnosed platform-specific issues from logs, analytics, and exception monitoring, then filled in fallback, retry, and degradation paths",
            "Aligned payment callbacks, order state transitions, and error codes with the backend, sharing state enums across both sides to cut integration rework",
          ],
        },
        {
          name: "AI + Agent Engineering Workflow",
          flow: ["PRD Analysis", "Tech Design", "Task Breakdown", "AI Coding", "Test Gen", "CR Report", "Retro"],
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
            "Drove AI-assisted development in the team, connecting PRD analysis, technical design, task breakdown, AI coding, test completion, code review reports, and release retrospectives into one chain, captured as reusable templates and practices.",
          contributions: [
            "Mapped the AI-assisted development process into three executable templates: PRD analysis, technical design, and task breakdown",
            "Used Claude Code, Codex, and DeepSeek for code generation, component design, refactoring, and debugging",
            "Introduced Superpowers and CodeGraph to give AI the project context it lacks: structure indexes, dependencies, and call graphs",
            "Drove AI-generated tests covering happy paths, exceptions, boundaries, platform differences, payment failures, weak networks, and permissions",
            "Established code review reports that compare branches and summarize changes, impact, risks, and omissions",
            "Extended the workflow to both sides of the API: AI generates the request layer, mocks, and integration cases from API docs, and frontend and backend changes enter review together",
          ],
        },
      ],
    },
    {
      company: "GeoStar",
      role: "Senior Frontend Engineer",
      period: "2022.07 – 2025.06",
      focus:
        "Owned frontend development of the Wuhan Citizen Hotline admin system and the citizen-facing multi-platform app, serving government departments, district units, commissions, and sub-district offices.",
      highlight: false,
      projects: [
        {
          name: "Wuhan Citizen Hotline Admin System",
          flow: ["Create", "Route", "Dispatch", "Handle", "Feedback", "Evaluate", "Assess"],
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
            "A hotline platform for government departments, district units, commissions, and sub-district offices, covering the full ticket lifecycle, dispatching, telephony, analytics, and performance evaluation.",
          contributions: [
            "Built the full ticket flow: creation, routing, dispatching, handling, feedback, evaluation, and assessment",
            "Created shared business components and Hooks for table queries, modal forms, state transitions, permissions, and CRUD",
            "Improved React rendering through component splitting, state granularity, and useSelector comparison strategies",
            "Applied React 18 concurrent features to keep interactions responsive on large datasets",
            "Integrated frontend exception monitoring with WeCom alerts, shortening the path from failure to diagnosis",
            "Automated builds and deployments with GitLab CI and GitHub Actions, with ESLint, Prettier, and Git Hooks enforcing conventions",
            "Designed ticket state-transition APIs and permission fields with the Java backend team, rendering actions by role on the frontend",
          ],
        },
        {
          name: "Wuhan Citizen Hotline Multi-platform Mobile App",
          flow: ["Verify", "Report", "Track", "Feedback", "Ticket Handle", "Query", "Info"],
          stack: ["Taro", "React", "Redux Toolkit", "H5", "WeChat Mini Program", "JWT", "CDN"],
          summary:
            "A citizen-facing multi-platform app built with Taro: one codebase covers H5 and WeChat Mini Program for issue reporting, case tracking, feedback, and public information, so citizens can file requests anywhere.",
          contributions: [
            "Adopted a Taro multi-platform architecture that outputs H5 and WeChat Mini Program from one codebase with unified UI and interactions",
            "Built a shared request layer: token injection, error-code mapping, auto-redirect on session expiry, and retries",
            "Implemented offline form caching so user input survives weak networks and interruptions",
            "Delivered media uploads through native Mini Program APIs and a backend CDN, handling platform differences in file selection and upload",
            "Built WeChat authorization, real-name verification, and JWT-based permission control",
            "Kept the Mini Program main package small through subpackages, compression, and on-demand imports",
            "Sped up the first screen with lazy routes, on-demand loading, and deferred non-critical resources",
            "Covered weak-network and failure cases: retries, loading states, empty states, and timeout fallbacks",
          ],
        },
      ],
    },
    {
      company: "Dongshen Smart Water Technology",
      role: "Frontend Engineer",
      period: "2020.03 – 2022.07",
      focus:
        "Built admin modules for a water-data platform and annual reporting system: data collection, monitoring, audit reporting, and visualization.",
      highlight: false,
      projects: [
        {
          name: "Water Resources Admin and Annual Reporting System",
          flow: ["Collect", "Monitor", "Audit & Report", "Stats", "Alerts", "Visualize"],
          stack: ["Vue 3", "Pinia", "Vite", "iframe", "postMessage", "Element Plus"],
          summary:
            "Supports collection, monitoring, audit reporting, annual statistics, anomaly alerts, and visual analysis of water-resource data.",
          contributions: [
            "Built business modules with Vue 3, Pinia, and Vite",
            "Implemented dynamic search with live results, suggestions, and persistent history (Pinia)",
            "Fixed the screen flash when the main page redirected to login",
            "Integrated Sentry error monitoring",
            "Used postMessage for iframe host-child communication and login-state sync",
            "Designed an API compatibility layer for a smooth migration between the old and new systems",
          ],
        },
      ],
    },
  ],
  strengths: [
    {
      title: "Multi-platform Architecture",
      desc: "Hands-on Taro across WeChat, Alipay, mPaaS, H5, and HarmonyOS: platform differences absorbed into one adapter layer, with payments, login, routing, navigation, authorization, caching, and lifecycle built once and reused everywhere.",
    },
    {
      title: "Consumer-grade Quality",
      desc: "Owner of the Xiaoha Battery Swap consumer flows, with a background in complex government admin systems: reusable components, state management, performance tuning, and monitoring, held to a high bar for experience and stability.",
    },
    {
      title: "AI Agent Workflows",
      desc: "Drove an AI + agent engineering workflow in the team: PRD analysis, technical design, task breakdown, AI coding, test completion, code review reports, and release retrospectives, each backed by executable templates and practices.",
    },
    {
      title: "Shipping AI Features",
      desc: "The AI chat on this site is one example: DeepSeek streaming grounded only in my resume, forwarding final answers only, with automatic fallbacks when the key is missing or the upstream fails. AI features that actually ship.",
    },
    {
      title: "End-to-end Delivery",
      desc: "React, Next.js, and Taro on the frontend; Node.js, Hono, and Spring Boot on the backend. API contracts, validation, rate limiting, databases, and deployment, carried end to end by one person.",
    },
    {
      title: "Engineering Rigor",
      desc: "Tests as acceptance, CI/CD, ESLint and Git Hook conventions, Server-Timing observability, and ECS deployment and operations. Verified first, called done second.",
    },
  ],
};

import type { Resume } from "@/content/resume";

export const resumeEn: Resume = {
  profile: {
    name: "Xiong Kuobiao",
    titles: [
      "AI Agent Engineer",
      "Forward Deployed Engineer",
      "Full-stack · End-to-end Delivery",
    ],
    phone: "17671724747",
    email: "17671724747@163.com",
    location: "Wuhan",
    education:
      "Wuhan University Luojia College · Computer Science and Technology · Bachelor's Degree · 2016.09–2020.06",
    yearsOfExperience: "8+ years",
    objective: "AI Agent Engineer / Forward Deployed Engineer (FDE)",
    keywords: [
      {
        word: "Systematic",
        thesis: "Tools into reproducible systems",
      },
      {
        word: "End-to-End",
        thesis: "UI to production, one owner",
      },
      {
        word: "Ship-ready",
        thesis: "On-site, verified, reviewed",
      },
    ],
    tagline:
      "Eight years of engineering fundamentals; the last two spent turning AI agents into something that can be deployed, verified, and handed over.",
    summary:
      "AI agent engineer and forward deployed engineer with 8+ years of experience. For the past two years I have focused on agent engineering and delivery: at HelloRide I drove an AI + agent engineering workflow that connects PRD analysis, technical design, task breakdown, AI coding, test completion, code review reports, and release retrospectives into one chain with templates and review practices; I also built a one-command AI workstation that can be replicated from scratch (OpenCode + Orca + Magpie + 68 skills + 18 subagents + 6 MCP), with dry-run, idempotent installs, backups, uninstall, verification through verify and selftest, 14 chapters of documentation, a seven-day onboarding plan, and a troubleshooting handbook. I work the way an FDE does: sit with the business, break the problem down, land the solution on real machines, accounts, and processes, then train, verify, and review. The engineering foundation comes from eight years of full-stack and multi-platform delivery: Node.js (Next.js Route Handlers, Hono) and Java Spring Boot, API contracts, validation, rate limiting and fallbacks, Prisma / MySQL, Nginx + PM2 + Alibaba Cloud ECS. Frontend work in React, TypeScript, and Taro is a delivery capability, no longer the main role. The streaming AI chat on this site is also my work.",
    summaryPoints: [
      "**Positioning**: AI Agent Engineer / Forward Deployed Engineer (FDE) with **8+ years** in engineering and the last two years focused on **agent engineering and delivery**.",
      "**HelloRide · AI + agent engineering workflow**: connected **PRD analysis → technical design → task breakdown → AI coding → test completion → code review reports → release retrospectives** into one chain with templates and review practices.",
      "**Self-built AI workstation**: **OpenCode + Orca + Magpie + 68 skills + 18 subagents + 6 MCP**, replicable with one command.",
      "**Install and acceptance**: bootstrap supports **dry runs, idempotent installs, backups, and uninstall**; verify and selftest handle acceptance; **14 chapters, a seven-day onboarding plan, and a troubleshooting handbook**.",
      "**FDE delivery**: sit with the business, break the problem down, land the solution on **real machines, accounts, and processes**, then train, verify, and review.",
      "**Engineering foundation**: **Node.js (Next.js Route Handlers, Hono) and Java Spring Boot**; API contracts, validation, rate limiting and fallbacks, **Prisma / MySQL**, **Nginx + PM2 + Alibaba Cloud ECS**.",
      "**Delivery-side frontend**: **React, TypeScript, and Taro** come from eight years of full-stack work and are **not the main role**; the **streaming AI chat on this site** is also my work.",
    ],
  },
  skills: {
    "AI Agent 工程": [
      "Agent Workflows",
      "Task Orchestration & Deployment",
      "Multi-agent Division of Labor",
      "MCP",
      "Agent Skills",
      "Global Rules (AGENTS.md)",
      "Prompt Engineering",
      "Grounding against Hallucination",
      "SSE Streaming",
    ],
    "AI 工具链": [
      "Claude Code",
      "Codex",
      "DeepSeek / OpenAI-compatible APIs",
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
      "RESTful API Design",
      "API Contracts",
      "zod Validation",
      "Rate Limiting & Fallbacks",
      "JWT & Permissions",
    ],
    "数据与 DevOps": [
      "Prisma",
      "SQLite",
      "MySQL",
      "Nginx",
      "PM2",
      "Alibaba Cloud ECS",
      "GitHub Actions",
      "GitLab CI",
      "node:test / JUnit",
      "Server-Timing Observability",
    ],
    端侧工程: [
      "React 19",
      "Next.js 16",
      "TypeScript",
      "Vue 3",
      "Taro",
      "WeChat / Alipay / mPaaS Mini Program",
      "HarmonyOS App",
      "Tailwind CSS",
    ],
  },
  experience: [
    {
      company: "HelloRide",
      role: "Senior Frontend Engineer",
      period: "2025.06 – Present",
      focus:
        "Own **end-to-end delivery and multi-platform architecture** for the core **Xiaoha Battery Swap consumer flows**, drive an **AI + agent engineering workflow** in the team, and co-design **API contracts** with the backend.",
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
            "One codebase runs on **WeChat Mini Program, Alipay Mini Program, the HelloRide app's mPaaS Mini Program, H5, and the HarmonyOS app**.\nThe five platforms differ in **APIs, payments, routing, navigation bars, tab bars, authorization, and lifecycle**.\nA shared **multi-platform adapter layer** absorbs those differences so **business code is written once**.",
          contributions: [
            "Delivered and iterated on the core flows: battery-swap scanning, payments, package purchase, station search, user benefits, order management, and issue reporting, with one codebase covering five platforms",
            "Aligned payment callbacks, order state transitions, and error codes with the backend, sharing state enums across both sides to cut integration rework",
            "Unified the payment flow: invocation, callbacks, status checks, and fallbacks for WeChat, Alipay, in-app, and H5 payments",
            "Kept platform differences in one adapter layer: API capabilities, routing, navigation bars, tab bars, authorization, and lifecycle, so the business keeps a single implementation",
            "Improved performance through code splitting, lazy components, request merging, caching, and skeleton screens",
            "Diagnosed production issues from logs, analytics, and exception monitoring, then filled in fallback, retry, and degradation paths",
            "Built shared Hooks and components for payments, login, authorization, dialogs, analytics, and capability detection, reused across business modules",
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
            "Drove **AI-assisted development** in the team, connecting **PRD analysis, technical design, task breakdown, AI coding, test completion, code review reports, and release retrospectives** into one **complete chain**.\nCaptured it as **reusable templates and practices**, so agents work the team's way instead of one-off chats.",
          contributions: [
            "Mapped the AI-assisted development process into three executable templates: PRD analysis, technical design, and task breakdown",
            "Used Claude Code, Codex, and DeepSeek for code generation, component design, refactoring, and debugging",
            "Introduced Superpowers and CodeGraph to give AI the project context it lacks: structure indexes, dependencies, and call graphs",
            "Drove AI-generated tests covering happy paths, exceptions, boundaries, platform differences, payment failures, weak networks, and permissions",
            "Established code review reports that compare branches and summarize changes, impact, risks, and omissions",
            "Extended the workflow to both sides of the API: AI generates the request layer, mocks, and integration cases from API docs, and frontend and backend changes enter review together",
            "Turned the templates, rules, and acceptance checks into a repeatable practice so new team members onboard on the same workflow",
          ],
        },
      ],
    },
    {
      company: "GeoStar",
      role: "Senior Frontend Engineer",
      period: "2022.07 – 2025.06",
      focus:
        "Owned delivery of the **Wuhan Citizen Hotline admin system** and the **citizen-facing multi-platform app**, end to end from **API contracts and permission models to implementation**, serving government departments, district units, commissions, and sub-district offices.",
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
            "A **government hotline platform** for **departments, district units, commissions, and sub-district offices**.\nCovers the **full ticket lifecycle, dispatching, telephony, analytics, and performance evaluation**.",
          contributions: [
            "Delivered the full ticket flow: creation, routing, dispatching, handling, feedback, evaluation, and assessment",
            "Designed ticket state-transition APIs and permission fields with the Java backend team, rendering actions by role on the frontend",
            "Created shared business components and Hooks for table queries, modal forms, state transitions, permissions, and CRUD",
            "Improved React rendering through component splitting, state granularity, and useSelector comparison strategies",
            "Applied React 18 concurrent features to keep interactions responsive on large datasets",
            "Integrated frontend exception monitoring with WeCom alerts, shortening the path from failure to diagnosis",
            "Automated builds and deployments with GitLab CI and GitHub Actions, with ESLint, Prettier, and Git Hooks enforcing conventions",
          ],
        },
        {
          name: "Wuhan Citizen Hotline Multi-platform Mobile App",
          flow: ["Verify", "Report", "Track", "Feedback", "Ticket Handle", "Query", "Info"],
          stack: ["Taro", "React", "Redux Toolkit", "H5", "WeChat Mini Program", "JWT", "CDN"],
          summary:
            "A **citizen-facing multi-platform app** built with **Taro**: one codebase covers **H5 and WeChat Mini Program**.\nIt carries **issue reporting, case tracking, feedback, and public information**, so citizens can file requests anywhere.",
          contributions: [
            "Built a shared request layer: token injection, error-code mapping, auto-redirect on session expiry, and retries",
            "Built WeChat authorization, real-name verification, and JWT-based permission control",
            "Implemented offline form caching so user input survives weak networks and interruptions",
            "Delivered media uploads through native Mini Program APIs and a backend CDN, handling platform differences in file selection and upload",
            "Adopted a Taro multi-platform architecture that outputs H5 and WeChat Mini Program from one codebase with unified UI and interactions",
            "Kept the Mini Program main package small through subpackages, compression, and on-demand imports",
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
        "Built business modules and system integrations for a **water-data platform and annual reporting system**: **data collection, audit reporting, and visualization**.",
      highlight: false,
      projects: [
        {
          name: "Water Resources Admin and Annual Reporting System",
          flow: ["Collect", "Monitor", "Audit & Report", "Stats", "Alerts", "Visualize"],
          stack: ["Vue 3", "Pinia", "Vite", "iframe", "postMessage", "Element Plus"],
          summary:
            "Supports **water-resource data** across **collection, monitoring, audit reporting, annual statistics, anomaly alerts, and visual analysis**.",
          contributions: [
            "Delivered business modules for collection, monitoring, audit reporting, annual statistics, and anomaly alerts",
            "Designed an API compatibility layer so the old and new systems could migrate without touching existing pages",
            "Used postMessage for iframe host-child communication and login-state sync",
            "Integrated Sentry error monitoring with unified reporting and attribution",
            "Implemented dynamic search with live results, suggestions, and persistent history (Pinia)",
            "Fixed the screen flash when the main page redirected to login",
          ],
        },
      ],
    },
  ],
  strengths: [
    {
      keyword: "Systematic",
      title: "AI Agent Workflows",
      desc: "Drove an **AI + agent engineering workflow** in the team: **PRD analysis → technical design → task breakdown → AI coding → test completion → code review reports → release retrospectives**, each backed by executable templates and practices, so agents work the team's way instead of one-off chats.",
    },
    {
      keyword: "Systematic",
      title: "AI Agent Task Deployment",
      desc: "**Environment**: OpenCode + Orca + Magpie model gateway\n**Capabilities**: 68 skills + 18 subagents + 6 MCP\n**One-command setup**: bootstrap supports dry runs, idempotent installs, backups, and uninstall\n**Acceptance**: verify / selftest\n**Documentation**: 14 chapters + a seven-day onboarding plan + a troubleshooting handbook\n**Outcome**: consistent environment, behavior, and acceptance",
    },
    {
      keyword: "End-to-End",
      title: "End-to-end Delivery",
      desc: "Backend in **Node.js / Hono / Spring Boot**: API contracts, validation, rate limiting, **Prisma databases**, and **ECS deployment**. Frontend in **React / Next.js / Taro** with multi-platform experience is the eight-year foundation, **not the main role**.",
    },
    {
      keyword: "End-to-End",
      title: "Shipping AI Features",
      desc: "The AI chat on this site is one example: **DeepSeek streaming** grounded only in **my resume**, forwarding final answers only, with **automatic fallbacks when the key is missing or the upstream fails**. AI features that actually ship.",
    },
    {
      keyword: "Ship-ready",
      title: "FDE-style Delivery",
      desc: "Sit with the business, break the problem down, and translate it into a **deployable plan**: **machines, accounts, and processes** set up together, then **training, acceptance, and review**, following through until people actually use it.",
    },
    {
      keyword: "Ship-ready",
      title: "Engineering Rigor",
      desc: "**Tests as acceptance**, **CI/CD**, **ESLint and Git Hook conventions**, **Server-Timing observability**, and **ECS deployment and operations**. Verified first, called done second.",
    },
  ],
};

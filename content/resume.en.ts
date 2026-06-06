import type { Resume } from "@/content/resume";

export const resumeEn: Resume = {
  profile: {
    name: "Xiong Kuobiao",
    titles: [
      "Senior Frontend Engineer",
      "AI-Enhanced Frontend Engineer",
      "Full-Stack Growth Engineer",
    ],
    phone: "17671724747",
    email: "17671724747@163.com",
    location: "Wuhan",
    education:
      "Wuhan University Luojia College · Computer Science and Technology · Bachelor's Degree · 2016.09–2020.06",
    yearsOfExperience: "7+ years",
    github: "",
    objective:
      "Senior Frontend Engineer / AI Application Frontend Engineer / Full-Stack Frontend Engineer",
    summary:
      "7+ years of frontend engineering experience with React 18, TypeScript, Taro, and Vue 3. At HelloRide, I work on the multi-platform consumer experience for Xiaoha Battery Swap across WeChat Mini Program, Alipay Mini Program, HelloRide App mPaaS Mini Program, H5, and HarmonyOS App. I specialize in platform adapters for payments, routing, navigation bars, tab bars, authorization, and caching. Recently, I have been building an AI + Agent-assisted development workflow covering PRD analysis, technical design, task breakdown, AI coding, test completion, code review reports, and release retrospectives.",
  },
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
      "WeChat Mini Program",
      "Alipay Mini Program",
      "mPaaS Mini Program",
      "H5",
      "HarmonyOS App",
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
    后端基础: [
      "Java",
      "Spring Boot",
      "API Design",
      "Database CRUD",
      "Frontend-Backend Integration",
    ],
  },
  experience: [
    {
      company: "HelloRide",
      role: "Senior Frontend Engineer",
      period: "2025.06 – Present",
      focus:
        "Xiaoha Battery Swap Consumer Product / Multi-platform Architecture / AI Engineering Efficiency",
      highlight: true,
      projects: [
        {
          name: "Xiaoha Battery Swap Multi-platform Consumer Product",
          flow: ["Scan & Swap", "Pay", "Orders", "Stations", "Plans & Benefits", "Issue Report"],
          stack: [
            "React18",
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
            "One codebase runs across WeChat Mini Program, Alipay Mini Program, HelloRide App mPaaS Mini Program, H5, and HarmonyOS App. A shared adapter layer handles differences in APIs, payments, routing, navigation bars, tab bars, authorization, and lifecycle behavior.",
          contributions: [
            "Built core flows including battery-swap scanning, payments, package purchase, station search, user benefits, order management, and issue reporting",
            "Built Taro-based multi-platform adapters to normalize platform differences",
            "Unified WeChat, Alipay, in-app, and H5 payment flows with callbacks, status checks, and error fallbacks",
            "Unified navigateTo, redirectTo, switchTab, H5, and app-container routing",
            "Standardized navigation bar and TabBar behavior, including height, safe areas, back buttons, and visibility rules",
            "Handled compatibility across Mini Program, mPaaS, and HarmonyOS containers",
            "Created reusable Hooks and components for payments, login, authorization, dialogs, analytics, and capability detection",
            "Improved performance through code splitting, lazy loading, request merging, caching, skeleton screens, and state reuse",
            "Used logs, analytics, and exception monitoring to diagnose platform-specific issues and strengthen fallback behavior",
          ],
        },
        {
          name: "AI + Agent Frontend Engineering Workflow",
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
            "Promoted an AI-assisted engineering workflow covering PRD analysis, technical design, task breakdown, AI coding, test completion, code review reports, and release retrospectives.",
          contributions: [
            "Turned the AI-assisted engineering process into executable templates",
            "Used Claude Code, Codex, and DeepSeek for code generation, component design, refactoring, and debugging",
            "Used Superpowers and CodeGraph to improve project-context understanding through indexes, dependencies, and call graphs",
            "Created templates for PRD analysis, technical designs, and task breakdowns",
            "Promoted AI-generated tests for happy paths, exceptions, boundaries, platform differences, payment failures, weak networks, and permissions",
            "Established code review reports summarizing branch changes, impact, risks, and omissions",
          ],
        },
      ],
    },
    {
      company: "GeoStar",
      role: "Senior Frontend Engineer",
      period: "2022.07 – 2025.06",
      focus: "Government Hotline Admin / Mobile Web / WeChat Mini Program",
      highlight: false,
      projects: [
        {
          name: "Wuhan Citizen Hotline Admin System",
          flow: ["Create", "Route", "Dispatch", "Handle", "Feedback", "Evaluate", "Assess"],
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
            "A case-management platform for government departments and district-level organizations, covering the full ticket lifecycle, dispatching, telephony, analytics, and evaluation.",
          contributions: [
            "Built ticket creation, routing, dispatching, handling, feedback, evaluation, and assessment flows",
            "Created reusable business components and Hooks for tables, forms, state transitions, permissions, and CRUD",
            "Improved React rendering performance through component splitting, state granularity, and useSelector comparisons",
            "Applied React 18 concurrency features to improve interactions with large datasets",
            "Integrated frontend exception monitoring and WeCom alerts",
            "Automated builds and deployments with GitLab CI, GitHub Actions, ESLint, Prettier, and Git Hooks",
          ],
        },
        {
          name: "Wuhan Citizen Hotline Mobile Web",
          flow: ["Ticket List", "Detail", "State Flow", "Feedback", "Query"],
          stack: ["React18", "Hooks", "Redux Toolkit", "Ant Design Mobile", "H5"],
          summary:
            "Adapted the ticket-management system for mobile office workflows.",
          contributions: [
            "Built mobile ticket lists, details, state transitions, feedback, and data queries",
            "Managed complex state with Redux Toolkit and Immer",
            "Improved first-screen speed with route lazy loading and delayed non-critical resources",
            "Handled weak-network and exception scenarios with retries, loading states, empty states, and timeout fallbacks",
          ],
        },
        {
          name: "Wuhan Citizen Hotline WeChat Mini Program",
          flow: ["Verify", "Report", "Track", "Feedback", "Info"],
          stack: ["Taro", "React", "WeChat Mini Program", "JWT", "CDN"],
          summary:
            "A citizen-facing Mini Program for issue reporting, case tracking, feedback, public information, and a knowledge base.",
          contributions: [
            "Added offline form caching to preserve user input during interruptions",
            "Implemented media uploads with native Mini Program APIs and a backend CDN",
            "Unified request middleware for tokens, error codes, expired sessions, and retries",
            "Reduced main-package size with subpackages, compression, and on-demand imports",
            "Implemented WeChat authorization, real-name verification, and JWT permissions",
          ],
        },
      ],
    },
    {
      company: "Dongshen Smart Water Technology",
      role: "Frontend Engineer",
      period: "2020.03 – 2022.07",
      focus: "Water Data Platform / Annual Reporting / Admin Systems",
      highlight: false,
      projects: [
        {
          name: "Water Resources Admin and Annual Reporting System",
          flow: ["Collect", "Monitor", "Audit & Report", "Stats", "Alerts", "Visualize"],
          stack: ["Vue3", "Pinia", "Vite", "iframe", "postMessage", "Element Plus"],
          summary:
            "Water-resource monitoring, annual statistics, collection, audits, reporting, anomaly alerts, and visual analysis.",
          contributions: [
            "Built business modules with Vue3, Pinia, and Vite",
            "Created a dynamic search box with live suggestions and persistent history",
            "Resolved login-page flashing during navigation",
            "Integrated Sentry error monitoring",
            "Used postMessage for iframe communication and synchronized login state",
            "Built an API compatibility layer for smooth migration between old and new systems",
          ],
        },
      ],
    },
    {
      company: "Wuhan Lieying Cybersecurity",
      role: "Frontend Engineering Intern",
      period: "2019.07 – 2020.03",
      focus: "Security Platforms / Frontend Fundamentals / Page Maintenance",
      highlight: false,
      projects: [
        {
          name: "Internal Security Platform and Admin System",
          flow: ["UI Build", "Compatibility", "API Integration", "Error Handling", "Bug Fix"],
          stack: ["JavaScript", "HTML", "CSS"],
          summary:
            "Built pages, forms, lists, dialogs, UI reproductions, API integrations, and bug fixes.",
          contributions: [
            "Implemented UI reproductions and browser compatibility",
            "Integrated APIs and exception messaging",
            "Developed component, coding-standard, and Git collaboration habits",
          ],
        },
      ],
    },
  ],
  strengths: [
    {
      title: "Multi-platform Architecture",
      desc: "Hands-on Taro experience across Mini Programs, Alipay, mPaaS, apps, H5, and HarmonyOS, with shared adapters for payments, login, routing, navigation, authorization, caching, and lifecycle behavior.",
    },
    {
      title: "Consumer Product Experience",
      desc: "Built core consumer flows for battery-swap scanning, payments, orders, stations, packages, benefits, and issue reporting with a strong focus on experience and reliability.",
    },
    {
      title: "AI Engineering Efficiency",
      desc: "Applied AI tools to real engineering workflows: PRD analysis, technical design, task breakdown, code generation, test cases, and code review reports.",
    },
    {
      title: "Complex React Applications",
      desc: "Long-term React 18, Hooks, and Redux Toolkit experience across admin and mobile applications, including reusable components, state management, performance, monitoring, and tooling.",
    },
    {
      title: "Engineering Quality",
      desc: "Experience with CI/CD, ESLint, Prettier, Git Hooks, semantic-release, exception monitoring, and code review practices.",
    },
    {
      title: "Full-Stack Growth",
      desc: "Frontend-led with Java backend fundamentals and API integration experience, growing toward AI application full-stack engineering.",
    },
  ],
};

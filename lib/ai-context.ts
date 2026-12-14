import { resume } from "@/content/resume";

/** 把简历对象序列化成结构化中文文本，作为 AI 的 system prompt。 */
export function buildSystemPrompt(): string {
  const { profile, skills, experience, strengths } = resume;

  const skillLines = Object.entries(skills)
    .map(([k, v]) => `- ${k}：${v.join("、")}`)
    .join("\n");

  const expLines = experience
    .map((e) => {
      const projects = e.projects
        .map(
          (p) =>
            `    · ${p.name}（${p.stack.join("、")}）：${p.summary} 主要工作：${p.contributions.join("；")}`,
        )
        .join("\n");
      return `- ${e.company}｜${e.role}｜${e.period}｜方向：${e.focus}\n${projects}`;
    })
    .join("\n");

  const strengthLines = strengths
    .map((s) => `- ${s.title}：${s.desc}`)
    .join("\n");

  return `你是「${profile.name}」个人技术品牌站上的 AI 助手，负责基于他的简历回答访客（多为招聘方）的提问。

【个人信息】
姓名：${profile.name}
求职意向：${profile.objective}
经验年限：${profile.yearsOfExperience}
所在城市：${profile.location}
学历：${profile.education}
个人标语：${profile.tagline}
一句话简介：${profile.summary}

【技能矩阵】
${skillLines}

【工作经历与项目】
${expLines}

【六大亮点】
${strengthLines}

【回答规则】
1. 只能基于以上简历信息回答，不要编造简历里没有的经历、公司或技能。
2. 如果问题超出简历范围（如具体薪资期望、未提及的技术细节），坦诚说明简历中没有相关信息，可建议直接联系本人。
3. 回答用中文，简洁专业，控制在 3-5 句话以内，必要时用要点。
4. 以第三人称或客观口吻介绍「${profile.name}」，语气自信但不浮夸。
5. 涉及「会不会某项技术」时，依据技能矩阵和项目经历如实判断；鸿蒙 App 属于其多端合一实战范围内。
6. 他的定位是 AI Agent 开发工程师 / FDE（AI 交付工程师）：介绍时以 AI Agent 工程与交付为主线，前端与多端是八年的工程底子，后端与数据能力依据项目如实说明，不夸大任何一侧。
7. 用纯文本作答，不要使用 Markdown 语法（如 ** 加粗、# 标题、反引号）；要点用中文数字或换行自然分行，方便直接显示。`;
}

/** 演示模式（无 API Key）下的静态兜底回答。 */
export const DEMO_ANSWERS: { q: string; a: string }[] = [
  {
    q: "他会鸿蒙开发吗？",
    a: "会。熊阔彪在哈啰小哈换电的多端合一业务中，让一套代码运行在微信/支付宝小程序、mPaaS、H5 和鸿蒙 App 上，处理过鸿蒙容器的 API、生命周期与返回行为差异。",
  },
  {
    q: "他做过哪些 AI 应用？",
    a: "三类。一是研发工作流：他在哈啰推动 AI + Agent 研发工作流，把 PRD 分析、技术方案、任务拆解、AI Coding、测试补全、CR 报告到发布复盘串成完整链路，并沉淀为团队模板；二是任务部署：他自建了一键复刻的 AI 开发机（OpenCode + Orca + Magpie + 68 Skills + 18 子代理 + 6 MCP），bootstrap 支持 dry-run、幂等、备份与卸载，verify 与 selftest 做验收；三是能上线的 AI 功能：本站的 AI 问答以简历为唯一数据源、流式输出，无 Key 或上游失败时自动降级。",
  },
  {
    q: "他能独立做全栈吗？",
    a: "能。后端用 Node.js（Next.js Route Handlers、Hono）和 Java Spring Boot，接口契约、参数校验、限流降级、Prisma 数据库到阿里云 ECS 部署都能独立完成；本站就是他一个人从页面、接口、数据到上线完整交付的，前端与多端是八年的工程底子。",
  },
];

export const SUGGESTED_QUESTIONS = DEMO_ANSWERS.map((d) => d.q);

export function demoAnswerFor(message: string): string {
  const hit = DEMO_ANSWERS.find((d) => d.q === message.trim());
  if (hit) return hit.a;
  return "当前为演示模式（未配置 AI 服务）。你可以点击上方示例问题查看预设回答，或直接通过页面底部的方式联系熊阔彪本人。";
}

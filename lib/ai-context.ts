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
5. 涉及「会不会某项技术」时，依据技能矩阵和项目经历如实判断；鸿蒙 App 属于其多端合一实战范围内。`;
}

/** 演示模式（无 API Key）下的静态兜底回答。 */
export const DEMO_ANSWERS: { q: string; a: string }[] = [
  {
    q: "他会鸿蒙开发吗？",
    a: "会。熊阔彪在哈啰小哈换电的多端合一业务中，让一套代码运行在微信/支付宝小程序、mPaaS、H5 和鸿蒙 App 上，处理过鸿蒙容器的 API、生命周期与返回行为差异。",
  },
  {
    q: "他的 AI 提效经验是什么？",
    a: "他在团队落地了 AI + Agent 研发工作流，覆盖 PRD 分析、技术方案、任务拆解、AI Coding、测试用例补全到 CR 报告的完整链路，常用 Claude Code、Codex、DeepSeek 等工具。",
  },
  {
    q: "他最擅长什么？",
    a: "多端合一与 C 端业务：基于 Taro 封装支付、登录、跳转、导航、授权、缓存等跨端核心链路，同时具备 React18 复杂中后台与移动端的性能优化和工程化经验。",
  },
];

export const SUGGESTED_QUESTIONS = DEMO_ANSWERS.map((d) => d.q);

export function demoAnswerFor(message: string): string {
  const hit = DEMO_ANSWERS.find((d) => d.q === message.trim());
  if (hit) return hit.a;
  return "当前为演示模式（未配置 AI 服务）。你可以点击上方示例问题查看预设回答，或直接通过页面底部的方式联系熊阔彪本人。";
}

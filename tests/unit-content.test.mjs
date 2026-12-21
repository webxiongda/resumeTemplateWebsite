import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resume } from "../content/resume.ts";
import { resumeEn } from "../content/resume.en.ts";
import { DEMO_ANSWERS } from "../lib/ai-context.ts";

/** 只保留结构骨架：对象 key 集合 + 数组长度与嵌套形状，忽略具体值（中英值不同）。 */
function skeleton(value) {
  if (Array.isArray(value)) return value.map(skeleton);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, skeleton(value[key])]),
    );
  }
  return "leaf";
}

/** 个人项目不挂在任何公司下，其余项目的 org 必须是 experience 里的公司 */
const PERSONAL_ORG = { zh: "个人项目", en: "Personal project" };

/**
 * 项目三段式（痛点 / 难点 / 亮点）的形状检查，返回问题列表（空数组表示合格）。
 * 难点 2–3 条、亮点 2–4 条：逼着每个项目只写最有分量的内容。
 */
function projectShapeErrors(project, { companies, personalOrg, keywords }) {
  const errors = [];
  for (const key of ["name", "org", "period", "keyword", "summary", "pain"]) {
    if (typeof project[key] !== "string" || !project[key].trim()) errors.push(`缺少 ${key}`);
  }
  if (project.org !== personalOrg && !companies.includes(project.org)) {
    errors.push(`org「${project.org}」不在履历里`);
  }
  if (!keywords.includes(project.keyword)) {
    errors.push(`关键词「${project.keyword}」不在 profile.keywords 里`);
  }
  const challenges = project.challenges ?? [];
  const highlights = project.highlights ?? [];
  if (challenges.length < 2 || challenges.length > 3) {
    errors.push(`难点应为 2–3 条，实际 ${challenges.length} 条`);
  }
  if (highlights.length < 2 || highlights.length > 4) {
    errors.push(`亮点应为 2–4 条，实际 ${highlights.length} 条`);
  }
  for (const item of [...challenges, ...highlights]) {
    if (item.includes("\n")) errors.push(`难点 / 亮点应一行一条：${item}`);
  }
  for (const item of highlights) {
    if (!/\*\*[^*]+\*\*/.test(item)) errors.push(`亮点缺少加粗重点：${item}`);
  }
  if (!Array.isArray(project.stack) || project.stack.length === 0) errors.push("缺少技术栈");
  if (project.link !== null && !/^https:\/\/\S+$/.test(project.link ?? "")) {
    errors.push(`链接只能是 null 或 https 地址：${project.link}`);
  }
  return errors;
}

/** 按语言取出形状检查需要的上下文 */
function shapeContext(data, lang) {
  return {
    companies: data.experience.map((e) => e.company),
    personalOrg: PERSONAL_ORG[lang],
    keywords: data.profile.keywords.map((k) => k.word),
  };
}

describe("content · 中文简历数据完整性", () => {
  test("顶层为 profile / skills / experience / projects", () => {
    assert.deepEqual(Object.keys(resume).sort(), [
      "experience",
      "profile",
      "projects",
      "skills",
    ]);
  });

  test("profile 关键字段非空，且已删去页面不再展示的速览", () => {
    const { profile } = resume;
    for (const key of [
      "name",
      "titles",
      "phone",
      "email",
      "location",
      "education",
      "yearsOfExperience",
      "objective",
      "keywords",
      "tagline",
      "summary",
    ]) {
      assert.ok(profile[key], `profile.${key} 为空`);
    }
    assert.equal(profile.name, "熊阔彪");
    assert.ok(profile.titles.length >= 3);
    assert.equal("summaryPoints" in profile, false, "summaryPoints 只服务于已删除的关于区");
  });

  test("三个关键词各自非空，且每个词至少有一个项目印证", () => {
    const { keywords } = resume.profile;
    assert.equal(keywords.length, 3);
    const words = keywords.map((k) => k.word);
    assert.equal(new Set(words).size, 3, "三个关键词不能重复");
    for (const k of keywords) {
      assert.ok(k.word && k.thesis, `关键词 ${k.word} 缺少论点`);
      assert.ok(
        resume.projects.some((p) => p.keyword === k.word),
        `关键词「${k.word}」没有任何项目印证`,
      );
    }
  });

  test("skills 五个分类且每类非空", () => {
    const categories = Object.keys(resume.skills);
    assert.equal(categories.length, 5);
    for (const [category, items] of Object.entries(resume.skills)) {
      assert.ok(items.length > 0, `技能分类 ${category} 为空`);
    }
  });

  test("技能按「AI 工程 · 工具链 · 后端 · 数据 · 端侧」排列（AI 提示词与终端依赖此顺序）", () => {
    assert.deepEqual(Object.keys(resume.skills), [
      "AI Agent 工程",
      "AI 工具链",
      "后端与集成",
      "数据与 DevOps",
      "端侧工程",
    ]);
  });

  test("履历三段经历结构完整，且不再内嵌项目", () => {
    assert.equal(resume.experience.length, 3);
    for (const [label, data] of [
      ["中文", resume],
      ["英文", resumeEn],
    ]) {
      for (const exp of data.experience) {
        for (const key of ["company", "role", "period", "focus"]) {
          assert.ok(exp[key], `${label}经历缺少 ${key}`);
        }
        assert.match(exp.focus, /\*\*[^*]+\*\*/, `${label}经历缺少加粗：${exp.company}`);
        assert.equal("projects" in exp, false, `${label}经历不应再内嵌项目：${exp.company}`);
      }
    }
    assert.equal(resume.experience[0].highlight, true, "第一段经历是现任");
  });

  test("项目收敛为 4 个，每个都按痛点 / 难点 / 亮点写全", () => {
    for (const [label, data, lang] of [
      ["中文", resume, "zh"],
      ["英文", resumeEn, "en"],
    ]) {
      assert.equal(data.projects.length, 4, `${label}项目数应为 4`);
      const names = data.projects.map((p) => p.name);
      assert.equal(new Set(names).size, names.length, `${label}项目名重复`);
      for (const project of data.projects) {
        assert.deepEqual(
          projectShapeErrors(project, shapeContext(data, lang)),
          [],
          `${label}项目「${project.name}」不合格`,
        );
      }
    }
  });

  test("反例：写得太散、归属不清的项目会被检出", () => {
    const bad = {
      name: "某项目",
      org: "不存在的公司",
      period: "2020",
      keyword: "勤奋",
      summary: "概述",
      pain: "",
      challenges: ["只有一条"],
      highlights: ["没有加粗 1", "2", "3", "4", "5", "6", "7"],
      stack: [],
      link: "http://example.com",
    };
    const errors = projectShapeErrors(bad, shapeContext(resume, "zh"));
    for (const expected of [
      "缺少 pain",
      "org「不存在的公司」不在履历里",
      "关键词「勤奋」不在 profile.keywords 里",
      "难点应为 2–3 条，实际 1 条",
      "亮点应为 2–4 条，实际 7 条",
      "亮点缺少加粗重点：没有加粗 1",
      "缺少技术栈",
      "链接只能是 null 或 https 地址：http://example.com",
    ]) {
      assert.ok(errors.includes(expected), `应检出：${expected}（实际：${errors.join(" | ")}）`);
    }
  });
});

describe("content · 中英双份数据一致性", () => {
  test("英文镜像与中文结构完全一致（key 集合与数组长度）", () => {
    assert.deepEqual(skeleton(resumeEn), skeleton(resume));
  });

  test("英文内容确实已翻译，而非复制中文", () => {
    assert.notEqual(resumeEn.profile.name, resume.profile.name);
    assert.notEqual(resumeEn.profile.summary, resume.profile.summary);
    for (const [i, project] of resume.projects.entries()) {
      const en = resumeEn.projects[i];
      assert.notEqual(en.name, project.name, `第 ${i + 1} 个项目名未翻译`);
      assert.notEqual(en.pain, project.pain, `第 ${i + 1} 个项目痛点未翻译`);
      assert.equal(en.link, project.link, `第 ${i + 1} 个项目链接应中英一致`);
    }
  });

  test("技能分类 key 保持双语共用，值已翻译", () => {
    assert.deepEqual(Object.keys(resumeEn.skills), Object.keys(resume.skills));
    assert.notDeepEqual(
      resumeEn.skills["端侧工程"],
      resume.skills["端侧工程"],
    );
  });
});

describe("content · Java 后端快照一致性", () => {
  test("resume.json 与 content/resume.ts 唯一数据源一致", async () => {
    const snapshot = JSON.parse(
      await readFile(
        new URL("../java-backend/src/main/resources/resume.json", import.meta.url),
        "utf8",
      ),
    );
    assert.deepEqual(snapshot, {
      profile: resume.profile,
      skills: resume.skills,
      experience: resume.experience,
      projects: resume.projects,
    });
  });
});

// 2026-12-12 用户要求去掉「白熊数字科技 · 独立开发」整段经历（含 reqflow、AI 日报两个项目）
const REMOVED_MARKERS = ["白熊", "Baixiong", "reqflow", "AI 日报", "AI Daily"];

/** 返回文本里出现的已移除标记（空数组表示干净）。 */
function findRemovedMarkers(text) {
  return REMOVED_MARKERS.filter((marker) => text.includes(marker));
}

describe("content · 已移除的独立开发经历", () => {
  test("中英简历与 AI 演示答案都不再出现白熊 / reqflow / AI 日报", () => {
    assert.deepEqual(findRemovedMarkers(JSON.stringify(resume)), []);
    assert.deepEqual(findRemovedMarkers(JSON.stringify(resumeEn)), []);
    assert.deepEqual(findRemovedMarkers(JSON.stringify(DEMO_ANSWERS)), []);
  });

  test("反例：带有旧经历的文本会被检出", () => {
    assert.deepEqual(findRemovedMarkers("白熊数字科技 · 独立开发 / reqflow"), ["白熊", "reqflow"]);
  });
});

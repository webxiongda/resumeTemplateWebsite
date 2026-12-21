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

describe("content · 中文简历数据完整性", () => {
  test("顶层为 profile / skills / experience / strengths", () => {
    assert.deepEqual(Object.keys(resume).sort(), [
      "experience",
      "profile",
      "skills",
      "strengths",
    ]);
  });

  test("profile 关键字段非空", () => {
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
      "summary",
      "summaryPoints",
    ]) {
      assert.ok(profile[key], `profile.${key} 为空`);
    }
    assert.equal(profile.name, "熊阔彪");
    assert.ok(profile.titles.length >= 3);
  });

  test("关于区速览一行一条，且每行都有重点加粗", () => {
    const points = resume.profile.summaryPoints;
    assert.ok(points.length >= 5, "速览应至少 5 行");
    for (const point of points) {
      assert.ok(!point.includes("\n"), `速览应一行一条：${point}`);
      assert.match(point, /\*\*[^*]+\*\*/, `速览缺少加粗重点：${point}`);
    }
  });

  test("经历 / 项目 / 亮点文案都带加粗重点", () => {
    for (const [label, data] of [
      ["中文", resume],
      ["英文", resumeEn],
    ]) {
      for (const exp of data.experience) {
        assert.match(exp.focus, /\*\*[^*]+\*\*/, `${label}经历缺少加粗：${exp.company}`);
        for (const project of exp.projects) {
          assert.match(project.summary, /\*\*[^*]+\*\*/, `${label}项目缺少加粗：${project.name}`);
        }
      }
      for (const strength of data.strengths) {
        assert.match(strength.desc, /\*\*[^*]+\*\*/, `${label}亮点缺少加粗：${strength.title}`);
      }
    }
  });

  test("三个关键词各自非空，且覆盖全部六项亮点（2+2+2）", () => {
    const { keywords } = resume.profile;
    assert.equal(keywords.length, 3);
    const words = keywords.map((k) => k.word);
    assert.equal(new Set(words).size, 3, "三个关键词不能重复");
    for (const k of keywords) {
      assert.ok(k.word && k.thesis, `关键词 ${k.word} 缺少论点`);
    }
    const counts = Object.fromEntries(words.map((w) => [w, 0]));
    for (const strength of resume.strengths) {
      assert.ok(
        words.includes(strength.keyword),
        `亮点「${strength.title}」归属的关键词「${strength.keyword}」不在 profile.keywords 里`,
      );
      counts[strength.keyword] += 1;
    }
    assert.deepEqual(Object.values(counts), [2, 2, 2], "每个关键词应领两项亮点");
  });

  test("skills 五个分类且每类非空", () => {
    const categories = Object.keys(resume.skills);
    assert.equal(categories.length, 5);
    for (const [category, items] of Object.entries(resume.skills)) {
      assert.ok(items.length > 0, `技能分类 ${category} 为空`);
    }
  });

  test("技能按「AI 工程 · 工具链 · 后端 · 数据 · 端侧」排列（Skills 拓扑依赖此顺序）", () => {
    assert.deepEqual(Object.keys(resume.skills), [
      "AI Agent 工程",
      "AI 工具链",
      "后端与集成",
      "数据与 DevOps",
      "端侧工程",
    ]);
  });

  test("经历与项目结构完整", () => {
    assert.equal(resume.experience.length, 3);
    let projectCount = 0;
    for (const exp of resume.experience) {
      for (const key of ["company", "role", "period", "focus", "projects"]) {
        assert.ok(exp[key], `经历缺少 ${key}`);
      }
      for (const project of exp.projects) {
        projectCount += 1;
        for (const key of ["name", "stack", "summary", "contributions"]) {
          assert.ok(project[key], `项目 ${project.name} 缺少 ${key}`);
        }
        assert.ok(project.stack.length > 0);
        assert.ok(project.contributions.length > 0);
      }
    }
    assert.equal(projectCount, 5);
  });

  test("六大亮点结构完整", () => {
    assert.equal(resume.strengths.length, 6);
    for (const strength of resume.strengths) {
      assert.ok(strength.title);
      assert.ok(strength.desc);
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
    assert.notEqual(resumeEn.experience[0].projects[0].summary, resume.experience[0].projects[0].summary);
  });

  test("英文三个关键词与亮点归属同样完整", () => {
    const words = resumeEn.profile.keywords.map((k) => k.word);
    assert.equal(words.length, 3);
    for (const strength of resumeEn.strengths) {
      assert.ok(words.includes(strength.keyword), `英文亮点「${strength.title}」归属无效`);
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
      strengths: resume.strengths,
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

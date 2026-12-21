import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  buildSystemPrompt,
  DEMO_ANSWERS,
  SUGGESTED_QUESTIONS,
  demoAnswerFor,
} from "../lib/ai-context.ts";
import { resume } from "../content/resume.ts";

describe("lib/ai-context · buildSystemPrompt", () => {
  const prompt = buildSystemPrompt();

  test("包含个人信息全部字段", () => {
    const { profile } = resume;
    for (const field of [
      profile.name,
      profile.objective,
      profile.yearsOfExperience,
      profile.location,
      profile.education,
      profile.summary,
    ]) {
      assert.ok(prompt.includes(field), `prompt 缺少个人信息: ${field.slice(0, 12)}`);
    }
  });

  test("技能矩阵按分类逐项展开", () => {
    for (const [category, items] of Object.entries(resume.skills)) {
      assert.ok(prompt.includes(category), `缺少技能分类 ${category}`);
      for (const item of items) {
        assert.ok(prompt.includes(item), `缺少技能 ${item}`);
      }
    }
  });

  test("每段经历都进入 prompt", () => {
    for (const exp of resume.experience) {
      for (const field of [exp.company, exp.role, exp.period, exp.focus]) {
        assert.ok(prompt.includes(field), `缺少经历字段 ${field}`);
      }
    }
  });

  test("每个项目的痛点、难点、亮点都进入 prompt", () => {
    for (const project of resume.projects) {
      for (const field of [project.name, project.org, project.period, project.summary, project.pain]) {
        assert.ok(prompt.includes(field), `项目「${project.name}」缺少字段 ${field}`);
      }
      for (const item of [...project.challenges, ...project.highlights, ...project.stack]) {
        assert.ok(prompt.includes(item), `项目「${project.name}」缺少 ${item}`);
      }
    }
    for (const label of ["痛点：", "难点：", "亮点："]) {
      assert.ok(prompt.includes(label), `缺少分段 ${label}`);
    }
  });

  test("回答规则齐全，且不再引用已删除的六大亮点", () => {
    assert.match(prompt, /不要编造/);
    assert.match(prompt, /回答用中文/);
    assert.match(prompt, /第三人称或客观口吻/);
    assert.match(prompt, /鸿蒙 App 属于其多端合一实战范围内/);
    assert.doesNotMatch(prompt, /六大亮点/);
  });

  test("三个关键词进入 prompt，并带有按词展开的规则", () => {
    for (const keyword of resume.profile.keywords) {
      assert.ok(prompt.includes(keyword.word), `缺少关键词 ${keyword.word}`);
      assert.ok(prompt.includes(keyword.thesis), `缺少关键词论点 ${keyword.word}`);
    }
    assert.match(prompt, /用三个关键词形容他/);
    assert.match(prompt, /把 AI Agent 做成能交付的工程/);
  });

  test("纯函数：多次调用结果一致", () => {
    assert.equal(buildSystemPrompt(), prompt);
  });
});

describe("lib/ai-context · 演示答案", () => {
  test("SUGGESTED_QUESTIONS 由 DEMO_ANSWERS 派生且顺序一致", () => {
    assert.equal(DEMO_ANSWERS.length, 3);
    assert.deepEqual(SUGGESTED_QUESTIONS, DEMO_ANSWERS.map((d) => d.q));
  });

  test("命中预设问题返回对应答案，且忽略首尾空白", () => {
    for (const { q, a } of DEMO_ANSWERS) {
      assert.equal(demoAnswerFor(q), a);
      assert.equal(demoAnswerFor(`  ${q}  `), a);
    }
  });

  test("未知问题返回兜底话术而非编造回答", () => {
    const fallback = demoAnswerFor("你的薪资期望是多少？");
    assert.match(fallback, /演示模式/);
    assert.match(fallback, /示例问题/);
    assert.match(fallback, /联系熊阔彪/);
    for (const { a } of DEMO_ANSWERS) {
      assert.notEqual(fallback, a);
    }
  });
});

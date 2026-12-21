import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { projectAnchor } from "../lib/projects.ts";
import { resume } from "../content/resume.ts";
import { resumeEn } from "../content/resume.en.ts";

/** 每个项目归属的经历序号；个人项目记为 "personal"，找不到公司时为 -1 */
function orgIndexes(data, personalOrg) {
  return data.projects.map((p) =>
    p.org === personalOrg ? "personal" : data.experience.findIndex((e) => e.company === p.org),
  );
}

/** 每个项目印证的关键词在 profile.keywords 里的序号 */
function keywordIndexes(data) {
  const words = data.profile.keywords.map((k) => k.word);
  return data.projects.map((p) => words.indexOf(p.keyword));
}

describe("lib/projects · 项目锚点与中英对齐", () => {
  test("projectAnchor 两位补零且从 01 开始", () => {
    assert.equal(projectAnchor(0), "project-01");
    assert.equal(projectAnchor(9), "project-10");
  });

  test("锚点唯一，且中英文项目数一致（切换语言后链接仍指向同一位置）", () => {
    const zh = resume.projects.map((_, i) => projectAnchor(i));
    const en = resumeEn.projects.map((_, i) => projectAnchor(i));
    assert.equal(new Set(zh).size, zh.length);
    assert.deepEqual(zh, en);
  });

  test("中英文同一位置的项目属于同一段经历、印证同一个关键词", () => {
    const zhOrgs = orgIndexes(resume, "个人项目");
    assert.ok(!zhOrgs.includes(-1), "有项目的 org 在履历里找不到");
    assert.deepEqual(orgIndexes(resumeEn, "Personal project"), zhOrgs);
    assert.ok(keywordIndexes(resume).every((i) => i >= 0));
    assert.deepEqual(keywordIndexes(resumeEn), keywordIndexes(resume));
  });

  test("反例：英文项目顺序错位一格时能被对齐检查发现", () => {
    const swapped = {
      ...resumeEn,
      projects: [resumeEn.projects[1], resumeEn.projects[0], ...resumeEn.projects.slice(2)],
    };
    assert.notDeepEqual(keywordIndexes(swapped), keywordIndexes(resume));
  });
});

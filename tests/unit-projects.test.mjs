import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { flattenProjects, projectAnchor } from "../lib/projects.ts";
import { resume } from "../content/resume.ts";
import { resumeEn } from "../content/resume.en.ts";

describe("lib/projects · 作品列表与锚点", () => {
  test("projectAnchor 两位补零且从 01 开始", () => {
    assert.equal(projectAnchor(0), "project-01");
    assert.equal(projectAnchor(9), "project-10");
  });

  test("拍平后按经历顺序排列，并带上公司、时间段与主线标记", () => {
    const projects = flattenProjects(resume);
    const expected = resume.experience.flatMap((exp) =>
      exp.projects.map((p) => [p.name, exp.company, exp.period, exp.highlight]),
    );
    assert.deepEqual(
      projects.map((p) => [p.name, p.company, p.period, p.highlight]),
      expected,
    );
    assert.deepEqual(
      projects.map((p) => p.index),
      expected.map((_, i) => i),
    );
  });

  test("锚点唯一，且中英文同一位置的项目锚点一致（切换语言后链接仍指向同一项目）", () => {
    const zh = flattenProjects(resume).map((p) => p.anchor);
    const en = flattenProjects(resumeEn).map((p) => p.anchor);
    assert.equal(new Set(zh).size, zh.length);
    assert.deepEqual(zh, en);
  });

  test("履历区按「此前项目数 + 序号」算出的锚点能在作品列表里找到对应项目", () => {
    const anchors = new Map(flattenProjects(resume).map((p) => [p.anchor, p.name]));
    resume.experience.forEach((exp, i) => {
      const first = resume.experience
        .slice(0, i)
        .reduce((sum, e) => sum + e.projects.length, 0);
      exp.projects.forEach((p, k) => {
        assert.equal(anchors.get(projectAnchor(first + k)), p.name);
      });
    });
  });

  test("反例：锚点序号错位一格时会指向别的项目", () => {
    const anchors = new Map(flattenProjects(resume).map((p) => [p.anchor, p.name]));
    const second = resume.experience[0].projects[1];
    assert.notEqual(anchors.get(projectAnchor(0)), second.name);
  });
});

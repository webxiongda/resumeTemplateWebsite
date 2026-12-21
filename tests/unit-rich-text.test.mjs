import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { parseBold } from "../lib/rich-text.ts";
import { resume } from "../content/resume.ts";
import { resumeEn } from "../content/resume.en.ts";

/** 渲染后仍然裸露在页面上的 ** 片段（空数组表示干净） */
function rawMarkers(segments) {
  return segments.filter((s) => s.text.includes("**")).map((s) => s.text);
}

/** 递归取出数据里的全部字符串 */
function allStrings(value) {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(allStrings);
  if (value && typeof value === "object") return Object.values(value).flatMap(allStrings);
  return [];
}

/** 旧实现：无条件去掉句尾的 **（流式兜底），句尾加粗会被误伤 */
function legacyParse(text) {
  return text
    .replace(/\*\*$/, "")
    .split(/(\*\*[^*]+\*\*)/g)
    .filter((part) => part.length > 0)
    .map((part) =>
      part.length > 4 && part.startsWith("**") && part.endsWith("**")
        ? { text: part.slice(2, -2), bold: true }
        : { text: part, bold: false },
    );
}

describe("lib/rich-text · parseBold", () => {
  test("句尾加粗正常闭合（回归：「……**能回退**」曾显示成裸星号）", () => {
    assert.deepEqual(parseBold("反复跑：**能预演、能回退**"), [
      { text: "反复跑：", bold: false },
      { text: "能预演、能回退", bold: true },
    ]);
  });

  test("句首、句中与多处加粗", () => {
    assert.deepEqual(parseBold("**七步链路**：PRD → **CR 报告** 收尾"), [
      { text: "七步链路", bold: true },
      { text: "：PRD → ", bold: false },
      { text: "CR 报告", bold: true },
      { text: " 收尾", bold: false },
    ]);
  });

  test("未闭合的 ** 被丢弃（流式输出还没收尾时不闪星号）", () => {
    assert.deepEqual(parseBold("他擅长 **多端"), [{ text: "他擅长 多端", bold: false }]);
    assert.deepEqual(parseBold("**已闭合** 与 **未闭合"), [
      { text: "已闭合", bold: true },
      { text: " 与 未闭合", bold: false },
    ]);
  });

  test("没有标记的文本原样返回，空串返回空数组", () => {
    assert.deepEqual(parseBold("纯文本"), [{ text: "纯文本", bold: false }]);
    assert.deepEqual(parseBold(""), []);
  });

  test("中英简历里的每一段文案渲染后都不残留 **", () => {
    for (const text of [...allStrings(resume), ...allStrings(resumeEn)]) {
      assert.deepEqual(rawMarkers(parseBold(text)), [], `残留星号：${text}`);
    }
  });

  test("反例：旧实现处理句尾加粗会留下裸星号，检查能发现", () => {
    assert.deepEqual(rawMarkers(legacyParse("反复跑：**能回退**")), ["反复跑：**能回退"]);
  });
});

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("首页只渲染首屏、项目与联系三块，已删除的区块不再挂载", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const layout = await readFile(
    new URL("../app/layout.tsx", import.meta.url),
    "utf8",
  );

  for (const section of ["Hero", "Projects", "Contact"]) {
    assert.match(page, new RegExp(`<${section}\\b`), `缺少 <${section} />`);
  }
  // 2026-12-22 用户要求精简模块：关于、履历、能力、问答四块从页面移除
  for (const removed of ["About", "Timeline", "Skills", "Chat"]) {
    assert.doesNotMatch(page, new RegExp(`<${removed}\\b`), `<${removed} /> 应已移除`);
  }

  assert.doesNotMatch(page, /NexusExperience/);
  assert.match(layout, /<BootScreen \/>/);
});

import { describe, test } from "node:test";
import assert from "node:assert/strict";
import robots from "../app/robots.ts";
import sitemap from "../app/sitemap.ts";

// 构建期 SITE_URL 生效已由 tests/e2e.test.mjs 的 sitemap / robots / canonical 用例覆盖，
// 这里验证两个元数据路由函数本身的返回结构。
describe("元数据路由", () => {
  test("robots 允许所有 UA 并指向本站 sitemap.xml", () => {
    const result = robots();
    assert.deepEqual(result.rules, { userAgent: "*", allow: "/" });
    assert.equal(typeof result.sitemap, "string");
    assert.match(result.sitemap, /^https?:\/\//);
    assert.match(result.sitemap, /\/sitemap\.xml$/);
  });

  test("sitemap 仅含首页记录且字段完整", () => {
    const entries = sitemap();
    assert.equal(entries.length, 1);
    const [entry] = entries;
    assert.match(entry.url, /^https?:\/\//);
    assert.equal(entry.changeFrequency, "monthly");
    assert.equal(entry.priority, 1);
    assert.ok(entry.lastModified instanceof Date);
  });
});

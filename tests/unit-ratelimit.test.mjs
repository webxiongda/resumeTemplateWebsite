import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { rateLimit, clientIp } from "../lib/ratelimit.ts";

// rateLimit 用模块级 Map，测试用独立 key 彼此隔离，避免串扰。
let seq = 0;
const freshKey = () => `unit-${process.pid}-${seq++}`;

describe("lib/ratelimit · rateLimit", () => {
  test("窗口内逐次放行，remaining 递减到 0", () => {
    const key = freshKey();
    assert.deepEqual(rateLimit(key, { limit: 3 }), {
      ok: true,
      remaining: 2,
      retryAfter: 0,
    });
    assert.deepEqual(rateLimit(key, { limit: 3 }), {
      ok: true,
      remaining: 1,
      retryAfter: 0,
    });
    assert.deepEqual(rateLimit(key, { limit: 3 }), {
      ok: true,
      remaining: 0,
      retryAfter: 0,
    });
  });

  test("达到 limit 后拒绝并返回 retryAfter 秒数", () => {
    const key = freshKey();
    for (let i = 0; i < 3; i++) rateLimit(key, { limit: 3, windowMs: 60_000 });
    const blocked = rateLimit(key, { limit: 3, windowMs: 60_000 });
    assert.equal(blocked.ok, false);
    assert.equal(blocked.remaining, 0);
    assert.ok(
      blocked.retryAfter >= 1 && blocked.retryAfter <= 60,
      `retryAfter 异常: ${blocked.retryAfter}`,
    );
  });

  test("窗口过期后重新计数", async () => {
    const key = freshKey();
    rateLimit(key, { limit: 1, windowMs: 40 });
    assert.equal(rateLimit(key, { limit: 1, windowMs: 40 }).ok, false);
    await new Promise((resolve) => setTimeout(resolve, 80));
    assert.equal(rateLimit(key, { limit: 1, windowMs: 40 }).ok, true);
  });

  test("不同 key 彼此隔离", () => {
    const a = freshKey();
    const b = freshKey();
    for (let i = 0; i < 3; i++) rateLimit(a, { limit: 3 });
    assert.equal(rateLimit(a, { limit: 3 }).ok, false);
    assert.equal(rateLimit(b, { limit: 3 }).ok, true);
  });

  test("默认 limit=5、windowMs=60000", () => {
    const key = freshKey();
    for (let i = 0; i < 5; i++) assert.equal(rateLimit(key).ok, true);
    assert.equal(rateLimit(key).ok, false);
  });
});

describe("lib/ratelimit · clientIp", () => {
  const req = (headers) => new Request("http://localhost/api/x", { headers });

  test("x-forwarded-for 取首段并 trim", () => {
    assert.equal(
      clientIp(req({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" })),
      "1.2.3.4",
    );
  });

  test("xff 优先于 x-real-ip", () => {
    assert.equal(
      clientIp(req({ "x-forwarded-for": "1.1.1.1", "x-real-ip": "2.2.2.2" })),
      "1.1.1.1",
    );
  });

  test("无 xff 时回退 x-real-ip，再回退 unknown", () => {
    assert.equal(clientIp(req({ "x-real-ip": "9.9.9.9" })), "9.9.9.9");
    assert.equal(clientIp(req({})), "unknown");
  });
});

import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  createTimings,
  formatServerTiming,
  parseServerTiming,
} from "../lib/server-timing.ts";

describe("lib/server-timing · format / parse", () => {
  test("序列化后能原样解析回来（往返一致）", () => {
    const entries = [
      { name: "db", dur: 1.23, desc: "Prisma + SQLite" },
      { name: "prompt", dur: 0.4 },
    ];
    const header = formatServerTiming(entries);
    assert.equal(header, 'db;dur=1.23;desc="Prisma + SQLite", prompt;dur=0.4');
    assert.deepEqual(parseServerTiming(header), entries);
  });

  test("非 ASCII 描述被剔除，保证 HTTP 头是合法 ByteString", () => {
    const header = formatServerTiming([{ name: "db", dur: 2, desc: "数据库 Prisma" }]);
    assert.equal(header, 'db;dur=2;desc="Prisma"');
    assert.doesNotThrow(() => new Headers({ "Server-Timing": header }));
  });

  test("反例：未清洗的中文描述会让 Headers 抛错（证明清洗是必要的）", () => {
    assert.throws(() => new Headers({ "Server-Timing": 'db;dur=2;desc="数据库"' }));
  });

  test("非法 name 字符被剔除，负数耗时归零", () => {
    assert.equal(formatServerTiming([{ name: "my step!", dur: -5 }]), "mystep!;dur=0");
  });

  test("引号内的逗号与转义引号不会切错段", () => {
    const parsed = parseServerTiming('a;dur=1;desc="x, \\"y\\"", b;dur=2');
    assert.deepEqual(parsed, [
      { name: "a", dur: 1, desc: 'x, "y"' },
      { name: "b", dur: 2 },
    ]);
  });

  test("空值 / 垃圾输入返回空数组而不是抛错", () => {
    assert.deepEqual(parseServerTiming(null), []);
    assert.deepEqual(parseServerTiming(""), []);
    assert.deepEqual(parseServerTiming(";;;"), []);
    assert.deepEqual(parseServerTiming("db;dur=abc"), [{ name: "db", dur: 0 }]);
  });
});

describe("lib/server-timing · createTimings", () => {
  test("time() 返回原函数结果并记录一段非负耗时", async () => {
    const timings = createTimings();
    const value = await timings.time("work", async () => 42, "async work");
    assert.equal(value, 42);
    assert.equal(timings.entries.length, 1);
    assert.equal(timings.entries[0].name, "work");
    assert.ok(timings.entries[0].dur >= 0);
    assert.match(timings.header(), /^work;dur=[\d.]+;desc="async work"$/);
  });

  test("函数抛错时仍记录耗时并把错误抛出", async () => {
    const timings = createTimings();
    await assert.rejects(
      timings.time("boom", () => {
        throw new Error("x");
      }),
      /x/,
    );
    assert.equal(timings.entries[0].name, "boom");
  });
});

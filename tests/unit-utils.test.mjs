import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { cn } from "../lib/utils.ts";

describe("lib/utils · cn", () => {
  test("同族 Tailwind 类后者覆盖前者", () => {
    assert.equal(cn("px-2", "px-4"), "px-4");
    assert.equal(cn("text-sm", "text-lg"), "text-lg");
  });

  test("条件类 / 数组 / 假值按 clsx 语义处理", () => {
    assert.equal(cn("flex", false && "hidden", ["gap-2", null]), "flex gap-2");
    assert.equal(cn({ hidden: false, block: true }), "block");
  });

  test("不同族工具类全部保留", () => {
    const out = cn("bg-red-500", "text-white p-2").split(" ");
    for (const c of ["bg-red-500", "text-white", "p-2"]) {
      assert.ok(out.includes(c), `缺少类 ${c}`);
    }
  });
});

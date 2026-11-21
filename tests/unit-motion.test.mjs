import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  DURATION,
  EASE,
  STAGGER,
  fadeInUp,
  staggerContainer,
} from "../lib/motion.ts";

describe("lib/motion", () => {
  test("全站动效 token 为预期常量", () => {
    assert.deepEqual(DURATION, { fast: 0.3, base: 0.5, slow: 0.6 });
    assert.equal(EASE.out, "easeOut");
    assert.deepEqual(EASE.outExpo, [0.22, 1, 0.36, 1]);
    assert.equal(STAGGER, 0.08);
  });

  test("fadeInUp 隐藏/显示态并复用全站 token", () => {
    assert.equal(fadeInUp.hidden.opacity, 0);
    assert.equal(fadeInUp.hidden.filter, "blur(8px)");
    assert.equal(fadeInUp.visible.opacity, 1);
    assert.equal(fadeInUp.visible.y, 0);
    assert.deepEqual(fadeInUp.visible.transition, {
      duration: DURATION.base,
      ease: EASE.out,
    });
  });

  test("staggerContainer 默认与自定义 stagger / delayChildren", () => {
    assert.deepEqual(staggerContainer(), {
      hidden: {},
      visible: { transition: { staggerChildren: STAGGER, delayChildren: 0 } },
    });
    assert.deepEqual(staggerContainer(0.2, 0.5), {
      hidden: {},
      visible: { transition: { staggerChildren: 0.2, delayChildren: 0.5 } },
    });
  });
});

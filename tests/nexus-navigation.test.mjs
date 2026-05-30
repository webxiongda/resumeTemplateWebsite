import assert from "node:assert/strict";
import test from "node:test";
import {
  canNavigateFromScroll,
  getScrollDirection,
} from "../lib/nexus-navigation.mjs";

test("scroll navigation waits for the HUD content boundary", () => {
  const middle = { scrollTop: 120, scrollHeight: 640, clientHeight: 320 };

  assert.equal(canNavigateFromScroll(middle, 1), false);
  assert.equal(canNavigateFromScroll(middle, -1), false);
  assert.equal(
    canNavigateFromScroll({ ...middle, scrollTop: 320 }, 1),
    true,
  );
  assert.equal(canNavigateFromScroll({ ...middle, scrollTop: 0 }, -1), true);
});

test("gesture distance maps to navigation direction after a threshold", () => {
  assert.equal(getScrollDirection(64), 1);
  assert.equal(getScrollDirection(-64), -1);
  assert.equal(getScrollDirection(12), 0);
});

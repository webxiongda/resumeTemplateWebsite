import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("theme defaults to light and restores an explicitly saved dark theme", async () => {
  const [toggleSource, layoutSource, cssSource] = await Promise.all([
    readFile(new URL("../components/ui/ThemeToggle.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(toggleSource, /useState<Theme>\("light"\)/);
  assert.match(toggleSource, /\?\? "light"/);
  assert.match(layoutSource, /if\(t==='dark'\)/);
  assert.match(cssSource, /\[data-theme="dark"\]/);
  assert.match(cssSource, /color-scheme: light;/);
});

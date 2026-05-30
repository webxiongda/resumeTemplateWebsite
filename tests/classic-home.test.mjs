import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("master renders the classic scrolling portfolio instead of the Nexus entrypoint", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const layout = await readFile(
    new URL("../app/layout.tsx", import.meta.url),
    "utf8",
  );

  for (const section of [
    "Hero",
    "About",
    "Skills",
    "Timeline",
    "Projects",
    "DataPanel",
    "Chat",
    "Contact",
  ]) {
    assert.match(page, new RegExp(`<${section}`));
  }

  assert.doesNotMatch(page, /NexusExperience/);
  assert.match(layout, /<BootScreen \/>/);
});

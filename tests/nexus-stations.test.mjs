import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("nexus exposes the seven explorable resume stations", async () => {
  const source = await readFile(
    new URL("../lib/nexus.ts", import.meta.url),
    "utf8",
  );

  const ids = [
    "profile",
    "skills",
    "career",
    "projects",
    "data",
    "ai",
    "contact",
  ];

  for (const id of ids) {
    assert.match(source, new RegExp(`id: "${id}"`));
  }
  assert.match(source, /export const NEXUS_STATIONS/);
  assert.match(source, /export type NexusStationId/);
});

test("home page renders the immersive nexus entrypoint", async () => {
  const source = await readFile(
    new URL("../app/page.tsx", import.meta.url),
    "utf8",
  );

  assert.match(source, /NexusExperience/);
});

test("nexus opens profile by default after intro and supports scroll gestures", async () => {
  const source = await readFile(
    new URL("../components/nexus/NexusExperience.tsx", import.meta.url),
    "utf8",
  );

  assert.match(source, /setActiveId\("profile"\)/);
  assert.match(source, /onWheel/);
  assert.match(source, /onTouchStart/);
  assert.match(source, /onTouchEnd/);
  assert.match(source, /scrollBy/);
  assert.match(source, /clearTimeout/);
});

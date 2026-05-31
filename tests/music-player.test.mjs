import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

test("background music is globally mounted and respects the visitor pause preference", async () => {
  const [playerSource, layoutSource] = await Promise.all([
    readFile(new URL("../components/ui/MusicPlayer.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    access(new URL("../public/audio/site-theme.mp3", import.meta.url)),
  ]);

  assert.match(playerSource, /^"use client";/);
  assert.match(playerSource, /const PAUSED_STORAGE_KEY = "site-theme-paused";/);
  assert.match(playerSource, /localStorage\.getItem\(PAUSED_STORAGE_KEY\) === "1"/);
  assert.match(playerSource, /void audio\.play\(\)\.catch/);
  assert.match(playerSource, /src="\/audio\/site-theme\.mp3"/);
  assert.match(playerSource, /loop/);
  assert.match(playerSource, /localStorage\.setItem\(PAUSED_STORAGE_KEY, "1"\)/);
  assert.match(playerSource, /localStorage\.removeItem\(PAUSED_STORAGE_KEY\)/);
  assert.match(playerSource, /fixed bottom-4 right-4/);
  assert.match(layoutSource, /import \{ MusicPlayer \} from "@\/components\/ui\/MusicPlayer";/);
  assert.match(layoutSource, /<MusicPlayer \/>/);
});

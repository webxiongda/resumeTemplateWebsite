import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

test("background music defaults off and grouped top-right with the theme toggle", async () => {
  const [playerSource, layoutSource] = await Promise.all([
    readFile(new URL("../components/ui/MusicPlayer.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    access(new URL("../public/audio/site-theme.mp3", import.meta.url)),
    access(new URL("../public/images/music-icon.png", import.meta.url)),
  ]);

  assert.match(playerSource, /^"use client";/);

  // 默认安静；只有访客主动开启过才在下次进入时尝试恢复。
  assert.match(playerSource, /const MUSIC_ENABLED_KEY = "site-music-enabled";/);
  assert.match(playerSource, /if \(wantsMusic\(\)\) void audio\.play\(\)/);
  assert.doesNotMatch(playerSource, /unlockPlayback/);

  // 手动开启写入偏好，暂停则清除偏好。
  assert.match(playerSource, /setMusicEnabled\(true\)/);
  assert.match(playerSource, /setMusicEnabled\(false\)/);

  // 音频源与放大后的尺寸。
  assert.match(playerSource, /src="\/audio\/site-theme\.mp3"/);
  assert.match(playerSource, /loop/);
  assert.match(playerSource, /h-11 w-11/);
  assert.match(playerSource, /src="\/images\/music-icon\.png"/);
  assert.match(playerSource, /shadow-\[0_0_18px_rgba\(251,113,133,0\.38\)\]/);
  assert.match(playerSource, /t\("调节背景音乐音量", "Adjust background music volume"\)/);
  assert.match(playerSource, /type="range"/);
  assert.match(playerSource, /if \(audio\) audio\.volume = volume;/);
  assert.match(playerSource, /setPointerCapture\(event\.pointerId\)/);

  // 与主题切换并排固定在右上角。
  assert.match(
    layoutSource,
    /import \{ MusicPlayer \} from "@\/components\/ui\/MusicPlayer";/,
  );
  assert.match(layoutSource, /fixed right-4 top-4 z-40 flex items-center gap-2/);
  assert.match(layoutSource, /<MusicPlayer \/>/);
  assert.match(layoutSource, /<ThemeToggle \/>/);
});

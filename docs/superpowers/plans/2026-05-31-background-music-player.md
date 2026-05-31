# Background Music Player Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add looping site background music that attempts autoplay, respects an explicit visitor pause preference, and remains controllable through a compact floating button.

**Architecture:** Add one focused client component, `MusicPlayer`, and mount it once from the root layout beside the existing global controls. Serve the supplied MP3 from Next.js `public/`, use an `<audio>` element for playback, and persist only the visitor's explicit pause choice in `localStorage`.

**Tech Stack:** Next.js 16 App Router, React 19 client components, TypeScript, Tailwind CSS utility classes, Node.js built-in test runner.

---

## File Structure

- Create: `public/audio/site-theme.mp3` - static background music asset.
- Create: `components/ui/MusicPlayer.tsx` - audio element, autoplay attempt, stored pause preference, and floating toggle button.
- Modify: `app/layout.tsx` - mount the global music control.
- Create: `tests/music-player.test.mjs` - source-level contract test consistent with the existing test suite.

### Task 1: Add A Failing Music Player Contract Test

**Files:**
- Create: `tests/music-player.test.mjs`

- [ ] **Step 1: Write the failing test**

```js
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
```

- [ ] **Step 2: Run the new test and verify it fails**

Run:

```bash
node --test tests/music-player.test.mjs
```

Expected: FAIL with `ENOENT` because `components/ui/MusicPlayer.tsx` does not exist yet.

- [ ] **Step 3: Commit the failing test**

```bash
git add tests/music-player.test.mjs
git commit -m "test: define background music player behavior"
```

### Task 2: Add The Static Audio Asset

**Files:**
- Create: `public/audio/site-theme.mp3`

- [ ] **Step 1: Copy the supplied MP3 into the public static asset folder**

Run:

```bash
mkdir -p public/audio
cp /Users/xiongkuobiao/Desktop/site-theme.mp3 public/audio/site-theme.mp3
```

- [ ] **Step 2: Confirm the static asset exists**

Run:

```bash
test -s public/audio/site-theme.mp3
```

Expected: PASS with exit code `0`.

- [ ] **Step 3: Commit the asset**

```bash
git add public/audio/site-theme.mp3
git commit -m "feat: add site background music asset"
```

### Task 3: Implement And Mount The Music Player

**Files:**
- Create: `components/ui/MusicPlayer.tsx`
- Modify: `app/layout.tsx:8-10`
- Modify: `app/layout.tsx:80-85`

- [ ] **Step 1: Create the client-side music player**

Create `components/ui/MusicPlayer.tsx`:

```tsx
"use client";

import { useEffect, useRef, useState } from "react";

const PAUSED_STORAGE_KEY = "site-theme-paused";

export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || localStorage.getItem(PAUSED_STORAGE_KEY) === "1") return;

    void audio.play().catch(() => undefined);

    return () => audio.pause();
  }, []);

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      localStorage.setItem(PAUSED_STORAGE_KEY, "1");
      return;
    }

    try {
      await audio.play();
      localStorage.removeItem(PAUSED_STORAGE_KEY);
    } catch {
      // Browsers may reject playback until a supported user gesture occurs.
    }
  }

  return (
    <>
      <audio
        ref={audioRef}
        src="/audio/site-theme.mp3"
        loop
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={isPlaying ? "暂停背景音乐" : "播放背景音乐"}
        aria-pressed={isPlaying}
        className="fixed bottom-4 right-4 z-40 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-elevated/80 text-fg-muted backdrop-blur transition-colors hover:border-accent hover:text-fg"
      >
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>
    </>
  );
}

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
    </svg>
  );
}
```

- [ ] **Step 2: Mount the control globally**

Add the import to `app/layout.tsx`:

```tsx
import { MusicPlayer } from "@/components/ui/MusicPlayer";
```

Mount it beside `ThemeToggle`:

```tsx
          <ThemeToggle />
          <MusicPlayer />
          <BootScreen />
```

- [ ] **Step 3: Run the contract test and verify it passes**

Run:

```bash
node --test tests/music-player.test.mjs
```

Expected: PASS.

- [ ] **Step 4: Commit the component**

```bash
git add components/ui/MusicPlayer.tsx app/layout.tsx
git commit -m "feat: add looping background music control"
```

### Task 4: Verify The Completed Feature

**Files:**
- Verify only.

- [ ] **Step 1: Run the full Node test suite**

Run:

```bash
node --test tests/*.test.mjs
```

Expected: PASS.

- [ ] **Step 2: Run lint**

Run:

```bash
npm run lint
```

Expected: PASS.

- [ ] **Step 3: Run the production build**

Run:

```bash
npm run build
```

Expected: PASS.

- [ ] **Step 4: Verify the browser behavior**

Run:

```bash
npm run dev
```

Use the in-app browser to open `http://localhost:3000`. Confirm:

1. A circular music control appears in the lower-right corner.
2. When browser autoplay policy allows playback, the icon changes to pause after page entry.
3. When browser autoplay policy blocks playback, the play icon remains available and clicking it starts the music.
4. Clicking pause stores `site-theme-paused=1` in `localStorage`.
5. Reloading after an explicit pause leaves the player paused.
6. Clicking play removes the stored paused preference.

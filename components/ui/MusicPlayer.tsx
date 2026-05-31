"use client";

import { useEffect, useRef, useState } from "react";

const PAUSED_STORAGE_KEY = "site-theme-paused";

function isExplicitlyPaused() {
  try {
    return localStorage.getItem(PAUSED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberPausedPreference() {
  try {
    localStorage.setItem(PAUSED_STORAGE_KEY, "1");
  } catch {}
}

function clearPausedPreference() {
  try {
    localStorage.removeItem(PAUSED_STORAGE_KEY);
  } catch {}
}

export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!isExplicitlyPaused()) {
      void audio.play().catch(() => undefined);
    }

    return () => audio.pause();
  }, []);

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      rememberPausedPreference();
      return;
    }

    try {
      await audio.play();
      clearPausedPreference();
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

"use client";

import { useEffect, useRef, useState } from "react";

// 默认安静进入:不自动播放。只有访客主动开启过(写入此键)才在下次进入时恢复。
// 很多人进站并不想听歌,所以默认关闭、由用户显式选择开/关。
const MUSIC_ENABLED_KEY = "site-music-enabled";

function wantsMusic() {
  try {
    return localStorage.getItem(MUSIC_ENABLED_KEY) === "1";
  } catch {
    return false;
  }
}

function setMusicEnabled(enabled: boolean) {
  try {
    if (enabled) localStorage.setItem(MUSIC_ENABLED_KEY, "1");
    else localStorage.removeItem(MUSIC_ENABLED_KEY);
  } catch {}
}

export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    // 默认不自动播放;仅当用户上次主动开过才尝试恢复。
    if (wantsMusic()) void audio.play().catch(() => undefined);
    return () => audio.pause();
  }, []);

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      setMusicEnabled(false);
      return;
    }
    try {
      await audio.play();
      setMusicEnabled(true);
    } catch {
      // 浏览器可能在用户手势前拒绝播放。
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
        aria-label={isPlaying ? "关闭背景音乐" : "播放背景音乐"}
        aria-pressed={isPlaying}
        title={isPlaying ? "关闭背景音乐" : "播放背景音乐"}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg-elevated/80 text-fg-muted backdrop-blur transition-colors hover:border-accent hover:text-fg"
      >
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>
    </>
  );
}

function PlayIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
    </svg>
  );
}

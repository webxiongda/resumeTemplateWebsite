"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";

// 默认安静进入。只有访客主动开启过，才在下次进入时尝试恢复。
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
  const { t } = useLanguage();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isVolumeOpen, setIsVolumeOpen] = useState(false);
  const [volume, setVolume] = useState(0.6);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (wantsMusic()) void audio.play().catch(() => undefined);
    return () => audio.pause();
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.volume = volume;
  }, [volume]);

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

  function updateVolumeFromPointer(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const nextVolume = 1 - (event.clientY - rect.top) / rect.height;
    setVolume(Math.min(1, Math.max(0, Number(nextVolume.toFixed(2)))));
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
      <div className="relative flex items-center gap-2">
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={
            isPlaying
              ? t("关闭背景音乐", "Pause background music")
              : t("播放背景音乐", "Play background music")
          }
          aria-pressed={isPlaying}
          title={
            isPlaying
              ? t("关闭背景音乐", "Pause background music")
              : t("播放背景音乐", "Play background music")
          }
          className={`flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border bg-bg-elevated/80 backdrop-blur transition-all hover:border-rose-300 ${
            isPlaying
              ? "border-rose-300/70 bg-rose-400/10 shadow-[0_0_18px_rgba(251,113,133,0.38)]"
              : "border-border"
          }`}
        >
          <Image
            src="/images/music-icon.png"
            alt=""
            aria-hidden="true"
            width={34}
            height={34}
            priority
            className={`transition-all duration-300 ${
              isPlaying
                ? "scale-110 saturate-100"
                : "scale-100 saturate-[.72] opacity-80"
            }`}
          />
        </button>
        <button
          type="button"
          onClick={() => setIsVolumeOpen((open) => !open)}
          aria-label={t("调节背景音乐音量", "Adjust background music volume")}
          aria-expanded={isVolumeOpen}
          title={t("调节背景音乐音量", "Adjust background music volume")}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg-elevated/80 text-fg-muted backdrop-blur transition-colors hover:border-accent hover:text-fg"
        >
          <VolumeIcon muted={volume === 0} />
        </button>
        {isVolumeOpen && (
          <div className="absolute right-0 top-14 flex w-11 flex-col items-center gap-2 rounded-2xl border border-border bg-bg-elevated/90 py-3 shadow-lg backdrop-blur">
            <span className="font-mono text-[9px] text-fg-muted">
              {Math.round(volume * 100)}
            </span>
            <label className="sr-only" htmlFor="site-music-volume">
              {t("背景音乐音量", "Background music volume")}
            </label>
            <div
              className="relative h-24 w-4 cursor-pointer touch-none"
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                updateVolumeFromPointer(event);
              }}
              onPointerMove={(event) => {
                if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                  updateVolumeFromPointer(event);
                }
              }}
            >
              <div className="absolute bottom-0 left-1/2 h-full w-1 -translate-x-1/2 rounded-full bg-border" />
              <div
                className="absolute bottom-0 left-1/2 w-1 -translate-x-1/2 rounded-full bg-accent"
                style={{ height: `${volume * 100}%` }}
              />
              <div
                className="pointer-events-none absolute left-1/2 h-4 w-4 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-violet-400 bg-white shadow-[0_0_0_2px_rgba(99,102,241,0.18)]"
                style={{ bottom: `${volume * 100}%` }}
              />
              <input
                id="site-music-volume"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(event) => setVolume(Number(event.target.value))}
                className="sr-only"
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function VolumeIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5 6 9H3v6h3l5 4z" />
      {muted ? (
        <path d="m22 9-6 6M16 9l6 6" />
      ) : (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18 6a8 8 0 0 1 0 12" />
        </>
      )}
    </svg>
  );
}

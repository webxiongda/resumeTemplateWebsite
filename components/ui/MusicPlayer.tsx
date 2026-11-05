"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Volume2, VolumeX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useUiStore } from "@/lib/store";

/**
 * 背景音乐：播放状态与音量统一放 zustand（跨组件可读、可被命令面板控制）。
 * 默认安静进入；只有访客主动开启过，下次进入才尝试恢复。
 */
export function MusicPlayer() {
  const { t } = useLanguage();
  const audioRef = useRef<HTMLAudioElement>(null);
  const playing = useUiStore((s) => s.musicPlaying);
  const volume = useUiStore((s) => s.musicVolume);
  const hydrated = useUiStore((s) => s.hydrated);
  const setPlaying = useUiStore((s) => s.setMusicPlaying);
  const setVolume = useUiStore((s) => s.setMusicVolume);

  // 水合后：同步初始音量，并在访客上次主动开启过时尝试恢复播放
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !hydrated) return;
    const state = useUiStore.getState();
    audio.volume = state.musicVolume;
    if (state.musicPlaying) void audio.play().catch(() => setPlaying(false));
  }, [hydrated, setPlaying]);

  // 音量滑块 -> 实际音频
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      setPlaying(false);
      return;
    }
    try {
      await audio.play();
      setPlaying(true);
    } catch {
      // 浏览器可能在用户手势前拒绝播放。
      setPlaying(false);
    }
  }

  const playLabel = playing
    ? t("关闭背景音乐", "Pause background music")
    : t("播放背景音乐", "Play background music");
  const volumeLabel = t("调节背景音乐音量", "Adjust background music volume");

  return (
    <>
      <audio
        ref={audioRef}
        src="/audio/site-theme.mp3"
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <div className="relative flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="chromeless"
              size="floating"
              onClick={togglePlayback}
              aria-label={playLabel}
              aria-pressed={playing}
              className={`overflow-hidden ${
                playing
                  ? "border-rose-300/70 bg-rose-400/10 shadow-[0_0_18px_rgba(251,113,133,0.38)]"
                  : ""
              }`}
            >
              <Image
                src="/images/music-icon.png"
                alt=""
                aria-hidden="true"
                width={34}
                height={34}
                priority
                className={`rounded-full transition-all duration-300 ${
                  playing
                    ? "scale-110 saturate-100"
                    : "scale-100 opacity-80 saturate-[.72]"
                }`}
              />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{playLabel}</TooltipContent>
        </Tooltip>

        <Popover>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="chromeless"
                  size="floating"
                  aria-label={volumeLabel}
                >
                  {volume === 0 ? (
                    <VolumeX className="size-[18px]" />
                  ) : (
                    <Volume2 className="size-[18px]" />
                  )}
                </Button>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent>{volumeLabel}</TooltipContent>
          </Tooltip>

          <PopoverContent className="w-44">
            <div className="flex items-center justify-between pb-2 font-mono text-[10px] text-fg-muted">
              <span>VOL</span>
              <span className="text-accent-glow">
                {Math.round(volume * 100)}
              </span>
            </div>
            <Slider
              min={0}
              max={1}
              step={0.05}
              value={[volume]}
              onValueChange={([v]) => setVolume(v ?? 0)}
              aria-label={volumeLabel}
            />
          </PopoverContent>
        </Popover>
      </div>
    </>
  );
}

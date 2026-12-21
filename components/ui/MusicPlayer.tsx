"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AudioLines, EighthNote, Volume2, VolumeX } from "lucide-react";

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

/** 曲目：巴赫《哥德堡变奏曲》咏叹调，Kimiko Ishizaka 演奏（Open Goldberg Variations，CC0），来源与处理见 README。 */
const TRACK_SRC = "/audio/bach-goldberg-aria.mp3";

/**
 * iOS Safari 的 audio.volume 是只读的（永远为 1），音量滑块在那里不起作用，干脆不显示。
 * 用一个探针元素实测能否改音量；结果在页面生命周期内不变，算一次后缓存。
 */
let volumeAdjustable: boolean | undefined;
function canAdjustVolume() {
  if (volumeAdjustable === undefined) {
    const probe = document.createElement("audio");
    probe.volume = 0.5;
    volumeAdjustable = probe.volume === 0.5;
  }
  return volumeAdjustable;
}
const subscribeNever = () => () => {};

/**
 * 背景音乐：播放状态与音量统一放 zustand（跨组件可读、可被命令面板控制）。
 * 默认开启；若浏览器拦截有声自动播放，访客首次点击 / 按键后立即补播，
 * 且不把拦截误记为访客主动暂停；访客主动暂停后会记住（下次进入保持关闭）。
 * preload="none"：开始播放前不下载音频（约 4.7 MB），手机流量友好。
 */
export function MusicPlayer() {
  const { t } = useLanguage();
  const audioRef = useRef<HTMLAudioElement>(null);
  const playing = useUiStore((s) => s.musicPlaying);
  const volume = useUiStore((s) => s.musicVolume);
  const hydrated = useUiStore((s) => s.hydrated);
  const setPlaying = useUiStore((s) => s.setMusicPlaying);
  const setVolume = useUiStore((s) => s.setMusicVolume);
  // 音频真正开始播放后才把图标切成「播放中」，避免自动播放被拦截时误报
  const [started, setStarted] = useState(false);
  const audible = playing && started;
  // 服务端按「可调」渲染，客户端水合后按实测结果决定是否显示音量按钮
  const showVolume = useSyncExternalStore(subscribeNever, canAdjustVolume, () => true);

  // 水合后：同步初始音量；默认开启时尝试播放，被浏览器策略拦截则等首次手势补播
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !hydrated) return;
    audio.volume = useUiStore.getState().musicVolume;
    if (!useUiStore.getState().musicPlaying) return;

    let cancelled = false;
    const gestureEvents = ["pointerdown", "keydown"] as const;
    const cleanup = () => {
      for (const event of gestureEvents) {
        window.removeEventListener(event, handleGesture, { capture: true });
      }
    };
    function handleGesture(event: Event) {
      if (!useUiStore.getState().musicPlaying) {
        cleanup();
        return;
      }
      if (!audio || !audio.paused) {
        cleanup();
        return;
      }
      // 首个手势若正好点播放键，交给按钮自身的 click 处理，避免先播又立刻被暂停
      if (event.target instanceof Element && event.target.closest("[data-music-toggle]")) return;
      void audio.play().then(cleanup).catch(() => {});
    }
    const armGestureRetry = () => {
      if (cancelled) return;
      for (const event of gestureEvents) {
        window.addEventListener(event, handleGesture, { capture: true });
      }
    };
    void audio.play().then(cleanup).catch(armGestureRetry);
    return () => {
      cancelled = true;
      cleanup();
    };
  }, [hydrated]);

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
      // 浏览器可能在用户手势前拒绝播放；保持原状态，后续手势可重试。
    }
  }

  const playLabel = audible
    ? t("关闭背景音乐", "Pause background music")
    : t("播放背景音乐", "Play background music");
  const trackName = t("巴赫《哥德堡变奏曲》咏叹调", "Bach · Goldberg Variations, Aria");
  const volumeLabel = t("调节背景音乐音量", "Adjust background music volume");

  return (
    <>
      <audio
        ref={audioRef}
        src={TRACK_SRC}
        loop
        preload="none"
        onPlay={() => {
          setStarted(true);
          setPlaying(true);
        }}
        onPause={() => {
          setStarted(false);
          setPlaying(false);
        }}
      />
      <div className="relative flex items-center gap-0.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="chromeless"
              size="floating"
              onClick={togglePlayback}
              aria-label={playLabel}
              aria-pressed={audible}
              data-music-toggle
            >
              {/* 播放中显示声波、暂停时显示音符；颜色由 aria-pressed 切到墨蓝 */}
              {audible ? (
                <AudioLines className="size-[17px]" strokeWidth={1.6} aria-hidden />
              ) : (
                <EighthNote className="size-[17px]" strokeWidth={1.6} aria-hidden />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {playLabel} · {trackName}
          </TooltipContent>
        </Tooltip>

        {showVolume && (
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
                      <VolumeX className="size-[17px]" strokeWidth={1.6} />
                    ) : (
                      <Volume2 className="size-[17px]" strokeWidth={1.6} />
                    )}
                  </Button>
                </PopoverTrigger>
              </TooltipTrigger>
              <TooltipContent>{volumeLabel}</TooltipContent>
            </Tooltip>

            <PopoverContent className="w-44">
              <div className="flex items-center justify-between pb-2 text-xs text-ink-faint">
                <span>{t("音量", "Volume")}</span>
                <span className="tabular text-ink">{Math.round(volume * 100)}</span>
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
        )}
      </div>
    </>
  );
}

"use client";

import { create } from "zustand";

export type Theme = "dark" | "light";

const THEME_KEY = "theme";
const MUSIC_ENABLED_KEY = "site-music-enabled";
const MUSIC_VOLUME_KEY = "site-music-volume";

/**
 * 全站 UI 状态（zustand）。
 * 只放「跨组件读取 / 需要脱离组件树存在」的偏好：主题、音乐、命令终端开关。
 * 语言与简历数据仍由 LanguageProvider 提供（它是内容层，不是 UI 偏好）。
 */
type UiState = {
  theme: Theme;
  /** 首帧水合后从 DOM / localStorage 恢复，避免 SSR 与客户端不一致 */
  hydrated: boolean;
  musicPlaying: boolean;
  musicVolume: number;
  paletteOpen: boolean;
  hydrate: () => void;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  setMusicPlaying: (playing: boolean) => void;
  setMusicVolume: (volume: number) => void;
  setPaletteOpen: (open: boolean) => void;
};

function readStoredVolume() {
  try {
    const stored = localStorage.getItem(MUSIC_VOLUME_KEY);
    if (stored === null) return 0.6;
    const raw = Number(stored);
    return Number.isFinite(raw) && raw >= 0 && raw <= 1 ? raw : 0.6;
  } catch {
    return 0.6;
  }
}

export const useUiStore = create<UiState>((set, get) => ({
  theme: "light",
  hydrated: false,
  musicPlaying: false,
  musicVolume: 0.6,
  paletteOpen: false,

  hydrate: () => {
    const theme: Theme =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light";
    let playing = false;
    try {
      playing = localStorage.getItem(MUSIC_ENABLED_KEY) === "1";
    } catch {}
    set({
      theme,
      musicPlaying: playing,
      musicVolume: readStoredVolume(),
      hydrated: true,
    });
  },

  setTheme: (theme) => {
    const root = document.documentElement;
    if (theme === "dark") root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");
    root.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
    set({ theme });
  },

  toggleTheme: () => get().setTheme(get().theme === "dark" ? "light" : "dark"),

  setMusicPlaying: (playing) => {
    try {
      if (playing) localStorage.setItem(MUSIC_ENABLED_KEY, "1");
      else localStorage.removeItem(MUSIC_ENABLED_KEY);
    } catch {}
    set({ musicPlaying: playing });
  },

  setMusicVolume: (volume) => {
    const clamped = Math.min(1, Math.max(0, Number(volume.toFixed(2))));
    try {
      localStorage.setItem(MUSIC_VOLUME_KEY, String(clamped));
    } catch {}
    set({ musicVolume: clamped });
  },

  setPaletteOpen: (open) => set({ paletteOpen: open }),
}));

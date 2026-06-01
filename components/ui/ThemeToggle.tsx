"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";

type Theme = "dark" | "light";

function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "dark") root.setAttribute("data-theme", "dark");
  else root.removeAttribute("data-theme");
  root.style.colorScheme = theme;
}

export function ThemeToggle() {
  const { t } = useLanguage();
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const saved = (localStorage.getItem("theme") as Theme | null) ?? "light";
    apply(saved);
    // 推迟 setState，避免在 effect 体内同步触发级联渲染
    const raf = requestAnimationFrame(() => setTheme(saved));
    return () => cancelAnimationFrame(raf);
  }, []);

  function toggle(e: React.MouseEvent) {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const run = () => {
      setTheme(next);
      apply(next);
      try {
        localStorage.setItem("theme", next);
      } catch {}
    };
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced || !doc.startViewTransition) {
      run();
      return;
    }
    // 从点击点做圆形扩散切换主题
    const root = document.documentElement;
    const r = Math.hypot(
      Math.max(e.clientX, window.innerWidth - e.clientX),
      Math.max(e.clientY, window.innerHeight - e.clientY),
    );
    root.style.setProperty("--vt-x", `${e.clientX}px`);
    root.style.setProperty("--vt-y", `${e.clientY}px`);
    root.style.setProperty("--vt-r", `${r}px`);
    doc.startViewTransition(run);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        theme === "dark"
          ? t("切换到亮色", "Switch to light theme")
          : t("切换到暗色", "Switch to dark theme")
      }
      className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg-elevated/80 text-fg-muted backdrop-blur transition-colors hover:border-accent hover:text-fg"
    >
      {theme === "dark" ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

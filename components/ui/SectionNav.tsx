"use client";

import { useEffect, useRef, useState } from "react";

// 与 app/page.tsx 的 section id 一一对应（按滚动顺序）
const SECTIONS = [
  { id: "hero", label: "首页" },
  { id: "about", label: "关于" },
  { id: "skills", label: "技能" },
  { id: "timeline", label: "轨迹" },
  { id: "playground", label: "闯关" },
  { id: "projects", label: "项目" },
  { id: "panel", label: "数据" },
  { id: "ask", label: "问 AI" },
  { id: "contact", label: "联系" },
];

/**
 * 全站导航：顶部滚动进度条 + 右侧章节圆点（scroll-spy + 点击直达）。
 * 进度条用 transform 直写 ref（不触发 re-render）；高亮用 IntersectionObserver 取跨过视口中线的 section。
 */
export function SectionNav() {
  const barRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(SECTIONS[0]!.id);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const lenis = window.__lenis;
    lenis?.on("scroll", update);

    // 哪个 section 跨过视口竖直中线就算当前章节
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    }

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      lenis?.off("scroll", update);
      io.disconnect();
    };
  }, []);

  function go(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    const lenis = window.__lenis;
    if (lenis) lenis.scrollTo(el);
    else el.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <div
        ref={barRef}
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-accent to-accent-glow"
      />
      <nav
        aria-label="章节导航"
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 md:flex"
      >
        {SECTIONS.map((s) => {
          const on = active === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => go(s.id)}
              aria-label={s.label}
              aria-current={on ? "true" : undefined}
              className="group flex items-center gap-2"
            >
              <span
                className={`font-mono text-[10px] tracking-wide transition-opacity ${
                  on
                    ? "text-accent-glow opacity-100"
                    : "text-fg-muted opacity-0 group-hover:opacity-100"
                }`}
              >
                {s.label}
              </span>
              <span
                className={`h-2 w-2 rounded-full border transition-all ${
                  on
                    ? "scale-125 border-accent bg-accent shadow-[0_0_10px_var(--accent-glow)]"
                    : "border-fg-muted/50 group-hover:border-accent"
                }`}
              />
            </button>
          );
        })}
      </nav>
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// 与 app/page.tsx 的 section id 一一对应（按滚动顺序）
const SECTIONS = [
  { id: "hero", zh: "首页", en: "Home" },
  { id: "about", zh: "关于", en: "About" },
  { id: "skills", zh: "技能", en: "Skills" },
  { id: "stack", zh: "全栈", en: "Full-stack" },
  { id: "timeline", zh: "轨迹", en: "Career" },
  { id: "playground", zh: "闯关", en: "Journey" },
  { id: "projects", zh: "项目", en: "Projects" },
  { id: "panel", zh: "数据", en: "Data" },
  { id: "ask", zh: "问 AI", en: "Ask AI" },
  { id: "contact", zh: "联系", en: "Contact" },
];

/**
 * 全站导航：顶部滚动进度条 + 右侧章节圆点（scroll-spy + 点击直达）。
 * 进度条用 transform 直写 ref（不触发 re-render）；高亮用 IntersectionObserver 取跨过视口中线的 section。
 */
export function SectionNav() {
  const { t } = useLanguage();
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
        className="hairline-glow pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left scale-x-0 shadow-[0_0_12px_var(--aurora-1)]"
      />
      <nav
        aria-label={t("章节导航", "Section navigation")}
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 md:flex"
      >
        {SECTIONS.map((s) => {
          const on = active === s.id;
          const label = t(s.zh, s.en);
          return (
            <Tooltip key={s.id}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => go(s.id)}
                  aria-label={label}
                  aria-current={on ? "true" : undefined}
                  className="group flex h-6 w-6 items-center justify-center"
                >
                  <span
                    className={`h-2 w-2 rounded-full border transition-all ${
                      on
                        ? "scale-125 border-accent bg-accent shadow-[0_0_14px_var(--aurora-1)]"
                        : "border-fg-muted/50 group-hover:border-accent"
                    }`}
                  />
                </button>
              </TooltipTrigger>
              <TooltipContent side="left" align="center">
                {label}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </nav>
    </>
  );
}

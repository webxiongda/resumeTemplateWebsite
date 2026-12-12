"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";

// 与 app/page.tsx 的 section id 一一对应（按滚动顺序）；首屏与留言簿不进导航
const LINKS = [
  { id: "about", zh: "关于", en: "About" },
  { id: "timeline", zh: "履历", en: "Career" },
  { id: "projects", zh: "作品", en: "Work" },
  { id: "skills", zh: "能力", en: "Skills" },
  { id: "stack", zh: "实验室", en: "Lab" },
  { id: "ask", zh: "问答", en: "Ask" },
  { id: "contact", zh: "联系", en: "Contact" },
];

/**
 * 顶部胶囊导航：左侧署名，中间章节链接（scroll-spy 高亮），右侧放开关（由 layout 以 children 传入）。
 * 锚点跳转交给 Lenis 的 anchors 选项；页面滚动离开顶部后才显出描边与阴影。
 */
export function SectionNav({ children }: { children?: React.ReactNode }) {
  const { resume, t } = useLanguage();
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const nav = navRef.current;
    const onScroll = () => {
      nav?.setAttribute("data-scrolled", window.scrollY > 12 ? "true" : "false");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // 哪个 section 跨过视口竖直中线就算当前章节；首屏与未列出的区块不高亮任何链接
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          setActive(LINKS.some((l) => l.id === e.target.id) ? e.target.id : null);
        }
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    for (const el of document.querySelectorAll("main section[id]")) io.observe(el);

    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-6 md:pt-4">
      <nav
        ref={navRef}
        aria-label={t("主导航", "Main navigation")}
        className="nav-pill pointer-events-auto mx-auto max-w-[1080px]"
      >
        <a href="#hero" className="nav-brand">
          {resume.profile.name}
        </a>
        <ul className="ml-auto hidden items-center gap-6 lg:flex">
          {LINKS.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                className="nav-link"
                aria-current={active === l.id ? "true" : undefined}
              >
                {t(l.zh, l.en)}
              </a>
            </li>
          ))}
        </ul>
        <div className="ml-auto flex items-center gap-0.5 lg:ml-2">{children}</div>
      </nav>
    </header>
  );
}

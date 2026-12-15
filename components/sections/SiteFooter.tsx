"use client";

import { Seal } from "@/components/ui/Seal";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useUiStore } from "@/lib/store";

/** 页脚：暖深色反白，署名 + 名章、定位、版权与技术说明；命令行终端的入口也放在这里。 */
export function SiteFooter() {
  const { resume, t } = useLanguage();
  const { name, titles, email, location, keywords } = resume.profile;
  const setPaletteOpen = useUiStore((s) => s.setPaletteOpen);

  return (
    <footer className="site-footer">
      <div className="page-wrap py-16 md:py-20">
        {/* 收尾回扣：三个关键词 + 关于区主题句，让访客带着同一组词离开 */}
        <div className="footer-closing">
          <p className="footer-closing-words">
            {keywords.map((k) => k.word).join(" · ")}
          </p>
          <p className="footer-closing-theme footer-muted">
            {t("把 AI\u00a0Agent 做成能交付的工程", "Turning AI\u00a0agents into work that ships")}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-8">
          <div className="flex items-center gap-4">
            <Seal size={40} />
            <div>
              <p className="text-[1.375rem] leading-snug">{name}</p>
              <p className="footer-muted mt-1 text-[14px]">
                {titles[0]} · {titles[1]} · {location}
              </p>
            </div>
          </div>
          <a href={`mailto:${email}`} className="footer-muted text-[15px] underline underline-offset-4">
            {email}
          </a>
        </div>

        <div className="footer-rule mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-6 text-[13px]">
          <p className="footer-muted">
            © {new Date().getFullYear()} {name} ·{" "}
            {t(
              "本站以 Next.js 16、Prisma 与 DeepSeek 构建",
              "Built with Next.js 16, Prisma, and DeepSeek",
            )}
          </p>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="footer-muted hidden md:block"
          >
            {t("按 ~ 打开命令行", "Press ~ for the terminal")}
          </button>
        </div>
      </div>
    </footer>
  );
}

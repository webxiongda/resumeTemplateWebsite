"use client";

import { BlurFade } from "@/components/effects/BlurFade";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function About() {
  const { resume, t } = useLanguage();
  const { summary } = resume.profile;
  const { strengths } = resume;

  return (
    <section
      id="about"
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-28 md:py-36"
    >
      <BlurFade>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
          / {t("关于我", "About")}
        </p>
      </BlurFade>

      <BlurFade delay={0.1}>
        <p className="mt-6 max-w-3xl text-balance text-xl leading-relaxed text-fg sm:text-2xl">
          {summary}
        </p>
      </BlurFade>

      <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {strengths.map((s, i) => (
          <BlurFade key={s.title} delay={0.1 + i * 0.08}>
            <article className="group h-full rounded-2xl border border-border bg-bg-elevated/60 p-6 transition-colors hover:border-accent/50">
              <div className="mb-3 flex items-center gap-2">
                <span className="font-mono text-xs text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-base font-semibold text-fg">{s.title}</h3>
              </div>
              <p className="text-sm leading-relaxed text-fg-muted">{s.desc}</p>
            </article>
          </BlurFade>
        ))}
      </div>
    </section>
  );
}

"use client";

import { BlurFade } from "@/components/effects/BlurFade";
import { GlowCard } from "@/components/effects/GlowCard";
import { TextReveal } from "@/components/effects/TextReveal";
import { useLanguage } from "@/components/providers/LanguageProvider";

// Bento 跨度：6 张卡在 lg 下按 2+1+1 / 1+1+2 排布，形成错落层次
const BENTO_SPANS = [
  "lg:col-span-2",
  "lg:col-span-1",
  "lg:col-span-1",
  "lg:col-span-1",
  "lg:col-span-1",
  "lg:col-span-2",
];

export function About() {
  const { resume, t } = useLanguage();
  const { summary } = resume.profile;
  const { strengths } = resume;

  return (
    <section
      id="about"
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-20 md:py-28"
    >
      <BlurFade>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
          / {t("关于我", "About")}
        </p>
      </BlurFade>

      <TextReveal
        text={summary}
        className="mt-6 max-w-3xl text-balance text-xl leading-relaxed text-fg sm:text-2xl"
      />

      <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {strengths.map((s, i) => (
          <BlurFade
            key={s.title}
            delay={0.08 + i * 0.06}
            className={BENTO_SPANS[i % BENTO_SPANS.length]}
          >
            <GlowCard className="h-full rounded-2xl border border-border bg-bg-elevated/70 p-6 transition-colors hover:border-accent/50">
              <span
                aria-hidden
                className="hairline-glow absolute left-6 right-6 top-0 h-px opacity-60"
              />
              <div className="mb-3 flex items-center gap-2">
                <span className="font-mono text-xs text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-base font-semibold text-fg">{s.title}</h3>
              </div>
              <p className="text-sm leading-relaxed text-fg-muted">{s.desc}</p>
            </GlowCard>
          </BlurFade>
        ))}
      </div>
    </section>
  );
}

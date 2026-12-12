"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function Timeline() {
  const reduced = useReducedMotionPref();
  const { language, resume, t } = useLanguage();
  const { experience } = resume;
  const rootRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced || !rootRef.current) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // 进度线由上至下填充
      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top 70%",
              end: "bottom 80%",
              scrub: 0.5,
            },
          },
        );
      }
      // 每条经历逐个点亮
      gsap.utils.toArray<HTMLElement>(".tl-item").forEach((item) => {
        gsap.fromTo(
          item,
          { y: 36 },
          {
            y: 0,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: { trigger: item, start: "top 85%" },
          },
        );
        // 进度线到达时节点「点亮」弹一下
        const node = item.querySelector(".tl-node");
        if (node) {
          gsap.fromTo(
            node,
            { scale: 0.3 },
            {
              scale: 1,
              duration: 0.5,
              ease: "back.out(3)",
              scrollTrigger: { trigger: item, start: "top 85%" },
            },
          );
        }
      });
    }, rootRef);

    return () => ctx.revert();
  }, [language, reduced]);

  return (
    <section
      id="timeline"
      className="relative mx-auto w-full max-w-4xl scroll-mt-24 px-6 py-20 md:py-28"
    >
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
        / {t("职业轨迹", "Career")}
      </p>
      <h2 className="section-heading mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        {t("从前端深耕到 AI 全栈", "From frontend depth to AI full-stack")}
      </h2>

      <div ref={rootRef} className="relative mt-14 pl-8 sm:pl-10">
        {/* 轨道底线 */}
        <div className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px bg-border sm:left-[9px]" />
        {/* 进度线 */}
        <div
          ref={lineRef}
          className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px origin-top bg-[linear-gradient(180deg,var(--aurora-2),var(--aurora-1),var(--aurora-3))] shadow-[0_0_10px_var(--aurora-1)] sm:left-[9px]"
          style={{ transform: reduced ? undefined : "scaleY(0)" }}
        />

        <div className="space-y-12">
          {experience.map((exp) => (
            <div
              key={exp.company + exp.period}
              className="tl-item relative"
            >
              {/* 节点 */}
              <span
                className={`tl-node absolute -left-8 top-1.5 h-3.5 w-3.5 rounded-full border-2 sm:-left-10 ${
                  exp.highlight
                    ? "animate-pulse border-accent bg-accent shadow-[0_0_16px_2px_var(--accent-glow)]"
                    : "border-fg-muted bg-bg"
                }`}
              />
              <motion.article
                whileHover={reduced ? undefined : { y: -6 }}
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
                className={`surface-card rounded-2xl border p-6 transition-shadow hover:shadow-[0_16px_50px_-18px_var(--aurora-1)] ${
                  exp.highlight
                    ? "border-accent/60 bg-accent/[0.06]"
                    : "border-border bg-bg-elevated/50"
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-lg font-semibold text-fg">
                    {exp.company}
                    {exp.highlight && (
                      <span className="ml-2 rounded-full bg-accent/20 px-2 py-0.5 align-middle text-[10px] font-medium tracking-wide text-accent-glow">
                        {t("当前主线", "Current")}
                      </span>
                    )}
                  </h3>
                  <span className="font-mono text-xs text-fg-muted">
                    {exp.period}
                  </span>
                </div>
                <p className="mt-1 text-sm text-accent-glow">{exp.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-fg-muted">
                  {exp.focus}
                </p>
              </motion.article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

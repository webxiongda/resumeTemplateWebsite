"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  type Variants,
} from "motion/react";
import dynamic from "next/dynamic";
import { Spotlight } from "@/components/effects/Spotlight";
import { Marquee } from "@/components/effects/Marquee";
import { BorderBeam } from "@/components/effects/BorderBeam";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  DURATION,
  EASE,
  STAGGER,
  fadeInUp,
  staggerContainer,
} from "@/lib/motion";

// 粒子背景仅客户端按需加载，不进首屏关键路径
const ParticleField = dynamic(
  () => import("@/components/effects/ParticleField").then((m) => m.ParticleField),
  { ssr: false },
);

// Hero 名字逐字入场：标题作为 stagger 容器，每个字依次上浮 + 去模糊
const titleStagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER } },
};
const charVariant: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: DURATION.base, ease: EASE.out },
  },
};

export function Hero() {
  const reduced = useReducedMotionPref();
  const { resume, t } = useLanguage();
  const { name, titles, location, yearsOfExperience } = resume.profile;
  // 全部技能拍平，喂给 Hero 的滚动跑马灯
  const allSkills = Object.values(resume.skills).flat();
  const chars = Array.from(name);

  // Hero 滚动进度：用于让底部「向下滚动」提示随下滑渐隐
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const cueOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden px-6"
    >
      {/* 背景网格 + 聚光 */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.12),transparent_60%)]" />
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.18] [background-image:linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
        aria-hidden="true"
      />
      <ParticleField />
      <Spotlight className="-top-40 left-0 md:-top-20 md:left-60" />

      <motion.div
        variants={staggerContainer(0.12, 0.1)}
        initial={reduced ? false : "hidden"}
        animate="visible"
        className="relative z-10 flex flex-col items-center text-center"
      >
        <motion.p
          variants={fadeInUp}
          className="mb-6 font-mono text-sm uppercase tracking-[0.3em] text-fg-muted sm:text-base"
        >
          {t(
            `${location} · ${yearsOfExperience}经验`,
            `${location} · ${yearsOfExperience}`,
          )}
        </motion.p>

        <motion.h1
          variants={titleStagger}
          className="flex flex-wrap justify-center text-6xl font-semibold tracking-tight sm:text-7xl md:text-8xl"
        >
          {chars.map((ch, i) => (
            <motion.span
              key={i}
              variants={charVariant}
              className="bg-gradient-to-r from-fg via-accent-glow to-fg bg-[length:200%_auto] bg-clip-text text-transparent [animation:name-sheen_6s_linear_infinite]"
            >
              {ch}
            </motion.span>
          ))}
        </motion.h1>

        <div className="mt-8 h-8 sm:h-10">
          <RotatingTitle reduced={reduced} titles={titles} />
        </div>

        <motion.div variants={fadeInUp} className="mt-10 w-full max-w-3xl">
          <Marquee items={allSkills} />
        </motion.div>

        <motion.div
          variants={fadeInUp}
          className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
        >
          <a
            href="#contact"
            className="relative rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-white shadow-[0_0_30px_-5px_var(--accent-glow)] transition-transform hover:scale-[1.03]"
          >
            <BorderBeam />
            {t("联系我", "Contact me")}
          </a>
          <a
            href="#playground"
            className="relative rounded-full border border-border px-6 py-2.5 text-sm font-medium text-fg-muted transition-colors hover:border-accent hover:text-fg"
          >
            <BorderBeam duration={5} />
            {t("看项目", "View projects")}
          </a>
        </motion.div>
      </motion.div>

      {/* 向下滚动提示：可点击锚点 + 持续跳动，强化「往下滑」的引导；随下滑渐隐 */}
      <motion.div
        style={reduced ? undefined : { opacity: cueOpacity }}
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
      >
        <motion.a
          href="#about"
          aria-label={t("向下滚动到下一节", "Scroll to next section")}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: DURATION.slow, delay: reduced ? 0 : 1.4 }}
          className="group flex flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-fg-muted transition-colors hover:text-fg"
        >
          <span>{t("滚动", "Scroll")}</span>
          <motion.svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-accent-glow drop-shadow-[0_0_6px_var(--accent-glow)]"
            animate={reduced ? undefined : { y: [0, 8, 0], opacity: [0.6, 1, 0.6] }}
            transition={
              reduced
                ? undefined
                : { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
            }
          >
            <path d="M6 9l6 6 6-6" />
          </motion.svg>
        </motion.a>
      </motion.div>
    </section>
  );
}

/** 在多个 title 之间平滑上下翻动；reduced-motion 时只显示第一个，无动画。 */
function RotatingTitle({
  reduced,
  titles,
}: {
  reduced: boolean;
  titles: readonly string[];
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setIndex((p) => (p + 1) % titles.length), 2600);
    return () => clearInterval(t);
  }, [reduced, titles.length]);

  if (reduced) {
    return (
      <p className="text-lg font-medium text-accent-glow sm:text-xl">
        {titles[0]}
      </p>
    );
  }

  return (
    <div className="relative h-full">
      <AnimatePresence>
        <motion.p
          key={index}
          initial={{ x: "-50%", y: "120%", opacity: 0 }}
          animate={{ x: "-50%", y: "0%", opacity: 1 }}
          exit={{ x: "-50%", y: "-120%", opacity: 0 }}
          transition={{ duration: DURATION.base, ease: EASE.outExpo }}
          className="absolute left-1/2 whitespace-nowrap text-lg font-medium text-accent-glow sm:text-xl"
        >
          {titles[index]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

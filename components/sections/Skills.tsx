"use client";

import { useRef, useState } from "react";
import { AnimatedBeam } from "@/components/effects/AnimatedBeam";
import { NumberTicker } from "@/components/effects/NumberTicker";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function Skills() {
  const { resume, t } = useLanguage();
  const categories = Object.entries(resume.skills) as [string, readonly string[]][];
  const projectCount = resume.experience.reduce(
    (count, experience) => count + experience.projects.length,
    0,
  );
  const platformCount = resume.skills.多端移动端.length - 2;
  const years = Number.parseInt(resume.profile.yearsOfExperience, 10) || 0;
  // 对称拓扑：前端两类在左、后端两类在右，AI 应用开发作为中枢连接两侧
  const HUB_INDEX = 2;
  const left = categories.slice(0, HUB_INDEX);
  const hub = categories[HUB_INDEX]!;
  const right = categories.slice(HUB_INDEX + 1);
  const containerRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  // 稳定的 RefObject 数组（只创建一次），供 AnimatedBeam 依赖
  const [nodeRefs] = useState(() =>
    categories.map(() => ({ current: null as HTMLDivElement | null })),
  );
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section
      id="skills"
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-20 md:py-28"
    >
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
        / {t("技能栈", "Skills")}
      </p>
      <h2 className="section-heading mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        {t("前端与后端对称，AI 在中间连通", "Frontend and backend in balance, AI in the middle")}
      </h2>

      {/* 统计 ticker */}
      <div className="mt-10 grid grid-cols-3 gap-4">
        <Stat value={years} suffix={t(" 年+", "+ yrs")} label={t("研发经验", "Engineering experience")} />
        <Stat value={projectCount} suffix="" label={t("代表项目", "Projects")} />
        <Stat value={platformCount} suffix={t(" 端", " platforms")} label={t("多端合一覆盖", "Multi-platform coverage")} />
      </div>

      {/* 拓扑图 */}
      <div
        ref={containerRef}
        className="relative mt-16 grid grid-cols-1 items-center gap-8 md:grid-cols-[1fr_auto_1fr]"
      >
        {/* 左列：前端 */}
        <div className="flex flex-col gap-6 md:items-end">
          <SideLabel text={t("前端 · Frontend", "Frontend")} color="var(--aurora-2)" align="end" />
          {left.map(([cat, skills], i) => (
            <CategoryNode
              key={cat}
              nodeRef={nodeRefs[i]!}
              cat={translateCategory(cat, t)}
              skills={skills}
              align="end"
              index={i}
              hovered={hovered}
              setHovered={setHovered}
            />
          ))}
        </div>

        {/* 中心 hub：AI 应用开发 */}
        <div
          ref={hubRef}
          onMouseEnter={() => setHovered(HUB_INDEX)}
          onMouseLeave={() => setHovered(null)}
          className={`z-10 mx-auto flex w-full max-w-xs flex-col md:w-60 items-center justify-center rounded-2xl border bg-accent/10 p-4 text-center transition-all duration-300 ${
            hovered !== null
              ? "scale-[1.04] border-accent bg-accent/20 hub-glow-active"
              : "border-accent/60 hub-glow-idle"
          }`}
        >
          <span className="font-mono text-[10px] uppercase tracking-widest text-accent-glow">
            core · AI
          </span>
          <span className="mt-1 text-sm font-semibold leading-tight text-fg">
            {translateCategory(hub[0], t)}
          </span>
          <div className="mt-3 flex flex-wrap justify-center gap-1">
            {hub[1].map((s) => (
              <span
                key={s}
                className="rounded-md bg-bg/80 px-1.5 py-0.5 font-mono text-[10px] text-fg-muted"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* 右列：后端 */}
        <div className="flex flex-col gap-6 md:items-start">
          <SideLabel text={t("后端 · Backend", "Backend")} color="var(--aurora-3)" align="start" />
          {right.map(([cat, skills], i) => (
            <CategoryNode
              key={cat}
              nodeRef={nodeRefs[HUB_INDEX + 1 + i]!}
              cat={translateCategory(cat, t)}
              skills={skills}
              align="start"
              index={HUB_INDEX + 1 + i}
              hovered={hovered}
              setHovered={setHovered}
            />
          ))}
        </div>

        {/* 光束：hub ↔ 两侧每个分类（hub 自己不连） */}
        {categories.map((_, i) =>
          i === HUB_INDEX ? null : (
            <AnimatedBeam
              key={i}
              containerRef={containerRef}
              fromRef={hubRef}
              toRef={nodeRefs[i]!}
              delay={i * 0.4}
              curvature={i < HUB_INDEX ? 18 : -18}
              highlighted={hovered === i || hovered === HUB_INDEX}
            />
          ),
        )}
      </div>
    </section>
  );
}

function translateCategory(cat: string, t: (zh: string, en: string) => string) {
  const labels: Record<string, string> = {
    前端工程: "Frontend Engineering",
    多端移动端: "Multi-platform Mobile",
    AI应用开发: "AI Application Development",
    后端服务: "Backend Services",
    数据与DevOps: "Data & DevOps",
  };
  return t(cat, labels[cat] ?? cat);
}

function SideLabel({
  text,
  color,
  align,
}: {
  text: string;
  color: string;
  align: "start" | "end";
}) {
  return (
    <p
      className={`flex w-full max-w-xs items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] ${
        align === "end" ? "md:flex-row-reverse md:text-right" : ""
      }`}
      style={{ color }}
    >
      <span className="h-2 w-2 rounded-full" style={{ background: color, boxShadow: `0 0 10px ${color}` }} />
      {text}
    </p>
  );
}

function Stat({
  value,
  suffix,
  label,
}: {
  value: number;
  suffix: string;
  label: string;
}) {
  return (
    <div className="surface-card rounded-2xl border border-border bg-bg-elevated/50 p-5 text-center">
      <div className="font-mono text-3xl font-semibold text-accent-glow sm:text-4xl">
        <NumberTicker value={value} suffix={suffix} />
      </div>
      <div className="mt-2 text-xs text-fg-muted">{label}</div>
    </div>
  );
}

function CategoryNode({
  nodeRef,
  cat,
  skills,
  align,
  index,
  hovered,
  setHovered,
}: {
  nodeRef: { current: HTMLDivElement | null };
  cat: string;
  skills: readonly string[];
  align: "start" | "end";
  index: number;
  hovered: number | null;
  setHovered: (i: number | null) => void;
}) {
  const active = hovered === index;
  return (
    <div
      ref={nodeRef}
      onMouseEnter={() => setHovered(index)}
      onMouseLeave={() => setHovered(null)}
      className={`surface-card w-full max-w-xs rounded-xl border bg-bg-elevated/70 p-4 transition-all duration-300 ${
        active
          ? "-translate-y-0.5 border-accent/70 shadow-[0_0_30px_-10px_var(--accent-glow)]"
          : "border-border"
      } ${align === "end" ? "md:text-right" : "md:text-left"}`}
    >
      <p className="text-sm font-semibold text-fg">{cat}</p>
      <div
        className={`mt-2 flex flex-wrap gap-1.5 ${
          align === "end" ? "md:justify-end" : "md:justify-start"
        }`}
      >
        {skills.map((s) => (
          <span
            key={s}
            className="rounded-md bg-bg px-2 py-0.5 font-mono text-[11px] text-fg-muted"
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

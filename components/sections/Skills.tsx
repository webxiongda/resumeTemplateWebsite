"use client";

import { useRef, useState } from "react";
import { AnimatedBeam } from "@/components/effects/AnimatedBeam";
import { NumberTicker } from "@/components/effects/NumberTicker";
import { resume } from "@/content/resume";

const categories = Object.entries(resume.skills) as [string, readonly string[]][];

// 派生统计
const projectCount = resume.experience.reduce(
  (n, e) => n + e.projects.length,
  0,
);
const platformCount = resume.skills.多端移动端.filter((s) =>
  /小程序|H5|鸿蒙/.test(s),
).length;

export function Skills() {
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
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-28 md:py-36"
    >
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
        / 技能栈
      </p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        一张连成网络的能力图
      </h2>

      {/* 统计 ticker */}
      <div className="mt-10 grid grid-cols-3 gap-4">
        <Stat value={7} suffix=" 年+" label="前端研发经验" />
        <Stat value={projectCount} suffix="" label="代表项目" />
        <Stat value={platformCount} suffix=" 端" label="多端合一覆盖" />
      </div>

      {/* 拓扑图 */}
      <div
        ref={containerRef}
        className="relative mt-16 grid grid-cols-1 items-center gap-8 md:grid-cols-[1fr_auto_1fr]"
      >
        {/* 左列 */}
        <div className="flex flex-col gap-6 md:items-end">
          {categories.slice(0, 3).map(([cat, skills], i) => (
            <CategoryNode
              key={cat}
              nodeRef={nodeRefs[i]!}
              cat={cat}
              skills={skills}
              align="end"
              index={i}
              hovered={hovered}
              setHovered={setHovered}
            />
          ))}
        </div>

        {/* 中心 hub */}
        <div
          ref={hubRef}
          className={`z-10 mx-auto flex h-24 w-24 flex-col items-center justify-center rounded-2xl border bg-accent/10 transition-all duration-300 ${
            hovered !== null
              ? "scale-110 border-accent bg-accent/20 shadow-[0_0_60px_-6px_var(--accent-glow)]"
              : "border-accent/60 shadow-[0_0_40px_-8px_var(--accent-glow)]"
          }`}
        >
          <span className="font-mono text-[10px] uppercase tracking-widest text-accent-glow">
            core
          </span>
          <span className="mt-1 text-center text-sm font-semibold leading-tight text-fg">
            技能
            <br />
            中枢
          </span>
        </div>

        {/* 右列 */}
        <div className="flex flex-col gap-6 md:items-start">
          {categories.slice(3).map(([cat, skills], i) => (
            <CategoryNode
              key={cat}
              nodeRef={nodeRefs[i + 3]!}
              cat={cat}
              skills={skills}
              align="start"
              index={i + 3}
              hovered={hovered}
              setHovered={setHovered}
            />
          ))}
        </div>

        {/* 光束：hub ↔ 每个分类 */}
        {categories.map((_, i) => (
          <AnimatedBeam
            key={i}
            containerRef={containerRef}
            fromRef={hubRef}
            toRef={nodeRefs[i]!}
            delay={i * 0.4}
            curvature={i < 3 ? 18 : -18}
            highlighted={hovered === i}
          />
        ))}
      </div>
    </section>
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
    <div className="rounded-2xl border border-border bg-bg-elevated/50 p-5 text-center">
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
      className={`w-full max-w-xs rounded-xl border bg-bg-elevated/70 p-4 transition-all duration-300 ${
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

"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CardContainer, CardItem } from "@/components/effects/CardContainer";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { Project } from "@/content/resume";

export function Projects() {
  const { resume, t } = useLanguage();
  const projects = resume.experience.flatMap((experience) =>
    experience.projects.map((project) => ({
      ...project,
      company: experience.company,
      highlight: experience.highlight,
    })),
  );

  return (
    <section
      id="projects"
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-28 md:py-36"
    >
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
        / {t("代表项目", "Projects")}
      </p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        {t("从多端 C 端到 AI 研发提效", "From multi-platform products to AI efficiency")}
      </h2>

      <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
        {projects.map((p, i) => (
          <ProjectCard key={p.company + p.name} project={p} index={i} />
        ))}
      </div>
    </section>
  );
}

type ProjectCardData = Project & { company: string; highlight: boolean };

function ProjectCard({
  project,
  index,
}: {
  project: ProjectCardData;
  index: number;
}) {
  const reduced = useReducedMotionPref();
  const { t } = useLanguage();
  const [open, setOpen] = useState(true);
  const cardRef = useRef<HTMLDivElement>(null);

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 28 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.5,
        ease: "easeOut",
        delay: reduced ? 0 : Math.min(index * 0.07, 0.42),
      }}
      className="h-full"
    >
      <CardContainer className="h-full">
      <div
        ref={cardRef}
        onMouseMove={(e) => {
          if (reduced || !cardRef.current) return;
          const r = cardRef.current.getBoundingClientRect();
          cardRef.current.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
          cardRef.current.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
        }}
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border p-6 ${
          project.highlight
            ? "border-accent/50 bg-accent/[0.05]"
            : "border-border bg-bg-elevated/60"
        }`}
      >
        {!reduced && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(240px_circle_at_var(--spot-x,50%)_var(--spot-y,50%),color-mix(in_oklab,var(--accent)_16%,transparent),transparent_72%)]"
          />
        )}
        <CardItem translateZ={40} className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-fg-muted">
            {project.company}
          </span>
          {project.highlight && (
            <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-medium text-accent-glow">
              {t("主线", "Featured")}
            </span>
          )}
        </CardItem>

        <CardItem translateZ={60}>
          <h3 className="mt-2 text-lg font-semibold text-fg">{project.name}</h3>
        </CardItem>

        <CardItem translateZ={30}>
          <p className="mt-3 text-sm leading-relaxed text-fg-muted">
            {project.summary}
          </p>
        </CardItem>

        <CardItem translateZ={20} className="mt-4 flex flex-wrap gap-1.5">
          {project.stack.map((s) => (
            <span
              key={s}
              className="rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-fg-muted"
            >
              {s}
            </span>
          ))}
        </CardItem>

        <AnimatePresence initial={false}>
          {open && (
            <motion.ul
              initial={reduced ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduced ? undefined : { height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="mt-4 space-y-2 overflow-hidden border-t border-border pt-4"
            >
              {project.contributions.map((c, i) => (
                <li
                  key={i}
                  className="flex gap-2 text-[13px] leading-relaxed text-fg-muted"
                >
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  {c}
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>

        <CardItem translateZ={20} className="mt-auto pt-5">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="font-mono text-xs text-accent transition-colors hover:text-accent-glow"
          >
            {open
              ? t("收起 ↑", "Collapse ↑")
              : t(
                  `展开 ${project.contributions.length} 项贡献 ↓`,
                  `Expand ${project.contributions.length} contributions ↓`,
                )}
          </button>
        </CardItem>
      </div>
    </CardContainer>
    </motion.div>
  );
}

"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, LoaderCircle, X } from "lucide-react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

/**
 * 灵感：flohoeller/affectui（2026-11）——给 Agent 做的 UI：工具调用、执行轨迹、交接。
 * 每一步标明归属（前端 / 后端 / AI）、状态和真实耗时，耗时条按本次最长一步归一化。
 */
export type TraceSide = "fe" | "be" | "ai";
export type TraceStep = {
  id: string;
  side: TraceSide;
  label: string;
  detail?: string;
  status: "pending" | "running" | "done" | "error";
  ms?: number;
};

const SIDE_STYLE: Record<TraceSide, { label: string; color: string }> = {
  fe: { label: "FE", color: "var(--aurora-2)" },
  be: { label: "BE", color: "var(--aurora-3)" },
  ai: { label: "AI", color: "var(--aurora-1)" },
};

export function AgentTrace({ steps, title }: { steps: readonly TraceStep[]; title?: string }) {
  const reduced = useReducedMotionPref();
  const maxMs = Math.max(1, ...steps.map((s) => s.ms ?? 0));

  return (
    <div className="font-mono text-[11px]">
      {title && <p className="mb-2 uppercase tracking-[0.2em] text-fg-muted">{title}</p>}
      <div className="relative">
      <span aria-hidden className="absolute bottom-2 left-[9px] top-2 w-px bg-border" />
      <ol className="relative space-y-1.5">
        <AnimatePresence initial={false}>
          {steps.map((step) => {
            const side = SIDE_STYLE[step.side];
            return (
              <motion.li
                key={step.id}
                layout={!reduced}
                initial={reduced ? false : { opacity: 0, x: -8 }}
                animate={{ opacity: step.status === "pending" ? 0.5 : 1, x: 0 }}
                transition={{ duration: 0.25 }}
                className="relative flex items-center gap-2 pl-6"
              >
                <span
                  className="absolute left-0 flex h-[19px] w-[19px] items-center justify-center rounded-full border bg-bg-elevated"
                  style={{ borderColor: side.color }}
                >
                  {step.status === "running" && (
                    <LoaderCircle size={11} className="animate-spin" style={{ color: side.color }} aria-hidden />
                  )}
                  {step.status === "done" && <Check size={11} style={{ color: side.color }} aria-hidden />}
                  {step.status === "error" && <X size={11} className="text-red-500" aria-hidden />}
                </span>
                <span
                  className="rounded px-1 py-px text-[9px] font-semibold text-white"
                  style={{ background: side.color }}
                >
                  {side.label}
                </span>
                <span className="min-w-0 flex-1 truncate text-fg">
                  {step.label}
                  {step.detail && <span className="ml-1.5 text-fg-muted">{step.detail}</span>}
                </span>
                {step.ms !== undefined && (
                  <span className="flex shrink-0 items-center gap-1.5 text-fg-muted">
                    <span className="hidden h-1 w-14 overflow-hidden rounded-full bg-border sm:block">
                      <motion.span
                        className="block h-full rounded-full"
                        style={{ background: side.color }}
                        initial={reduced ? false : { width: 0 }}
                        animate={{ width: `${Math.max(4, (step.ms / maxMs) * 100)}%` }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                      />
                    </span>
                    {formatMs(step.ms)}
                  </span>
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
      </div>
    </div>
  );
}

export function formatMs(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
  if (ms >= 10) return `${Math.round(ms)}ms`;
  return `${ms.toFixed(1)}ms`;
}

/** Server-Timing 段名 → 人话标签（前后端两处共用）。 */
const STAGE_LABELS: Record<string, [string, string]> = {
  ratelimit: ["限流检查", "Rate limit"],
  validate: ["限流 + zod 校验", "Rate limit + zod"],
  db: ["数据库查询", "Database query"],
  prompt: ["组装简历上下文", "Build resume context"],
  upstream: ["大模型首包", "LLM first byte"],
  answer: ["命中预设回答", "Preset answer"],
};

export function stageLabel(name: string, t: (zh: string, en: string) => string): string {
  const known = STAGE_LABELS[name];
  return known ? t(known[0], known[1]) : name;
}

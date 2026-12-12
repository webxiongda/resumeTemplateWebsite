"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, LoaderCircle, X } from "lucide-react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

/**
 * 执行记录：每一步标明归属（前端 / 后端 / AI）、状态和真实耗时，耗时细线按本次最长一步归一化。
 * 排版按「账本」处理：等宽小字、细线，不用色块徽章；三方各用一种墨色（墨蓝 / 近黑 / 朱砂）。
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
  fe: { label: "FE", color: "var(--brand)" },
  be: { label: "BE", color: "var(--ink-strong)" },
  ai: { label: "AI", color: "var(--seal)" },
};

export function AgentTrace({ steps, title }: { steps: readonly TraceStep[]; title?: string }) {
  const reduced = useReducedMotionPref();
  const maxMs = Math.max(1, ...steps.map((s) => s.ms ?? 0));

  return (
    <div className="font-mono text-[12px] leading-relaxed">
      {title && <p className="mb-2 text-[11px] tracking-[0.12em] text-ink-faint">{title}</p>}
      <ol className="divide-y divide-rule">
        <AnimatePresence initial={false}>
          {steps.map((step) => {
            const side = SIDE_STYLE[step.side];
            return (
              <motion.li
                key={step.id}
                layout={!reduced}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: step.status === "pending" ? 0.5 : 1 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-[14px_22px_minmax(0,1fr)_auto] items-center gap-2 py-1.5"
              >
                <span className="flex items-center justify-center text-ink-faint">
                  {step.status === "running" && <LoaderCircle size={11} className="animate-spin" aria-hidden />}
                  {step.status === "done" && <Check size={11} aria-hidden />}
                  {step.status === "error" && <X size={11} className="text-destructive" aria-hidden />}
                </span>
                <span className="text-[10px] font-medium tracking-[0.06em]" style={{ color: side.color }}>
                  {side.label}
                </span>
                <span className="min-w-0 truncate text-ink-strong">
                  {step.label}
                  {step.detail && <span className="ml-1.5 text-ink-faint">{step.detail}</span>}
                </span>
                {step.ms !== undefined ? (
                  <span className="flex shrink-0 items-center gap-2 text-ink-faint">
                    <span className="hidden h-px w-14 bg-rule sm:block">
                      <motion.span
                        className="block h-px"
                        style={{ background: side.color }}
                        initial={reduced ? false : { width: 0 }}
                        animate={{ width: `${Math.max(4, (step.ms / maxMs) * 100)}%` }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                      />
                    </span>
                    <span className="tabular w-[4.5em] text-right">{formatMs(step.ms)}</span>
                  </span>
                ) : (
                  <span />
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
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

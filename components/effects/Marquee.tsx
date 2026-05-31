"use client";

import { motion } from "motion/react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

/**
 * 无限横向滚动跑马灯（Magic UI 风格，用 motion 实现）。
 * 内容复制两份，x 从 0% 平移到 -50% 即无缝循环。
 * reduced-motion 下不滚动，回退为居中换行平铺。
 */
export function Marquee({
  items,
  duration = 32,
}: {
  items: readonly string[];
  duration?: number;
}) {
  const reduced = useReducedMotionPref();

  if (reduced) {
    return (
      <div className="flex flex-wrap justify-center gap-2">
        {items.map((s) => (
          <Tag key={s} label={s} />
        ))}
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <motion.div
        className="flex w-max gap-3"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration, ease: "linear", repeat: Infinity }}
      >
        {[...items, ...items].map((s, i) => (
          <Tag key={i} label={s} duplicate={i >= items.length} />
        ))}
      </motion.div>
    </div>
  );
}

function Tag({ label, duplicate }: { label: string; duplicate?: boolean }) {
  return (
    <span
      aria-hidden={duplicate || undefined}
      className="shrink-0 rounded-full border border-border bg-bg-elevated/60 px-3.5 py-1.5 font-mono text-xs text-fg-muted backdrop-blur"
    >
      {label}
    </span>
  );
}

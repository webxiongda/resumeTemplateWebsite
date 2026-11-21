"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

/**
 * Magic UI「Magic Card」风格：鼠标位置驱动一圈 Aurora 色径向高亮。
 * 位置写进 CSS 变量而非 state，不触发 React 重渲染；
 * reduced-motion 或触屏（无 hover）下不渲染光晕层，退化为普通卡片。
 */
export function GlowCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLDivElement>(null);

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    ref.current.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  }

  return (
    <div ref={ref} onMouseMove={handleMove} className={`group relative overflow-hidden ${className}`}>
      {!reduced && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(340px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), color-mix(in oklab, var(--aurora-1) 18%, transparent), transparent 68%)",
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

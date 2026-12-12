"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

/**
 * 灵感：React Bits「Holo Mosaic」（2026-11-16，全息瓷砖随光线扫出彩色）+「Heatwave」点击波（2026-12-02）。
 * 指针位置写进 CSS 变量驱动全息色带与轻微 3D 倾斜，不触发 React 重渲染；
 * 点击在落点放出一圈波纹（只有这一步用 state，最多同时 3 个）。
 * reduced-motion 下不渲染全息层与波纹，退化为普通卡片。
 */
export function HoloCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLDivElement>(null);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const nextId = useRef(0);

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    if (reduced || !ref.current || e.pointerType === "touch") return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const el = ref.current;
    el.style.setProperty("--holo-x", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--holo-y", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--holo-angle", `${Math.round(px * 180 + py * 90)}deg`);
    el.style.setProperty("--tilt-x", `${((0.5 - py) * 6).toFixed(2)}deg`);
    el.style.setProperty("--tilt-y", `${((px - 0.5) * 8).toFixed(2)}deg`);
  }

  function handleLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--tilt-x", "0deg");
    el.style.setProperty("--tilt-y", "0deg");
  }

  function handleDown(e: PointerEvent<HTMLDivElement>) {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const id = nextId.current++;
    setRipples((list) => [...list.slice(-2), { id, x: e.clientX - rect.left, y: e.clientY - rect.top }]);
    window.setTimeout(() => setRipples((list) => list.filter((r) => r.id !== id)), 800);
  }

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onPointerDown={handleDown}
      className={`holo-card group relative overflow-hidden ${className}`}
    >
      {!reduced && (
        <>
          <span aria-hidden className="holo-layer pointer-events-none absolute inset-0 z-0" />
          <span aria-hidden className="holo-sheen pointer-events-none absolute inset-0 z-0" />
          {ripples.map((r) => (
            <span
              key={r.id}
              aria-hidden
              className="holo-ripple pointer-events-none absolute z-0 rounded-full"
              style={{ left: r.x, top: r.y }}
            />
          ))}
        </>
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

/**
 * 自定义磁吸光标：跟随鼠标，悬停可点元素时放大。
 * reduced-motion 或触屏设备（无精确指针）下不挂载。
 */
export function MagneticCursor() {
  const reduced = useReducedMotionPref();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const dot = dotRef.current!;
    const ring = ringRef.current!;
    let rx = 0,
      ry = 0,
      mx = 0,
      my = 0,
      raf = 0;

    const move = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      const target = e.target as HTMLElement;
      const interactive = target.closest(
        "a, button, input, textarea, [role='button']",
      );
      ring.dataset.hover = interactive ? "true" : "false";
    };
    const loop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = requestAnimationFrame(loop);
    };

    document.body.style.cursor = "none";
    window.addEventListener("mousemove", move);
    raf = requestAnimationFrame(loop);

    return () => {
      document.body.style.cursor = "";
      window.removeEventListener("mousemove", move);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80] hidden md:block">
      <div
        ref={dotRef}
        className="absolute -ml-1 -mt-1 h-2 w-2 rounded-full bg-accent-glow"
        style={{ left: 0, top: 0 }}
      />
      <div
        ref={ringRef}
        data-hover="false"
        className="absolute -ml-4 -mt-4 h-8 w-8 rounded-full border border-accent/60 transition-[width,height,margin] duration-200 data-[hover=true]:-ml-6 data-[hover=true]:-mt-6 data-[hover=true]:h-12 data-[hover=true]:w-12 data-[hover=true]:border-accent-glow"
        style={{ left: 0, top: 0 }}
      />
    </div>
  );
}

"use client";

import { useEffect, useId, useState, type RefObject } from "react";
import { motion } from "motion/react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

/**
 * Magic UI 风格 Animated Beam：在两个节点间画一条带流光的曲线。
 * reduced-motion 下画静态线，不做流光动画。
 */
export function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  curvature = 0,
  delay = 0,
  duration = 3,
  highlighted = false,
}: {
  containerRef: RefObject<HTMLElement | null>;
  fromRef: RefObject<HTMLElement | null>;
  toRef: RefObject<HTMLElement | null>;
  curvature?: number;
  delay?: number;
  duration?: number;
  highlighted?: boolean;
}) {
  const id = useId();
  const reduced = useReducedMotionPref();
  const [d, setD] = useState("");
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const compute = () => {
      const container = containerRef.current;
      const from = fromRef.current;
      const to = toRef.current;
      if (!container || !from || !to) return;
      const cRect = container.getBoundingClientRect();
      const fRect = from.getBoundingClientRect();
      const tRect = to.getBoundingClientRect();
      const x1 = fRect.left - cRect.left + fRect.width / 2;
      const y1 = fRect.top - cRect.top + fRect.height / 2;
      const x2 = tRect.left - cRect.left + tRect.width / 2;
      const y2 = tRect.top - cRect.top + tRect.height / 2;
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2 - curvature;
      setBox({ w: cRect.width, h: cRect.height });
      setD(`M ${x1},${y1} Q ${mx},${my} ${x2},${y2}`);
    };
    compute();
    const ro = new ResizeObserver(compute);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener("resize", compute);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", compute);
    };
  }, [containerRef, fromRef, toRef, curvature]);

  // 仅在容器进入视口时渲染流光：motion 动画会一直跑，离屏就别画也别动
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [containerRef]);

  if (!d) return null;

  return (
    <svg
      fill="none"
      width={box.w}
      height={box.h}
      className="pointer-events-none absolute left-0 top-0"
      viewBox={`0 0 ${box.w} ${box.h}`}
      aria-hidden="true"
    >
      <path
        d={d}
        stroke={highlighted ? "var(--accent-glow)" : "var(--border)"}
        strokeWidth={highlighted ? 2.5 : 1.5}
        strokeOpacity={highlighted ? 1 : 0.7}
        className="transition-[stroke,stroke-width] duration-300"
      />
      {!reduced && inView && (
        <path
          d={d}
          stroke={`url(#beam-${id})`}
          strokeWidth={2}
          strokeLinecap="round"
        />
      )}
      <defs>
        {!reduced && inView && (
        <motion.linearGradient
          id={`beam-${id}`}
          gradientUnits="userSpaceOnUse"
          initial={{ x1: "0%", x2: "0%", y1: "0%", y2: "0%" }}
          animate={{
            x1: ["10%", "110%"],
            x2: ["0%", "100%"],
            y1: ["0%", "0%"],
            y2: ["0%", "0%"],
          }}
          transition={{
            duration,
            delay,
            repeat: Infinity,
            ease: "linear",
            repeatDelay: 0.6,
          }}
        >
          <stop stopColor="var(--accent)" stopOpacity="0" />
          <stop stopColor="var(--accent)" />
          <stop offset="32.5%" stopColor="var(--accent-glow)" />
          <stop offset="100%" stopColor="var(--accent-glow)" stopOpacity="0" />
        </motion.linearGradient>
        )}
      </defs>
    </svg>
  );
}

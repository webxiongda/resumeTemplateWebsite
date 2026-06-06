"use client";

import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";
import { DURATION, EASE } from "@/lib/motion";

/**
 * Magic UI 风格 Blur Fade：进入视口时淡入 + 去模糊 + 位移。
 * reduced-motion 下直接显示，无 blur / 位移。
 */
export function BlurFade({
  children,
  className = "",
  delay = 0,
  yOffset = 16,
  inViewMargin = "-60px",
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  inViewMargin?: string;
  as?: "div" | "section" | "li";
}) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inView = useInView(ref as any, {
    once: true,
    margin: inViewMargin as never,
  });

  const MotionTag = motion[as];

  if (reduced) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <MotionTag
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      className={className}
      initial={{ opacity: 0, y: yOffset, filter: "blur(8px)" }}
      animate={
        inView
          ? { opacity: 1, y: 0, filter: "blur(0px)" }
          : { opacity: 0, y: yOffset, filter: "blur(8px)" }
      }
      transition={{ duration: DURATION.base, delay, ease: EASE.out }}
    >
      {children}
    </MotionTag>
  );
}

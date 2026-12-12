"use client";

import { motion } from "motion/react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";
import { DURATION, EASE } from "@/lib/motion";

type RevealTag = "div" | "li" | "header" | "section";

/**
 * 进入视口时轻微上浮淡入，只播一次；只动 opacity / transform，不做模糊与缩放。
 * reduced-motion 下直接渲染静态元素。
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as = "div",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: RevealTag;
  id?: string;
}) {
  const reduced = useReducedMotionPref();

  if (reduced) {
    const Tag = as;
    return (
      <Tag id={id} className={className}>
        {children}
      </Tag>
    );
  }

  const MotionTag = motion[as];
  return (
    <MotionTag
      id={id}
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: DURATION.slow + 0.1, delay, ease: EASE.outExpo }}
    >
      {children}
    </MotionTag>
  );
}

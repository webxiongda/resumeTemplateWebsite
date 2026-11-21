"use client";

import { useMemo, useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

/** 按中英文标点切短句，避免逐字拆分产生上百个动画节点 */
function splitSegments(text: string): string[] {
  return text.split(/(?<=[，。；、：！？,.!?;:])/u).filter(Boolean);
}

function RevealSegment({
  progress,
  range,
  children,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  children: string;
}) {
  // 起始值保留 0.55 而非 0.2：滚动未到底时文字也必须清晰可读
  const opacity = useTransform(progress, range, [0.55, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}

/**
 * 滚动驱动逐句揭示（2026 主流 scroll-driven reveal）：
 * 段落滚过视口时，各短句依次由淡转实。只动 opacity，接入全站 reduced-motion。
 */
export function TextReveal({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.98", "end 0.55"],
  });

  // 稳定引用，避免每次渲染让子组件的 useTransform 重新订阅
  const segments = useMemo(() => splitSegments(text), [text]);
  const ranges = useMemo<[number, number][]>(
    () => segments.map((_, i) => [i / segments.length, (i + 1) / segments.length]),
    [segments],
  );

  return (
    <p ref={ref} className={className}>
      {reduced
        ? text
        : segments.map((seg, i) => (
            <RevealSegment key={i} progress={scrollYProgress} range={ranges[i]!}>
              {seg}
            </RevealSegment>
          ))}
    </p>
  );
}

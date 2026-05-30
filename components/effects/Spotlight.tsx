"use client";

import { motion } from "motion/react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

/**
 * Aceternity 风格聚光 Spotlight（SVG 模糊光斑）。
 * 全站唯一重特效之一，仅用于 Hero 背景。
 * reduced-motion 下渲染静态光斑，不做入场动画。
 */
export function Spotlight({
  className = "",
  fill = "var(--accent)",
}: {
  className?: string;
  fill?: string;
}) {
  const reduced = useReducedMotionPref();

  return (
    <motion.svg
      className={`pointer-events-none absolute z-0 h-[169%] w-[138%] opacity-0 lg:w-[84%] ${className}`}
      initial={reduced ? { opacity: 0.5 } : { opacity: 0 }}
      animate={{ opacity: reduced ? 0.5 : 1 }}
      transition={
        reduced ? { duration: 0 } : { duration: 1.4, ease: "easeInOut" }
      }
      viewBox="0 0 3787 2842"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g filter="url(#spotlight-blur)">
        <ellipse
          cx="1924.71"
          cy="273.501"
          rx="1924.71"
          ry="273.501"
          transform="matrix(-0.822377 -0.568943 -0.568943 0.822377 3631.88 2291.09)"
          fill={fill}
          fillOpacity="0.21"
        />
      </g>
      <defs>
        <filter
          id="spotlight-blur"
          x="0.860352"
          y="0.838989"
          width="3785.16"
          height="2840.26"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="BackgroundImageFix"
            result="shape"
          />
          <feGaussianBlur
            stdDeviation="151"
            result="effect1_foregroundBlur"
          />
        </filter>
      </defs>
    </motion.svg>
  );
}

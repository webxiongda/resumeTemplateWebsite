import type { Variants } from "motion/react";

/**
 * 全站统一动效 token。
 * 把原本散落在各组件里的 duration / easing / stagger 收敛到一处，
 * 既保证全站节奏一致，也方便日后一处调参、全站生效。
 */

/** 动画时长（秒） */
export const DURATION = {
  fast: 0.3,
  base: 0.5,
  slow: 0.6,
} as const;

/** 缓动曲线 */
export const EASE = {
  /** 默认减速曲线：绝大多数入场 / 状态切换用它 */
  out: "easeOut" as const,
  /** expo-out：先冲出再稳稳收住，用于标题翻转等需要张力的场景 */
  outExpo: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

/** 子元素错开入场的默认步长（秒） */
export const STAGGER = 0.08;

/** 「上浮淡入 + 去模糊」——全站最常用的入场基元 */
export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 16, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: DURATION.base, ease: EASE.out },
  },
};

/** 容器：让带 variants 的子元素依次错开入场 */
export function staggerContainer(
  stagger: number = STAGGER,
  delayChildren: number = 0,
): Variants {
  return {
    hidden: {},
    visible: {
      transition: { staggerChildren: stagger, delayChildren },
    },
  };
}

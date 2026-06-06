"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { useReducedMotionPref } from "./ReducedMotionProvider";

/**
 * 全站 Lenis 平滑滚动。reduced-motion 下不启用，回退到浏览器原生滚动。
 */
export function SmoothScroll() {
  const reduced = useReducedMotionPref();

  useEffect(() => {
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      // 站内 #锚点点击也走平滑滚动（Lenis 会自动尊重各 section 的 scroll-mt 留白），
      // 与滚轮手感保持一致，避免「滚轮顺滑、点链接瞬移」的割裂感。
      anchors: true,
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    // 暴露给 GSAP ScrollTrigger 等需要感知滚动的模块
    window.__lenis = lenis;

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, [reduced]);

  return null;
}

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

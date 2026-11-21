"use client";

import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

/**
 * 2026 Aurora / mesh-gradient 首屏背景：三团 OKLCH 高饱和光晕缓慢漂移，
 * 叠一层向中心渐隐的网格，底部再向页面底色渐隐以衔接下一区块。
 * 颜色全部取自 globals.css 的 --aurora-* token，亮/暗主题自动跟随；
 * 光团浓度由 .aurora-blob-* 按主题区分，只做 transform 动画（GPU 合成）。
 */
export function AuroraBackground() {
  const reduced = useReducedMotionPref();

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <div
        className={`aurora-blob-1 absolute -left-[15%] -top-[35%] h-[75vh] w-[65vw] rounded-full blur-[120px] ${reduced ? "" : "aurora-float-a"}`}
        style={{ background: "radial-gradient(circle, var(--aurora-1), transparent 68%)" }}
      />
      <div
        className={`aurora-blob-2 absolute -right-[10%] top-[5%] h-[65vh] w-[55vw] rounded-full blur-[130px] ${reduced ? "" : "aurora-float-b"}`}
        style={{ background: "radial-gradient(circle, var(--aurora-2), transparent 68%)" }}
      />
      <div
        className={`aurora-blob-3 absolute -bottom-[25%] left-[25%] h-[60vh] w-[60vw] rounded-full blur-[140px] ${reduced ? "" : "aurora-float-c"}`}
        style={{ background: "radial-gradient(circle, var(--aurora-3), transparent 68%)" }}
      />
      {/* 结构网格：向中心渐隐，给光晕一层秩序感 */}
      <div className="absolute inset-0 opacity-[0.16] [background-image:linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] [background-size:52px_52px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" />
      {/* 底部渐隐，和下一区块自然衔接 */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />
    </div>
  );
}

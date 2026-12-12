"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, LoaderCircle, TriangleAlert } from "lucide-react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

/**
 * 灵感：YusufCeng1z/ding（2026-11）——只有一个 toast，用弹簧物理在原地变形，而不是一条条堆叠。
 * loading 是一颗小胶囊，结果回来后同一个元素用 layout 弹簧撑开成详情；error 换色并轻微抖动。
 */
export type ToastState = {
  id: number;
  status: "loading" | "success" | "error";
  title: string;
  detail?: string;
};

const SPRING = { type: "spring", stiffness: 520, damping: 34, mass: 0.8 } as const;

export function SpringToast({ toast }: { toast: ToastState | null }) {
  const reduced = useReducedMotionPref();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key="spring-toast"
            layout={!reduced}
            initial={reduced ? false : { y: 40, opacity: 0, scale: 0.8 }}
            animate={{
              y: 0,
              opacity: 1,
              scale: 1,
              x: toast.status === "error" && !reduced ? [0, -6, 6, -3, 0] : 0,
            }}
            exit={reduced ? undefined : { y: 30, opacity: 0, scale: 0.85 }}
            // 弹簧只支持两帧，抖动的多帧 x 单独用时长动画
            transition={{ ...SPRING, x: { duration: 0.4, ease: "easeOut" } }}
            style={{ borderRadius: 999 }}
            className={`pointer-events-auto flex items-center gap-2.5 border px-4 py-2 text-sm shadow-[0_18px_50px_-20px_rgba(0,0,0,0.55)] backdrop-blur-xl ${
              toast.status === "error"
                ? "border-red-400/50 bg-red-500/15 text-fg"
                : "border-border bg-bg-elevated/85 text-fg"
            }`}
          >
            <motion.span layout={!reduced ? "position" : false} className="flex shrink-0">
              {toast.status === "loading" && (
                <LoaderCircle size={16} className="animate-spin text-accent" aria-hidden />
              )}
              {toast.status === "success" && (
                <Check size={16} className="text-emerald-500" aria-hidden />
              )}
              {toast.status === "error" && (
                <TriangleAlert size={16} className="text-red-500" aria-hidden />
              )}
            </motion.span>
            <motion.span layout={!reduced ? "position" : false} className="font-medium">
              {toast.title}
            </motion.span>
            <AnimatePresence mode="popLayout">
              {toast.detail && (
                <motion.span
                  key={toast.detail}
                  layout={!reduced ? "position" : false}
                  initial={reduced ? false : { opacity: 0, filter: "blur(4px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0 }}
                  className="font-mono text-xs text-fg-muted"
                >
                  {toast.detail}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

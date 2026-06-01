"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";

const LINES = [
  "$ booting xiongkuobiao.dev ...",
  "› loading profile ............ ok",
  "› mounting experience ........ ok",
  "› hydrating skills graph ..... ok",
  "› starting ai assistant ...... ok",
  "› ready. welcome.",
];

/**
 * 开场拟真终端启动动画，逐行打字后淡出。
 * reduced-motion 或本会话已展示过则直接跳过。
 */
export function BootScreen() {
  const reduced = useReducedMotionPref();
  const { t } = useLanguage();
  const [show, setShow] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (reduced) return;
    if (sessionStorage.getItem("booted")) return;
    // 推迟到下一帧再触发显示，避免在 effect 体内同步 setState
    const raf = requestAnimationFrame(() => setShow(true));

    let i = 0;
    const lineTimer = setInterval(() => {
      i += 1;
      setCount(i);
      if (i >= LINES.length) clearInterval(lineTimer);
    }, 110);

    const done = setTimeout(() => {
      sessionStorage.setItem("booted", "1");
      setShow(false);
    }, 900);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(lineTimer);
      clearTimeout(done);
    };
  }, [reduced]);

  function dismiss() {
    try {
      sessionStorage.setItem("booted", "1");
    } catch {}
    setShow(false);
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          onClick={dismiss}
          className="fixed inset-0 z-[100] flex cursor-pointer items-center justify-center bg-bg"
        >
          <div className="w-[min(90vw,440px)] rounded-xl border border-border bg-bg-elevated p-5 font-mono text-xs leading-relaxed text-fg-muted shadow-2xl">
            <div className="mb-3 flex gap-1.5">
              <span className="h-3 w-3 rounded-full bg-red-500/70" />
              <span className="h-3 w-3 rounded-full bg-yellow-500/70" />
              <span className="h-3 w-3 rounded-full bg-green-500/70" />
            </div>
            {LINES.slice(0, count).map((l, i) => (
              <div key={i} className={i === 0 ? "text-accent-glow" : ""}>
                {l}
              </div>
            ))}
            <span className="inline-block h-3 w-1.5 animate-pulse bg-accent-glow" />
            <div className="mt-3 text-[10px] text-fg-muted/60">
              {t("点击任意处跳过 →", "Click anywhere to skip →")}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

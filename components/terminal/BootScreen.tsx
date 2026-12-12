"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Seal } from "@/components/ui/Seal";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { EASE } from "@/lib/motion";

/**
 * 开场题签：纸面上落款姓名与名章，一条细线展开后整页淡出，约 1 秒。
 * reduced-motion 或本会话已展示过则直接跳过；点击任意处可提前关闭。
 */
export function BootScreen() {
  const reduced = useReducedMotionPref();
  const { resume, t } = useLanguage();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (reduced) return;
    if (sessionStorage.getItem("booted")) return;
    // 推迟到下一帧再触发显示，避免在 effect 体内同步 setState
    const raf = requestAnimationFrame(() => setShow(true));
    const done = setTimeout(() => {
      sessionStorage.setItem("booted", "1");
      setShow(false);
    }, 1100);

    return () => {
      cancelAnimationFrame(raf);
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
          transition={{ duration: 0.6, ease: EASE.outExpo }}
          onClick={dismiss}
          role="presentation"
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-paper"
        >
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE.outExpo }}
            className="flex items-center gap-4"
          >
            <span className="text-[2.25rem] leading-none tracking-[0.18em] text-ink-strong">
              {resume.profile.name}
            </span>
            <Seal size={40} />
          </motion.div>
          <motion.span
            aria-hidden
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease: EASE.outExpo }}
            className="mt-7 block h-px w-28 origin-center bg-rule-strong"
          />
          <p className="mt-5 text-[12px] tracking-[0.12em] text-ink-faint">
            {t("点击任意处跳过", "Click anywhere to skip")}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

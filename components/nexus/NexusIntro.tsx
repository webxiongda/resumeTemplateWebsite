"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

const LINES = [
  "正在初始化智能技术空间",
  "正在加载多端能力核心",
  "正在同步研发经历节点",
  "系统已就绪",
];

export function NexusIntro({ onComplete }: { onComplete: () => void }) {
  const reduced = useReducedMotionPref();
  const [visible, setVisible] = useState(true);
  const [lineCount, setLineCount] = useState(reduced ? LINES.length : 1);
  const [progress, setProgress] = useState(reduced ? 100 : 4);

  useEffect(() => {
    if (reduced) {
      const done = setTimeout(() => {
        setVisible(false);
        onComplete();
      }, 180);
      return () => clearTimeout(done);
    }

    const progressTimer = setInterval(() => {
      setProgress((value) => Math.min(100, value + 4));
    }, 100);
    const lineTimer = setInterval(() => {
      setLineCount((count) => Math.min(LINES.length, count + 1));
    }, 620);
    const done = setTimeout(() => {
      clearInterval(progressTimer);
      clearInterval(lineTimer);
      setProgress(100);
      setVisible(false);
      onComplete();
    }, 2850);

    return () => {
      clearInterval(progressTimer);
      clearInterval(lineTimer);
      clearTimeout(done);
    };
  }, [onComplete, reduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: reduced ? 0 : 0.65 }}
          className="nexus-intro"
        >
          <div className="nexus-intro__scan" />
          <div className="nexus-intro__content">
            <p className="nexus-kicker">XIONGKUOBIAO.DEV // 启动序列</p>
            <h1>技术空间 NEXUS</h1>
            <div className="nexus-intro__terminal">
              {LINES.slice(0, lineCount).map((line, index) => (
                <motion.p
                  key={line}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={index === LINES.length - 1 ? "is-online" : ""}
                >
                  <span>0{index + 1}</span> {line}
                </motion.p>
              ))}
            </div>
            <div className="nexus-intro__bar">
              <motion.div animate={{ width: `${progress}%` }} />
            </div>
            <p className="nexus-intro__progress">{String(progress).padStart(3, "0")}%</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { NexusHud } from "./NexusHud";
import { NexusIntro } from "./NexusIntro";
import { NexusNavigation } from "./NexusNavigation";
import { NexusScene } from "./NexusScene";
import { NEXUS_STATIONS, type NexusStationId } from "@/lib/nexus";
import {
  canNavigateFromScroll,
  getScrollDirection,
} from "@/lib/nexus-navigation.mjs";

export function NexusExperience() {
  const [introComplete, setIntroComplete] = useState(false);
  const [activeId, setActiveId] = useState<NexusStationId | null>(null);
  const [compact, setCompact] = useState(false);
  const hudContentRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);
  const transitionLocked = useRef(false);
  const transitionLockTimer = useRef<number | null>(null);

  const onStep = useCallback((direction: -1 | 1) => {
    setActiveId((current) => {
      const index = Math.max(0, NEXUS_STATIONS.findIndex((item) => item.id === current));
      const next = (index + direction + NEXUS_STATIONS.length) % NEXUS_STATIONS.length;
      return NEXUS_STATIONS[next]!.id;
    });
  }, []);

  const scheduleTransitionUnlock = useCallback(() => {
    if (transitionLockTimer.current !== null) {
      window.clearTimeout(transitionLockTimer.current);
    }
    transitionLockTimer.current = window.setTimeout(() => {
      transitionLocked.current = false;
      transitionLockTimer.current = null;
    }, 720);
  }, []);

  const stepWithLock = useCallback((direction: -1 | 1) => {
    if (transitionLocked.current) {
      scheduleTransitionUnlock();
      return;
    }
    transitionLocked.current = true;
    onStep(direction);
    scheduleTransitionUnlock();
  }, [onStep, scheduleTransitionUnlock]);

  const scrollHudContent = useCallback((distance: number) => {
    hudContentRef.current?.scrollBy({ top: distance, behavior: "smooth" });
  }, []);

  const onWheel = useCallback((event: React.WheelEvent<HTMLElement>) => {
    const direction = getScrollDirection(event.deltaY);
    if (!direction) return;
    event.preventDefault();
    if (!canNavigateFromScroll(hudContentRef.current, direction)) {
      scrollHudContent(event.deltaY);
      return;
    }
    stepWithLock(direction);
  }, [scrollHudContent, stepWithLock]);

  const onTouchStart = useCallback((event: React.TouchEvent<HTMLElement>) => {
    touchStartY.current = event.touches[0]?.clientY ?? null;
  }, []);

  const onTouchEnd = useCallback((event: React.TouchEvent<HTMLElement>) => {
    const start = touchStartY.current;
    touchStartY.current = null;
    if (start === null) return;
    const end = event.changedTouches[0]?.clientY ?? start;
    const distance = start - end;
    const direction = getScrollDirection(distance);
    if (!direction) return;
    if (!canNavigateFromScroll(hudContentRef.current, direction)) {
      scrollHudContent(distance);
      return;
    }
    stepWithLock(direction);
  }, [scrollHudContent, stepWithLock]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setCompact(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => () => {
    if (transitionLockTimer.current !== null) {
      window.clearTimeout(transitionLockTimer.current);
    }
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveId(null);
      if (event.key === "ArrowRight") onStep(1);
      if (event.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onStep]);

  return (
    <main
      className="nexus-shell"
      onWheel={onWheel}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <NexusScene activeId={activeId} compact={compact} onSelect={setActiveId} />
      <div className="nexus-vignette" />
      <div className="nexus-topline">
        <span>智能技术空间 NEXUS // XKB-2026</span>
        <span className="nexus-topline__online">系统在线</span>
      </div>
      <NexusNavigation activeId={activeId} onHome={() => setActiveId(null)} onSelect={setActiveId} />
      <NexusHud
        activeId={activeId}
        contentRef={hudContentRef}
        onClose={() => setActiveId(null)}
        onStep={onStep}
      />
      {!activeId && introComplete && (
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="nexus-overview"
        >
          <p className="nexus-kicker">高级前端工程师 // AI 研发提效实践者</p>
          <h1>熊阔彪</h1>
          <p>
            欢迎进入我的技术空间。拖拽观察 Nexus 核心，
            <br className="hidden sm:block" />
            向下滚动或点击节点，探索五年研发轨迹。
          </p>
          <button type="button" onClick={() => setActiveId("profile")}>
            进入个人简介 <span>↗</span>
          </button>
        </motion.section>
      )}
      <div className="nexus-help">
        <span>拖拽旋转视角</span>
        <span>滚动切换页面</span>
        <span>点击节点快捷跳转</span>
      </div>
      <NexusIntro
        onComplete={() => {
          setIntroComplete(true);
          setActiveId("profile");
        }}
      />
    </main>
  );
}

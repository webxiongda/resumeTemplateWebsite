"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

const ReducedMotionContext = createContext(false);

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches;
}

function getServerSnapshot() {
  // SSR 时默认不削减（客户端水合后立即纠正）
  return false;
}

/**
 * 全局 prefers-reduced-motion 开关。所有特效组件读取它来关闭/简化动画。
 * 这是 BUILD_SPEC §7 的硬性可访问性要求。
 */
export function ReducedMotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const reduced = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return (
    <ReducedMotionContext.Provider value={reduced}>
      {children}
    </ReducedMotionContext.Provider>
  );
}

/** 在任意 client 组件里读取「是否应削减动画」。 */
export function useReducedMotionPref() {
  return useContext(ReducedMotionContext);
}

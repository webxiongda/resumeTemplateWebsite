"use client";

import { useEffect } from "react";

import { useUiStore } from "@/lib/store";

/**
 * 首帧后把 localStorage / 已设置的 DOM 主题同步进 zustand。
 * 单独组件保证 store 只水合一次，且不阻塞 SSR 内容。
 */
export function UiStoreHydrator() {
  useEffect(() => {
    useUiStore.getState().hydrate();
  }, []);
  return null;
}

"use client";

import { useEffect, useRef } from "react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";
import { cn } from "@/lib/utils";

type RevealTag = "div" | "li" | "header" | "section";

/**
 * 进入视口时轻微上浮淡入，只播一次。
 *
 * 内容优先：服务端输出的 HTML 里内容始终可见，不写 opacity:0。挂载后只把「此刻还在视口下方」的元素
 * 标成 hidden，滚到时再淡入；已在视口内或已滚过的元素保持原样，不闪烁。
 * 这样 JS 慢、被拦截或报错时（弱网手机、内嵌浏览器、局域网 dev server）页面仍然完整可读。
 * reduced-motion 下不做任何动画。
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as = "div",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: RevealTag;
  id?: string;
}) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    // 顶边已进入视口（或已在视口上方）：直接可见，不补动画
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    el.dataset.reveal = "hidden";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        el.dataset.reveal = "shown";
        io.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      // 卸载或切换 reduced-motion 时恢复可见，避免元素停在隐藏态
      delete el.dataset.reveal;
    };
  }, [reduced]);

  const Tag = as;
  return (
    <Tag
      // 四种标签的 ref 类型各不相同，统一按 HTMLElement 处理
      ref={ref as never}
      id={id}
      className={cn("reveal", className)}
      style={delay ? ({ "--reveal-delay": `${delay}s` } as React.CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}

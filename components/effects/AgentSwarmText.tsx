"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useInView } from "motion/react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

/**
 * 灵感：zadescoxp/agent-swarm-effect（2026-11）——一群光标 Agent 先描出元素边框，再把文字逐字敲进去。
 * 这里用 FE / BE / AI 三个光标：两个沿边框画框，领头的 AI 光标跟着打字位置走。
 * 进入视口才开始；reduced-motion 直接显示完整文字，不渲染光标。
 */

type Agent = { label: string; color: string };

const AGENTS: Agent[] = [
  { label: "AI", color: "var(--aurora-1)" },
  { label: "FE", color: "var(--aurora-2)" },
  { label: "BE", color: "var(--aurora-3)" },
];

const noopSubscribe = () => () => {};

const FRAME_MS = 900; // 画框时长
const TYPE_MS = 42; // 每个字的打字间隔

export function AgentSwarmText(props: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
}) {
  // 文本变化（如切换语言）时用 key 重建，重新播放一遍
  return <SwarmInner key={props.text} {...props} />;
}

function SwarmInner({
  text,
  className = "",
  as: Tag = "h2",
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
}) {
  const reduced = useReducedMotionPref();
  const rootRef = useRef<HTMLSpanElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const inView = useInView(rootRef, { once: true, amount: 0.6 });
  const chars = Array.from(text);
  const total = FRAME_MS + chars.length * TYPE_MS + 500;
  // 动画进度只存「已过去多少毫秒」，phase / 已打字数都由它推导
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [lead, setLead] = useState({ x: 0, y: 0 });
  const [box, setBox] = useState({ w: 0, h: 0 });
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (reduced || !inView) return;
    const start = performance.now();
    const id = setInterval(() => {
      const t = performance.now() - start;
      setElapsed(t);
      if (t >= total) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [inView, reduced, total]);

  const phase =
    elapsed === null
      ? "idle"
      : elapsed < FRAME_MS
        ? "frame"
        : elapsed < total
          ? "type"
          : "done";
  const typed =
    elapsed === null
      ? 0
      : Math.min(chars.length, Math.max(0, Math.floor((elapsed - FRAME_MS) / TYPE_MS)));

  // 量出容器尺寸与领头光标位置（相对容器），布局后同步读取避免闪跳
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;
    setBox({ w: root.offsetWidth, h: root.offsetHeight });
    const el = charRefs.current[Math.max(0, typed - 1)];
    if (el) {
      setLead({
        x: el.offsetLeft + (typed === 0 ? 0 : el.offsetWidth),
        y: el.offsetTop + el.offsetHeight * 0.75,
      });
    }
  }, [typed, reduced]);

  // 水合前（SSR / 无 JS）显示完整文字，保证可读与 SEO；水合后才隐藏等待打字
  const showAll = reduced || !mounted || phase === "done";
  const active = !reduced && (phase === "frame" || phase === "type");

  return (
    <Tag className={className} aria-label={text}>
      <span ref={rootRef} className="relative inline-block">
        {chars.map((ch, i) => (
          <span
            key={`${ch}-${i}`}
            aria-hidden
            ref={(el) => {
              charRefs.current[i] = el;
            }}
            // 用 visibility 而不是 opacity：父级 background-clip:text 下，子元素 opacity<1 会单独成层导致文字消失
            style={{ visibility: showAll || i < typed ? "visible" : "hidden" }}
          >
            {ch}
          </span>
        ))}

        {/* 播完即卸载光标：留着 opacity:0 的光标会超出窄屏视口，撑出横向滚动 */}
        {!reduced && (phase === "frame" || phase === "type") && box.w > 0 && (
          <>
            {/* 两个光标描出的选区框，打完字后淡出 */}
            <svg
              aria-hidden
              className="pointer-events-none absolute -inset-2 overflow-visible"
              width={box.w + 16}
              height={box.h + 16}
            >
              <motion.rect
                x={1}
                y={1}
                width={box.w + 14}
                height={box.h + 14}
                rx={10}
                fill="none"
                stroke="var(--aurora-2)"
                strokeWidth={1.5}
                initial={{ pathLength: 0, opacity: 0.9 }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{
                  pathLength: { duration: FRAME_MS / 1000, ease: "easeInOut" },
                  opacity: { duration: 0.6 },
                }}
              />
            </svg>

            {/* FE / BE 光标沿对角画框 */}
            {AGENTS.slice(1).map((agent, i) => {
              const path =
                i === 0
                  ? { x: [-8, box.w + 8, box.w + 8], y: [-8, -8, box.h + 8] }
                  : { x: [box.w + 8, -8, -8], y: [box.h + 8, box.h + 8, -8] };
              return (
                <motion.span
                  key={agent.label}
                  aria-hidden
                  className="pointer-events-none absolute left-0 top-0 z-10"
                  initial={{ x: path.x[0], y: path.y[0], opacity: 0 }}
                  animate={{
                    x: path.x,
                    y: path.y,
                    opacity: active ? 1 : 0,
                  }}
                  transition={{
                    x: { duration: FRAME_MS / 1000, ease: "easeInOut" },
                    y: { duration: FRAME_MS / 1000, ease: "easeInOut" },
                    opacity: { duration: 0.4 },
                  }}
                >
                  <AgentCursor agent={agent} />
                </motion.span>
              );
            })}

            {/* 领头 AI 光标跟随打字位置 */}
            <motion.span
              aria-hidden
              className="pointer-events-none absolute left-0 top-0 z-10"
              initial={{ x: -24, y: -24, opacity: 0 }}
              animate={{ x: lead.x, y: lead.y, opacity: active ? 1 : 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
            >
              <AgentCursor agent={AGENTS[0]!} />
            </motion.span>
          </>
        )}
      </span>
    </Tag>
  );
}

function AgentCursor({ agent }: { agent: Agent }) {
  return (
    <span className="flex items-start" style={{ color: agent.color }}>
      <svg width="16" height="18" viewBox="0 0 16 18" className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]">
        <path d="M1 1 L1 15 L5 11 L8 17 L10.5 16 L7.6 10 L13 10 Z" fill="currentColor" stroke="white" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
      <span
        className="ml-0.5 mt-3 rounded-full px-1.5 py-px font-mono text-[10px] font-semibold leading-tight text-white"
        style={{ background: agent.color, WebkitTextFillColor: "white" }}
      >
        {agent.label}
      </span>
    </span>
  );
}

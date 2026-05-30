"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

const MouseEnterContext = createContext<boolean>(false);

/**
 * Aceternity 风格 3D Card：跟随鼠标倾斜。
 * reduced-motion / 触屏（无 hover）下禁用倾斜，退化为普通卡片。
 */
export function CardContainer({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const x = (e.clientX - left - width / 2) / 18;
    const y = (e.clientY - top - height / 2) / 18;
    ref.current.style.transform = `rotateY(${x}deg) rotateX(${-y}deg)`;
  };

  const reset = () => {
    setHovering(false);
    if (ref.current) ref.current.style.transform = "rotateY(0deg) rotateX(0deg)";
  };

  return (
    <MouseEnterContext.Provider value={hovering}>
      <div
        className={`flex items-center justify-center ${className}`}
        style={{ perspective: "1000px" }}
      >
        <div
          ref={ref}
          onMouseEnter={() => setHovering(true)}
          onMouseMove={handleMouseMove}
          onMouseLeave={reset}
          className="relative h-full w-full transition-transform duration-200 ease-out [transform-style:preserve-3d]"
        >
          {children}
        </div>
      </div>
    </MouseEnterContext.Provider>
  );
}

/** 卡内元素，悬停时沿 Z 轴浮起。 */
export function CardItem({
  children,
  className = "",
  translateZ = 0,
}: {
  children: ReactNode;
  className?: string;
  translateZ?: number;
}) {
  const hovering = useContext(MouseEnterContext);
  const reduced = useReducedMotionPref();
  const z = reduced ? 0 : hovering ? translateZ : 0;

  return (
    <div
      className={`transition-transform duration-200 ease-out ${className}`}
      style={{ transform: `translateZ(${z}px)` }}
    >
      {children}
    </div>
  );
}

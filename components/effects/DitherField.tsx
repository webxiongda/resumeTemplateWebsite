"use client";

import { useEffect, useRef } from "react";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";

/**
 * 灵感：Magic UI `Dither`（magicuidesign/magicui#1048，2026-11）——Bayer 有序抖动点阵铺满父容器。
 * 这里不引入 WebGL：低分辨率 ImageData 逐格计算「流动波 + 指针光斑 + 点击波纹」，
 * 再用 4×4 Bayer 矩阵阈值化，最后无平滑放大到画布。
 * 只在可见时跑动画；reduced-motion 只画一帧静态点阵；颜色跟随主题 token。
 */

// 4×4 Bayer 矩阵，归一化到 0~1
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** 借 1×1 canvas 把任意 CSS 颜色（含 oklch / color-mix）解析成 RGB。 */
function resolveRgb(cssColor: string): [number, number, number] {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const ctx = c.getContext("2d");
  if (!ctx) return [139, 92, 246];
  ctx.fillStyle = "#8b5cf6";
  ctx.fillStyle = cssColor;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r ?? 139, g ?? 92, b ?? 246];
}

export function DitherField({
  cell = 4,
  colorVar = "--aurora-1",
  intensity = 0.55,
  className = "",
}: {
  /** 每个抖动点的 CSS 像素尺寸 */
  cell?: number;
  /** 点阵颜色取哪个 CSS 变量 */
  colorVar?: string;
  /** 0~1，整体亮度 */
  intensity?: number;
  className?: string;
}) {
  const reduced = useReducedMotionPref();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const low = document.createElement("canvas");
    const lowCtx = low.getContext("2d");
    if (!lowCtx) return;

    let cols = 0;
    let rows = 0;
    let image: ImageData | null = null;
    let rgb = resolveRgb(getComputedStyle(document.documentElement).getPropertyValue(colorVar).trim());
    const pointer = { x: -1, y: -1, strength: 0 };
    const waves: { x: number; y: number; t0: number }[] = [];
    let raf = 0;
    let visible = false;

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      cols = Math.max(1, Math.ceil(rect.width / cell));
      rows = Math.max(1, Math.ceil(rect.height / cell));
      low.width = cols;
      low.height = rows;
      image = lowCtx.createImageData(cols, rows);
    };

    const draw = (time: number) => {
      if (!image) return;
      const t = time / 1000;
      const data = image.data;
      const [r, g, b] = rgb;
      for (let y = 0; y < rows; y += 1) {
        const ny = y / rows;
        for (let x = 0; x < cols; x += 1) {
          const nx = x / cols;
          // 两组正弦叠加的流动场 + 底部渐强
          let v =
            0.5 +
            0.25 * Math.sin(nx * 6.2 + t * 0.9 + Math.sin(ny * 3.1 + t * 0.5) * 1.4) +
            0.2 * Math.sin(ny * 7.3 - t * 0.7 + nx * 2.2);
          v *= 0.35 + ny * 0.75;
          // 指针光斑
          if (pointer.strength > 0.01) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            v += pointer.strength * Math.exp(-(dx * dx + dy * dy) / 260);
          }
          // 点击波纹：一圈向外扩散的亮环
          for (const w of waves) {
            const age = t - w.t0;
            const dist = Math.hypot(x - w.x, y - w.y);
            const ring = Math.exp(-((dist - age * 60) ** 2) / 18) * Math.max(0, 1 - age / 1.4);
            v += ring * 0.9;
          }
          const threshold = BAYER[(y % 4) * 4 + (x % 4)]!;
          const on = v * intensity > threshold;
          const i = (y * cols + x) * 4;
          data[i] = r;
          data[i + 1] = g;
          data[i + 2] = b;
          data[i + 3] = on ? 255 : 0;
        }
      }
      lowCtx.putImageData(image, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(low, 0, 0, canvas.width, canvas.height);
    };

    const loop = (time: number) => {
      pointer.strength *= 0.96;
      for (let i = waves.length - 1; i >= 0; i -= 1) {
        if (time / 1000 - waves[i]!.t0 > 1.4) waves.splice(i, 1);
      }
      draw(time);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };

    const start = () => {
      if (reduced) {
        draw(0);
        return;
      }
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    // 画布常被内容层盖住（pointer-events:none 的背景层），所以在 window 上监听、按画布矩形过滤
    const inside = (e: PointerEvent, rect: DOMRect) =>
      e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
    const onMove = (e: PointerEvent) => {
      if (!visible) return;
      const rect = parent.getBoundingClientRect();
      if (!inside(e, rect)) return;
      pointer.x = (e.clientX - rect.left) / cell;
      pointer.y = (e.clientY - rect.top) / cell;
      pointer.strength = 0.6;
    };
    const onDown = (e: PointerEvent) => {
      if (reduced || !visible) return;
      const rect = parent.getBoundingClientRect();
      if (!inside(e, rect)) return;
      waves.push({
        x: (e.clientX - rect.left) / cell,
        y: (e.clientY - rect.top) / cell,
        t0: performance.now() / 1000,
      });
      if (waves.length > 4) waves.shift();
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    resize();
    draw(0);

    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(parent);

    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) start();
      else stop();
    });
    io.observe(canvas);

    // 主题切换后重新取色
    const mo = new MutationObserver(() => {
      rgb = resolveRgb(getComputedStyle(document.documentElement).getPropertyValue(colorVar).trim());
      draw(performance.now());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    if (!reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [cell, colorVar, intensity, reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}

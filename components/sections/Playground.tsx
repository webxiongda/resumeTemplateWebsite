"use client";

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotionPref } from "@/components/providers/ReducedMotionProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { EASE } from "@/lib/motion";
import type { Resume } from "@/content/resume";

/**
 * 游戏化「项目闯关」区。
 * 桌面端：GSAP 横向滚动 + pin，发光角色沿地面行走，逐关 reveal 项目面板，终点是联系方式。
 * reduced-motion / 窄屏：回退为竖向堆叠的静态霓虹卡片（同样数据），保证可访问性与移动端可用。
 * 数据来自 content/resume.ts，关卡按时间倒序（最新公司在前——experience 本身即新→旧，不再 reverse）。
 * 进入即看到最新公司（哈啰）的项目，终点是联系方式。
 */

function buildLevels(resume: Resume) {
  return resume.experience.flatMap((e) =>
  e.projects.map((p) => ({
    name: p.name,
    summary: p.summary,
    stack: p.stack,
    contribution: p.contributions[0], // 精简卡：仅首条贡献
    contributions: p.contributions, // 详情弹窗：全部贡献
    flow: p.flow, // 详情弹窗：项目整体链路
    company: e.company,
    role: e.role,
    period: e.period,
    focus: e.focus,
    highlight: e.highlight,
  })),
  );
}

type Level = ReturnType<typeof buildLevels>[number];

// 角色横向行进：随通关进度从屏幕左侧跑到右侧，抵达后向下退场
const RUN_START = 0.16; // 起点（屏幕宽度占比）
const RUN_END = 0.82; // 终点（屏幕宽度占比）
const DROP_FROM = 0.92; // 进度到此，角色已抵达最右，开始向下退场

// 媒体查询订阅（仿 ReducedMotionProvider 的 useSyncExternalStore 写法，避免 effect 内 setState）。
// SSR 返回 false → 先渲染静态列表（内容可被抓取），客户端水合后桌面端切到游戏。
function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function Playground() {
  const reduced = useReducedMotionPref();
  const wide = useMediaQuery("(min-width: 768px)");
  // 仅在桌面 + 非 reduced 时启用横向滚动游戏；否则回退静态列表。
  const enabled = !reduced && wide;

  return enabled ? <GameStage /> : <StaticList />;
}

/* ============================================================
   桌面横向滚动游戏舞台
   ============================================================ */
function GameStage() {
  const { resume, t } = useLanguage();
  const levels = buildLevels(resume);
  const [detail, setDetail] = useState<Level | null>(null);
  const [pinned, setPinned] = useState(false); // true = 用户点击锁定阅读（冻结滚动）
  // onUpdate 在布局副作用里只建一次，读状态走 ref
  const pinnedRef = useRef(false);
  const autoIndexRef = useRef<number | null>(null); // 当前自动展开的关卡序号
  const lastArrivedRef = useRef<number | null>(null);
  const levelsRef = useRef(levels);
  useEffect(() => {
    pinnedRef.current = pinned;
  }, [pinned]);
  useEffect(() => {
    levelsRef.current = levels;
  });
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const farRef = useRef<HTMLDivElement>(null);
  const streakRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const legsRef = useRef<gsap.core.Timeline | null>(null);
  const wonRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const eraRef = useRef<HTMLDivElement>(null);
  const runnerGlowRef = useRef<HTMLDivElement>(null);
  const runnerRef = useRef<HTMLDivElement>(null);
  const confettiRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    gsap.registerPlugin(ScrollTrigger);
    const lenis = window.__lenis;
    const onLenisScroll = () => ScrollTrigger.update();
    lenis?.on("scroll", onLenisScroll);

    const ctx = gsap.context(() => {
      const distance = () => track.scrollWidth - window.innerWidth;
      const levelEls = gsap.utils.toArray<HTMLElement>(".pg-level");

      // 角色随进度从左跑到右；抵达右侧（DROP_FROM 之后）整体向下淡出退场。
      // 返回角色实时屏幕 X，供下方「当前关卡」判定复用。
      const positionRunner = (p: number) => {
        const w = window.innerWidth;
        const travel =
          RUN_START + (RUN_END - RUN_START) * Math.min(1, p / DROP_FROM);
        const x = w * travel;
        const dropP = p > DROP_FROM ? (p - DROP_FROM) / (1 - DROP_FROM) : 0;
        const dropY = dropP * window.innerHeight * 0.3;
        if (runnerRef.current) {
          runnerRef.current.style.transform = `translate(calc(${x}px - 50%), ${dropY}px)`;
          runnerRef.current.style.opacity = String(1 - dropP);
        }
        // 速度拖尾亮端跟随角色身后
        if (streakRef.current) {
          streakRef.current.style.transform = `translateX(${x - w * 0.28}px)`;
        }
        return x;
      };

      // 主轴：随纵向滚动把轨道左移。
      // HUD / 关卡判定挂在「tween 的 onUpdate」而非 ScrollTrigger 的——
      // 后者只在滚动事件触发、会因 scrub 落后读到旧的轨道位置；前者每个 scrub 帧都触发，
      // 用轨道实际 x 反推进度，HUD 与面板始终同步。
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        onUpdate: () => {
          const dist = distance() || 1;
          const x = Number(gsap.getProperty(track, "x")) || 0;
          const p = Math.min(1, Math.max(0, -x / dist));
          // 进度条
          if (progressRef.current) {
            progressRef.current.style.transform = `scaleX(${p})`;
          }
          // 地面视差
          if (groundRef.current) {
            groundRef.current.style.backgroundPositionX = `${-p * 1800}px`;
          }
          // 远景视差（更慢，制造纵深）
          if (farRef.current) {
            farRef.current.style.backgroundPositionX = `${-p * 600}px`;
          }
          // 职业年代氛围：随进度从冷到暖渐显
          if (eraRef.current) {
            eraRef.current.style.opacity = String(p * 0.55);
          }
          // 角色随通关进度「成长」：辉光增强放大
          if (runnerGlowRef.current) {
            runnerGlowRef.current.style.opacity = String(0.2 + p * 0.6);
            runnerGlowRef.current.style.transform = `translate(-50%, -50%) scale(${1 + p * 0.9})`;
          }
          // 角色位移 + 抵达右侧后向下退场，并取回其实时屏幕 X
          const runnerX = positionRunner(p);
          // 当前关卡：取中心最接近角色实时位置的关卡
          let active = 0;
          let best = Infinity;
          levelEls.forEach((el, i) => {
            const r = el.getBoundingClientRect();
            const d = Math.abs(r.left + r.width / 2 - runnerX);
            if (d < best) {
              best = d;
              active = i;
            }
          });
          if (counterRef.current) {
            counterRef.current.textContent = String(active + 1).padStart(2, "0");
          }
          dotRefs.current.forEach((dot, i) =>
            dot?.setAttribute("data-active", String(i === active)),
          );

          // 自动详情：角色「站」到关卡竖线上 → 自动展开该项目链路；离开 → 自动收起。
          // 带滞回（进入 0.07、离开 0.16）避免边界抖动；锁定阅读(pinned)时交给用户手动控制。
          const vw = window.innerWidth;
          let next = autoIndexRef.current;
          if (best <= vw * 0.07) next = active;
          else if (best >= vw * 0.16) next = null;
          lastArrivedRef.current = next;
          if (!pinnedRef.current && next !== autoIndexRef.current) {
            autoIndexRef.current = next;
            setDetail(next === null ? null : levelsRef.current[next]!);
          }
        },
      });

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => "+=" + distance(),
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        animation: tween,
        onUpdate: (self) => {
          const v = Math.min(1, Math.abs(self.getVelocity()) / 2200);
          // 速度拖尾
          if (streakRef.current) {
            streakRef.current.style.opacity = String(0.15 + v * 0.55);
          }
          // 角色步频随滚动速度变化：停下慢走，狂滚快跑
          legsRef.current?.timeScale(0.5 + v * 3);
          // 通关音效：接近终点触发一次（退回再来可重触发）
          if (self.progress > 0.985 && !wonRef.current) {
            wonRef.current = true;
            playWinChime(audioCtxRef);
            if (confettiRef.current) burstConfetti(confettiRef.current);
          } else if (self.progress < 0.9) {
            wonRef.current = false;
          }
        },
      });

      // 逐关：面板浮现 + 旗帜升起
      levelEls.forEach((el) => {
        const panel = el.querySelector(".pg-panel");
        const flag = el.querySelector(".pg-flag");
        if (panel) {
          gsap.from(panel, {
            opacity: 0,
            y: 56,
            filter: "blur(10px)",
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              containerAnimation: tween,
              start: "left 72%",
              toggleActions: "play none none reverse",
            },
          });
        }
        if (flag) {
          gsap.from(flag, {
            scaleY: 0,
            transformOrigin: "bottom center",
            duration: 0.4,
            ease: "back.out(2)",
            scrollTrigger: {
              trigger: el,
              containerAnimation: tween,
              start: "left 62%",
              toggleActions: "play none none reverse",
            },
          });
        }
        // 到达时平台「落地」展开
        const platform = el.querySelector(".pg-platform");
        if (platform) {
          gsap.fromTo(
            platform,
            { scaleX: 0.4, opacity: 0.4 },
            {
              scaleX: 1,
              opacity: 1,
              duration: 0.45,
              ease: "power2.out",
              scrollTrigger: {
                trigger: el,
                containerAnimation: tween,
                start: "left 65%",
                toggleActions: "play none none reverse",
              },
            },
          );
        }
      });

      // 初始定位（绘制前执行）避免角色首帧闪现在屏幕左缘
      positionRunner(0);
      ScrollTrigger.refresh();
    }, section);

    return () => {
      lenis?.off("scroll", onLenisScroll);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="playground"
      className="relative h-screen w-full overflow-hidden bg-[#070710] text-white"
    >
      {/* 氛围：径向辉光 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(99,102,241,0.18),transparent_60%)]"
      />

      {/* 职业年代氛围层：随滚动进度从冷到暖渐显 */}
      <div
        ref={eraRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 opacity-0 [background:linear-gradient(120deg,rgba(20,30,80,0.5),rgba(70,25,90,0.55))]"
      />

      {/* 远景视差层：缓慢飘移的星点，制造纵深 */}
      <div
        ref={farRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 opacity-40 [background-image:radial-gradient(1px_1px_at_20px_30px,var(--accent-glow),transparent),radial-gradient(1px_1px_at_120px_80px,var(--accent-glow),transparent),radial-gradient(1.5px_1.5px_at_200px_160px,#fff,transparent)] [background-size:240px_200px] [mask-image:linear-gradient(to_bottom,black,transparent_72%)]"
      />

      {/* 地面 */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[20%]">
        <div className="absolute inset-x-0 top-0 h-px bg-accent shadow-[0_0_22px_3px_var(--accent-glow)]" />
        <div
          ref={groundRef}
          className="absolute inset-0 opacity-25 [background-image:repeating-linear-gradient(90deg,transparent_0,transparent_58px,var(--accent-glow)_58px,var(--accent-glow)_60px)] [mask-image:linear-gradient(to_bottom,transparent,black_55%)]"
        />
      </div>

      {/* 速度拖尾（角色身后） */}
      <div
        ref={streakRef}
        aria-hidden
        className="pointer-events-none absolute bottom-[20%] left-0 z-10 h-28 w-[28%] -translate-y-1/2 bg-[linear-gradient(90deg,transparent,var(--accent-glow))] opacity-20 blur-2xl"
      />

      {/* 顶部 HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center gap-4 px-6 py-5 sm:px-10">
        <span className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
          / {t("项目闯关", "Project journey")}
        </span>
        <div className="ml-auto flex items-center gap-3">
          <span className="font-mono text-xs text-white/70">
            {t("闯关", "Level")} <span ref={counterRef} className="text-accent-glow">01</span> /{" "}
            {String(levels.length).padStart(2, "0")}
          </span>
          <div className="h-1 w-28 overflow-hidden rounded-full bg-white/10 sm:w-40">
            <div
              ref={progressRef}
              className="h-full origin-left scale-x-0 bg-gradient-to-r from-accent to-accent-glow"
            />
          </div>
        </div>
      </div>

      {/* 横向轨道 */}
      <div
        ref={trackRef}
        className="absolute left-0 top-0 z-10 flex h-full items-stretch will-change-transform"
      >
        {/* 起点 */}
        <div className="relative flex h-full w-[clamp(320px,40vw,560px)] flex-shrink-0 flex-col items-start justify-center pl-[7vw]">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
            / {t("项目闯关", "Project journey")}
          </p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight text-white sm:text-5xl">
            {t("代表项目", "Project")}
            <br />
            {t("闯关地图", "Journey Map")}
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
            {t(
              `控制角色穿过 ${levels.length} 个项目关卡，每关一个真实战场，终点见联系方式。`,
              `Guide the runner through ${levels.length} real project levels and reach the contact finish line.`,
            )}
          </p>
          <p className="mt-3 flex max-w-xs items-start gap-2 text-sm leading-relaxed text-accent-glow/90">
            <span aria-hidden>✨</span>
            {t(
              "向下滚动闯关，每到一关自动展开该项目链路；点击可锁定细看",
              "Scroll the journey — each level auto-expands its flow; click to lock and read",
            )}
          </p>
          <p className="mt-7 font-mono text-xs text-accent-glow">
            <span className="animate-pulse">
              {t("继续向下滚动 →", "Keep scrolling →")}
            </span>
          </p>
        </div>

        {/* 关卡 */}
        {levels.map((lv, i) => (
          <div
            key={lv.company + lv.name}
            className="pg-level relative h-full w-[clamp(380px,56vw,660px)] flex-shrink-0"
          >
            {/* 面板 */}
            <div className="pg-panel absolute left-1/2 top-1/2 w-[min(88%,400px)] -translate-x-1/2 -translate-y-[62%]">
              <LevelCard
                level={lv}
                index={i}
                onOpen={() => {
                  setDetail(lv);
                  setPinned(true);
                }}
              />
            </div>
            {/* 连接杆 */}
            <div className="absolute bottom-[20%] left-1/2 h-[16%] w-px -translate-x-1/2 bg-gradient-to-b from-accent-glow/70 to-transparent" />
            {/* 旗帜 */}
            <div className="pg-flag absolute bottom-[20%] left-1/2 z-10 -translate-x-1/2">
              <div className="relative h-11 w-px bg-accent-glow shadow-[0_0_8px_var(--accent-glow)]">
                <div className="absolute left-0 top-0 h-4 w-6 bg-accent shadow-[0_0_12px_var(--accent-glow)] [clip-path:polygon(0_0,100%_30%,0_60%)]" />
              </div>
            </div>
            {/* 平台 */}
            <div className="pg-platform absolute bottom-[19%] left-1/2 h-2 w-44 -translate-x-1/2 rounded-full bg-gradient-to-r from-accent/30 via-accent-glow to-accent/30 shadow-[0_0_26px_2px_var(--accent-glow)]" />
          </div>
        ))}

        {/* 终点 */}
        <div className="relative flex h-full w-[clamp(360px,52vw,620px)] flex-shrink-0 items-center justify-center px-[5vw]">
          <FinishCard />
        </div>
      </div>

      {/* 角色：随进度从左跑到右，抵达右侧后向下退场（位置在 tween.onUpdate 实时驱动） */}
      <div
        ref={runnerRef}
        className="pointer-events-none absolute bottom-[19%] left-0 z-20 will-change-transform"
      >
        {/* 随通关进度成长的辉光 */}
        <div
          ref={runnerGlowRef}
          aria-hidden
          className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-glow/40 opacity-20 blur-2xl"
        />
        <Runner legsRef={legsRef} />
      </div>

      {/* 通关彩带容器 */}
      <div
        ref={confettiRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      />

      {/* 底部 minimap */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center gap-2 pb-5">
        {levels.map((_, i) => (
          <span
            key={i}
            ref={(el) => {
              dotRefs.current[i] = el;
            }}
            data-active={i === 0}
            className="h-1.5 w-1.5 rounded-full bg-white/20 transition-all duration-300 data-[active=true]:w-5 data-[active=true]:bg-accent-glow data-[active=true]:shadow-[0_0_10px_var(--accent-glow)]"
          />
        ))}
      </div>

      {/* 项目详情：随滚动自动预览（不冻结），点击锁定细看（冻结） */}
      <ProjectDetail
        level={detail}
        freeze={pinned}
        onPin={() => setPinned(true)}
        onClose={() => {
          setDetail(null);
          setPinned(false);
          autoIndexRef.current = lastArrivedRef.current;
        }}
      />
    </section>
  );
}

// 通关彩带：纯 DOM + GSAP，从中心迸发后自清理（滚动到终点触发）
function burstConfetti(host: HTMLElement) {
  const colors = ["#6366f1", "#818cf8", "#ffffff", "#a5b4fc"];
  for (let i = 0; i < 28; i++) {
    const d = document.createElement("div");
    d.style.cssText = `position:absolute;left:50%;top:42%;width:8px;height:8px;border-radius:2px;background:${colors[i % colors.length]};`;
    host.appendChild(d);
    gsap.to(d, {
      x: (Math.random() - 0.5) * 700,
      y: 260 + Math.random() * 220,
      rotation: Math.random() * 720,
      opacity: 0,
      duration: 1.3 + Math.random() * 0.8,
      ease: "power2.out",
      onComplete: () => d.remove(),
    });
  }
}

// 通关音效：Web Audio 合成一段上行琶音（无需音频文件）。浏览器无手势时静默。
function playWinChime(ctxRef: { current: AudioContext | null }) {
  try {
    if (typeof window === "undefined" || !window.AudioContext) return;
    const ctx = (ctxRef.current ??= new AudioContext());
    if (ctx.state === "suspended") void ctx.resume();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = f;
      const t = now + i * 0.09;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.07, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  } catch {
    // 忽略：浏览器可能在无用户手势时拒绝音频
  }
}

/* ============================================================
   霓虹奔跑角色（纯 SVG + GSAP，无美术资源）
   ============================================================ */
function Runner({
  legsRef,
}: {
  legsRef?: { current: gsap.core.Timeline | null };
}) {
  const legA = useRef<SVGGElement>(null);
  const legB = useRef<SVGGElement>(null);
  const body = useRef<SVGGElement>(null);

  useEffect(() => {
    gsap.set(legA.current, { rotation: -24, svgOrigin: "0 -12" });
    gsap.set(legB.current, { rotation: 24, svgOrigin: "0 -12" });

    const legs = gsap.timeline({ repeat: -1, yoyo: true });
    legs
      .to(legA.current, { rotation: 24, svgOrigin: "0 -12", duration: 0.3, ease: "sine.inOut" }, 0)
      .to(legB.current, { rotation: -24, svgOrigin: "0 -12", duration: 0.3, ease: "sine.inOut" }, 0);
    if (legsRef) legsRef.current = legs;

    const bob = gsap.to(body.current, {
      y: -2.5,
      duration: 0.15,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });

    return () => {
      legs.kill();
      bob.kill();
      if (legsRef) legsRef.current = null;
    };
  }, [legsRef]);

  return (
    <svg
      width="60"
      height="80"
      viewBox="-30 -54 60 80"
      aria-hidden
      className="overflow-visible drop-shadow-[0_0_14px_var(--accent-glow)]"
    >
      <circle cx="0" cy="-24" r="20" fill="var(--accent)" opacity="0.12" />
      <g
        ref={body}
        stroke="var(--accent-glow)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      >
        {/* 头 */}
        <circle cx="0" cy="-40" r="7" fill="var(--accent)" />
        {/* 躯干 */}
        <line x1="0" y1="-32" x2="0" y2="-12" />
        {/* 双臂 */}
        <line x1="0" y1="-27" x2="12" y2="-19" />
        <line x1="0" y1="-27" x2="-9" y2="-23" />
        {/* 双腿（绕髋点 0,-12 摆动） */}
        <g ref={legA}>
          <line x1="0" y1="-12" x2="9" y2="7" />
        </g>
        <g ref={legB}>
          <line x1="0" y1="-12" x2="-7" y2="7" />
        </g>
      </g>
    </svg>
  );
}

/* ============================================================
   关卡卡片（深色霓虹，桌面面板与静态回退共用）
   ============================================================ */
function LevelCard({
  level,
  index,
  onOpen,
}: {
  level: Level;
  index: number;
  onOpen?: () => void;
}) {
  const { t } = useLanguage();
  const clickable = !!onOpen;
  return (
    <div
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={onOpen}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpen?.();
              }
            }
          : undefined
      }
      className={`group/card rounded-2xl border p-5 ${
        clickable
          ? "cursor-pointer transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-[0_0_46px_-8px_var(--accent-glow)]"
          : ""
      } ${
        level.highlight
          ? "border-accent/60 bg-[#15122b] shadow-[0_0_40px_-10px_var(--accent-glow)]"
          : "border-white/10 bg-[#101019]"
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs text-accent-glow">
          LV.{String(index + 1).padStart(2, "0")}
        </span>
        <span className="min-w-0 truncate font-mono text-[11px] text-white/45">
          {level.company} · {level.period}
        </span>
        {level.highlight && (
          <span className="ml-auto shrink-0 rounded-full bg-accent/25 px-2 py-0.5 text-[10px] font-medium text-accent-glow">
            {t("主线", "Featured")}
          </span>
        )}
      </div>

      <h3 className="mt-2 text-lg font-semibold leading-snug text-white">
        {level.name}
      </h3>

      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/65">
        {level.summary}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {level.stack.slice(0, 6).map((s) => (
          <span
            key={s}
            className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-white/60"
          >
            {s}
          </span>
        ))}
      </div>

      <div className="mt-3 flex gap-2 border-t border-white/10 pt-3 text-[13px] leading-relaxed text-white/70">
        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
        <span className="line-clamp-2">{level.contribution}</span>
      </div>

      {clickable && (
        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent/10 px-2.5 py-1 font-mono text-[11px] font-medium text-accent-glow">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-glow opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent-glow" />
            </span>
            {t("点击查看项目链路", "View project flow")}
          </span>
          <span className="text-accent-glow transition-transform duration-300 group-hover/card:translate-x-1">
            →
          </span>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   项目整体链路：把项目的端到端阶段画成一条逐级「流入」的流程图。
   节点 + 连接线依次入场，营造「链路点亮」的流动感。
   ============================================================ */
function ProjectFlow({
  flow,
  reduced,
}: {
  flow: readonly string[];
  reduced: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2.5">
      {flow.map((step, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <motion.span
              aria-hidden
              initial={reduced ? false : { opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{
                duration: 0.25,
                delay: reduced ? 0 : 0.1 + i * 0.12,
              }}
              className="h-px w-5 origin-left rounded bg-gradient-to-r from-accent-glow to-accent-glow/30 sm:w-7"
            />
          )}
          <motion.span
            initial={reduced ? false : { opacity: 0, y: 8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.32,
              delay: reduced ? 0 : 0.04 + i * 0.12,
              ease: EASE.outExpo,
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 text-xs text-white/90 shadow-[0_0_18px_-7px_var(--accent-glow)]"
          >
            <span className="font-mono text-[10px] text-accent-glow">
              {String(i + 1).padStart(2, "0")}
            </span>
            {step}
          </motion.span>
        </Fragment>
      ))}
    </div>
  );
}

/* ============================================================
   项目详情弹窗：点击关卡卡片放大弹出，展示完整链路 + 技术栈 + 全部贡献。
   用 portal 渲染到 body，避开 pinned section 的 transform/overflow 裁剪。
   ============================================================ */
function ProjectDetail({
  level,
  onClose,
  freeze = true,
  onPin,
}: {
  level: Level | null;
  onClose: () => void;
  freeze?: boolean; // true=锁定阅读（冻结滚动）；false=随滚动自动预览
  onPin?: () => void; // 自动预览模式下点击卡片 → 锁定
}) {
  const reduced = useReducedMotionPref();
  const { t } = useLanguage();
  const cardRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // 仅「锁定阅读」(freeze) 时冻结 Lenis 滚动 + Esc 关闭 + 聚焦；
  // 自动预览模式跟随滚动、不冻结、不抢焦点。
  useEffect(() => {
    if (!level || !freeze) return;
    const lenis = window.__lenis;
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    const raf = requestAnimationFrame(() => cardRef.current?.focus());
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(raf);
    };
  }, [level, freeze]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {level && (
        <motion.div
          className={`fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 ${
            freeze ? "" : "pointer-events-none"
          }`}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* 锁定阅读时才有暗色遮罩（点击关闭）；自动预览不挡视线、不拦滚动 */}
          {freeze && (
            <button
              type="button"
              aria-label={t("关闭详情", "Close details")}
              onClick={onClose}
              className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-sm"
            />
          )}

          {/* 详情卡：放大入场 */}
          <motion.div
            ref={cardRef}
            role="dialog"
            aria-modal={freeze ? "true" : undefined}
            aria-label={level.name}
            tabIndex={-1}
            onClick={freeze ? undefined : onPin}
            onMouseMove={(e) => {
              if (reduced || !cardRef.current) return;
              const r = cardRef.current.getBoundingClientRect();
              cardRef.current.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
              cardRef.current.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
            }}
            initial={reduced ? false : { opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.34, ease: EASE.outExpo }}
            className={`group pointer-events-auto relative z-10 flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-accent/45 bg-[#0d0d16] text-white shadow-[0_0_70px_-12px_var(--accent-glow)] outline-none ${
              freeze ? "" : "cursor-pointer"
            }`}
          >
            {!reduced && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(380px_circle_at_var(--spot-x,50%)_var(--spot-y,50%),rgba(99,102,241,0.16),transparent_70%)]"
              />
            )}

            {/* 关闭按钮仅锁定模式显示；自动预览模式靠滚动切换、点击锁定 */}
            {freeze && (
              <button
                type="button"
                onClick={onClose}
                aria-label={t("关闭详情", "Close details")}
                className="absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 transition-colors hover:border-accent hover:text-white"
              >
                ✕
              </button>
            )}

            {/* 头部 */}
            <div className="relative z-10 shrink-0 border-b border-white/10 px-6 pb-5 pr-14 pt-6">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-white/45">
                <span className="text-accent-glow">{level.company}</span>
                <span>· {level.role}</span>
                <span>· {level.period}</span>
                {level.highlight && (
                  <span className="rounded-full bg-accent/25 px-2 py-0.5 text-[10px] font-medium text-accent-glow">
                    {t("主线", "Featured")}
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-2xl font-semibold leading-snug">
                {level.name}
              </h3>
              <p className="mt-1 font-mono text-xs text-white/40">{level.focus}</p>
            </div>

            {/* 主体：锁定模式可滚动；自动预览不抢滚轮（滚轮用于推进闯关） */}
            <div
              className={`relative z-10 min-h-0 flex-1 px-6 py-5 ${
                freeze ? "overflow-y-auto" : "overflow-hidden"
              }`}
            >
              {/* 项目整体链路（加分项：端到端流程一目了然） */}
              {level.flow.length > 0 && (
                <div className="mb-6">
                  <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent">
                    {t("项目整体链路", "Project flow")}
                  </p>
                  <ProjectFlow flow={level.flow} reduced={reduced} />
                </div>
              )}

              <p className="text-sm leading-relaxed text-white/70">
                {level.summary}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {level.stack.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-white/60"
                  >
                    {s}
                  </span>
                ))}
              </div>

              <p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-accent">
                {t(
                  `核心贡献 · ${level.contributions.length} 项`,
                  `Key contributions · ${level.contributions.length}`,
                )}
              </p>
              <ul className="mt-3 space-y-2.5">
                {level.contributions.map((c, i) => (
                  <li
                    key={i}
                    className="flex gap-3 text-[13.5px] leading-relaxed text-white/80"
                  >
                    <span className="mt-px shrink-0 font-mono text-xs text-accent-glow">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 自动预览页脚提示 */}
            {!freeze && (
              <div className="shrink-0 border-t border-white/10 px-6 py-2.5 text-center font-mono text-[10px] tracking-wide text-accent-glow/80">
                {t(
                  "点击锁定阅读 · 继续滚动切换下一项目",
                  "Click to lock · scroll for the next project",
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ============================================================
   终点 / 通关卡片
   ============================================================ */
function FinishCard() {
  const { resume, t } = useLanguage();
  const { phone, email, location } = resume.profile;

  return (
    <div className="w-[min(90%,400px)] rounded-2xl border border-accent/60 bg-[#15122b] p-6 shadow-[0_0_50px_-8px_var(--accent-glow)]">
      <span className="font-mono text-xs uppercase tracking-[0.3em] text-accent-glow">
        FINISH · {t("通关", "COMPLETE")}
      </span>
      <h3 className="mt-3 text-2xl font-semibold text-white">
        {t("恭喜通关 🎮", "Journey complete 🎮")}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-white/65">
        {t(
          "七个真实项目走到这里——比起继续读简历，不如直接聊聊？",
          "You made it through seven real projects. Instead of reading more, let's talk.",
        )}
      </p>
      <div className="mt-5 space-y-2 font-mono text-sm text-white/85">
        <div className="flex gap-3">
          <span className="w-12 shrink-0 text-white/40">email</span>
          <span>{email}</span>
        </div>
        <div className="flex gap-3">
          <span className="w-12 shrink-0 text-white/40">phone</span>
          <span>{phone}</span>
        </div>
        <div className="flex gap-3">
          <span className="w-12 shrink-0 text-white/40">city</span>
          <span>{location}</span>
        </div>
      </div>
      <a
        href="#contact"
        className="pointer-events-auto mt-6 inline-block rounded-full bg-accent px-5 py-2 text-sm font-medium text-white shadow-[0_0_30px_-5px_var(--accent-glow)] transition-transform hover:scale-[1.03]"
      >
        {t("前往联系方式 →", "Go to contact →")}
      </a>
    </div>
  );
}

/* ============================================================
   回退：reduced-motion / 窄屏的竖向静态闯关列表
   ============================================================ */
function StaticList() {
  const { resume, t } = useLanguage();
  const levels = buildLevels(resume);
  const [detail, setDetail] = useState<Level | null>(null);

  return (
    <section
      id="playground"
      className="relative mx-auto w-full max-w-2xl scroll-mt-24 px-6 py-28 md:py-36"
    >
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
        / {t("项目闯关", "Project journey")}
      </p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        {t("代表项目 · 闯关地图", "Projects · Journey map")}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-fg-muted">
        {t(
          "桌面端可横向滚动逐关闯关；这里按时间顺序逐关展示。",
          "On desktop, scroll horizontally through each level. Here, projects are listed chronologically.",
        )}
      </p>

      <div className="mt-12 space-y-5">
        {levels.map((lv, i) => (
          <div key={lv.company + lv.name} className="flex items-stretch gap-4">
            {/* 关卡轨道节点 */}
            <div className="flex shrink-0 flex-col items-center">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-accent/50 bg-accent/10 font-mono text-xs text-accent-glow">
                {String(i + 1).padStart(2, "0")}
              </span>
              {i < levels.length - 1 && <span className="mt-1 w-px flex-1 bg-border" />}
            </div>
            <div className="min-w-0 flex-1 pb-2">
              <LevelCard level={lv} index={i} onOpen={() => setDetail(lv)} />
            </div>
          </div>
        ))}

        {/* 终点 */}
        <div className="flex items-stretch gap-4">
          <div className="flex shrink-0 flex-col items-center">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-accent bg-accent/20 text-sm">
              🏁
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <FinishCard />
          </div>
        </div>
      </div>

      {/* 点击关卡卡片弹出的项目详情 */}
      <ProjectDetail level={detail} onClose={() => setDetail(null)} />
    </section>
  );
}

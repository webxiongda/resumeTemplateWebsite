> 注：2026-12-12 第六轮「纸与墨」改造已移除本文记录的动效组件（AgentTrace 改为单色执行记录后保留），本文仅作调研存档，现状见 PLAN.md 第六轮。

# 2026-11 ~ 2026-12 GitHub 新动效收集与落地

检索时间：2026-12-12。来源是 GitHub 仓库 / PR / 讨论区与 React Bits 官方更新日志；只收录近两个月出现或大改的效果，并写明本站怎么用、在哪里能看到。

## 收集清单

| 效果 | 来源（时间） | 原作做法 | 本站落地 | 位置 |
|---|---|---|---|---|
| Dither 抖动点阵 | [magicuidesign/magicui#1048](https://github.com/magicuidesign/magicui/pull/1048)（2026-11 合并） | WebGL2 共享上下文，17 种图案，可写 GLSL | `components/effects/DitherField.tsx`：不引 WebGL，低分辨率 ImageData + 4×4 Bayer 阈值，叠加流动波、指针光斑、点击波纹 | 全栈实验室后端面板背景 |
| Agent Swarm 光标群 | [zadescoxp/agent-swarm-effect](https://github.com/zadescoxp/agent-swarm-effect)（2026-11-08 创建） | 一群光标 Agent 描边框、逐字打字 | `components/effects/AgentSwarmText.tsx`：FE / BE 两个光标画框，AI 光标跟着打字位置走 | 全栈实验室标题 |
| Holo Mosaic 全息瓷砖 | [React Bits 更新日志](https://reactbits.dev/get-started/changelog)（2026-11-16） | 全息瓷砖随光扫出彩色、点击波 | `components/effects/HoloCard.tsx` + `globals.css` `.holo-*`：指针驱动锥形渐变 × 瓷砖遮罩，轻微 3D 倾斜 | 关于我 6 张亮点卡 |
| Heatwave 点击热浪 | [React Bits 更新日志](https://reactbits.dev/get-started/changelog)（2026-12-02） | 从一点升起热浪，点击发出波 | 合并进 HoloCard 的点击波纹、DitherField 的点击亮环 | 同上 |
| 弹簧变形 Toast | [YusufCeng1z/ding](https://github.com/YusufCeng1z/ding)（2026-11 创建） | 只有一个 toast，用弹簧物理原地变形 | `components/effects/SpringToast.tsx`：loading 胶囊 → 结果详情，同一元素 layout 弹簧撑开，错误时抖动 | 全栈实验室请求反馈 |
| Agent UI 执行轨迹 | [flohoeller/affectui](https://github.com/flohoeller/affectui)（2026-11 创建） | 给 Agent 做的组件：工具调用、trace、交接 | `components/effects/AgentTrace.tsx`：每步标 FE / BE / AI、状态与真实耗时条 | AI 问答、全栈实验室两侧面板 |

另外看过但没有落地的：React Bits 的 Line Spiral / Neon Glyphs（3D WebGL，首屏成本高）、Glass Surface（站内已有玻璃胶囊工具栏）、[philipnisevich/liquid-cursor-reveal](https://github.com/philipnisevich/liquid-cursor-reveal)（WebGL 流体，和已有 MagneticCursor 冲突）、[hazeglow/hazeglow](https://github.com/hazeglow/hazeglow)（颗粒渐变，Hero 已有 Aurora + 噪点）。

## 落地约束

- 零新增依赖：只用已有的 Motion、Canvas 2D 与 CSS。
- 全部接 `useReducedMotionPref()`：减少动效时不渲染光标 / 全息层 / 波纹，DitherField 只画一帧静态点阵。
- 指针跟随类效果只写 CSS 变量或 canvas，不触发 React 重渲染；DitherField 离开视口与页面隐藏时停止 rAF。
- 数字必须是真的：全栈实验室和 AI 执行轨迹里的耗时来自 `performance.now()` 与后端 `Server-Timing` 响应头（`lib/server-timing.ts`）。

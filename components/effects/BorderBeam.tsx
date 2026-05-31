/**
 * Border Beam：沿容器边框环绕一圈的发光光束（Magic UI 风格）。
 * 核心样式在 globals.css 的 `.border-beam`（conic-gradient + mask 只露 1.5px 边框 +
 * @property 角度动画）。放进任意 `position: relative`、有圆角的容器里即可；
 * reduced-motion 时全局动画兜底会自动停下。
 */
export function BorderBeam({ duration }: { duration?: number }) {
  return (
    <span
      aria-hidden
      className="border-beam"
      style={duration ? { animationDuration: `${duration}s` } : undefined}
    />
  );
}

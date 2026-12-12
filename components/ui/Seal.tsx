import { cn } from "@/lib/utils";

/**
 * 白文名章「熊阔彪印」：朱砂底、纸色字，竖排右起（右列「熊阔」、左列「彪印」）。
 * 纯装饰：不进入无障碍树；印文用 CSS content 画出，不进 DOM 文本，放进 h1 也不会污染标题文字。
 * 中英文界面都保留中文印文。
 */
export function Seal({ size = 44, className }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("seal", className)}
      style={{ "--seal-size": `${size}px` } as React.CSSProperties}
    >
      <span className="seal-text" data-text="熊阔彪印" />
    </span>
  );
}

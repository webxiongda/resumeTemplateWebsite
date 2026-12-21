import { Fragment } from "react";
import { parseBold } from "@/lib/rich-text";

/**
 * 把文本里的 **加粗** 渲染成 <strong>；全程 React 节点，不注入 HTML。
 * 拆分规则见 lib/rich-text.ts（未闭合的 ** 会被丢弃，句尾加粗正常闭合）。
 */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {parseBold(text).map((seg, i) =>
        seg.bold ? <strong key={i}>{seg.text}</strong> : <Fragment key={i}>{seg.text}</Fragment>,
      )}
    </>
  );
}

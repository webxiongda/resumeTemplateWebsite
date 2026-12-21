import { Fragment } from "react";

/**
 * 把文本里的 **加粗** 渲染成 <strong>；全程 React 节点，不注入 HTML。
 * 流式输出末尾可能残留未闭合的 **，先去掉，避免闪烁出裸星号。
 */
export function RichText({ text }: { text: string }) {
  const clean = text.replace(/\*\*$/, "");
  return (
    <>
      {clean.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
          <strong key={i}>{part.slice(2, -2)}</strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/** 按行渲染带加粗的文案（每行一条，行首加句点）。 */
export function RichLines({ text, className }: { text: string; className?: string }) {
  return (
    <ul className={className}>
      {text.split("\n").map((line, i) => (
        <li key={i}>
          <RichText text={line} />
        </li>
      ))}
    </ul>
  );
}

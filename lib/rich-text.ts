/** 一段文本：要么普通文字，要么加粗文字 */
export type RichSegment = { text: string; bold: boolean };

const MARK = "**";

/**
 * 把文案里的 **加粗** 标记拆成片段（只认成对的 **）。
 * ** 的个数为奇数时，最后一个视为未闭合（例如流式输出还没收尾）并丢弃，避免闪出裸星号；
 * 个数为偶数时一个都不动，句尾的加粗（「……**能回退**」）也能正常闭合。
 */
export function parseBold(text: string): RichSegment[] {
  const marks = text.split(MARK).length - 1;
  let clean = text;
  if (marks % 2 === 1) {
    const last = text.lastIndexOf(MARK);
    clean = text.slice(0, last) + text.slice(last + MARK.length);
  }
  return clean
    .split(/(\*\*[^*]+\*\*)/g)
    .filter((part) => part.length > 0)
    .map((part) =>
      part.length > MARK.length * 2 && part.startsWith(MARK) && part.endsWith(MARK)
        ? { text: part.slice(MARK.length, -MARK.length), bold: true }
        : { text: part, bold: false },
    );
}

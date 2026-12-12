import { Reveal } from "@/components/effects/Reveal";

/** 区块标题：序号 — 栏目名 / 标题 / 导语。文案由调用方按语言传入。 */
export function SectionHeader({
  index,
  label,
  title,
  lede,
}: {
  index: string;
  label: React.ReactNode;
  title: React.ReactNode;
  lede?: React.ReactNode;
}) {
  return (
    <Reveal as="header" className="section-head">
      <p className="section-index">
        <span>{index}</span>
        <span aria-hidden className="section-index-rule" />
        <span>{label}</span>
      </p>
      <h2 className="section-title">{title}</h2>
      {lede ? <p className="section-lede">{lede}</p> : null}
    </Reveal>
  );
}

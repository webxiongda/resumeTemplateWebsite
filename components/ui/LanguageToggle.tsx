"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";

export function LanguageToggle() {
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={t("切换到英文", "Switch to Chinese")}
      title={t("切换到英文", "Switch to Chinese")}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg-elevated/80 font-mono text-[11px] font-semibold text-fg-muted backdrop-blur transition-colors hover:border-accent hover:text-fg"
    >
      {language === "zh" ? "EN" : "中"}
    </button>
  );
}

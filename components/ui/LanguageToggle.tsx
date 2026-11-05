"use client";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function LanguageToggle() {
  const { language, toggleLanguage, t } = useLanguage();
  const label = t("切换到英文", "Switch to Chinese");

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="chromeless"
          size="floating"
          onClick={toggleLanguage}
          aria-label={label}
          className="font-mono text-[11px] font-semibold tracking-wide"
        >
          {language === "zh" ? "EN" : "中"}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

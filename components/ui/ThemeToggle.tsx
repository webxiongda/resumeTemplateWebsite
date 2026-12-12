"use client";

import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useUiStore } from "@/lib/store";

export function ThemeToggle() {
  const { t } = useLanguage();
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);

  const label =
    theme === "dark"
      ? t("切换到亮色", "Switch to light theme")
      : t("切换到暗色", "Switch to dark theme");

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="chromeless"
          size="floating"
          onClick={toggleTheme}
          aria-label={label}
        >
          {theme === "dark" ? (
            <Sun className="size-[17px]" strokeWidth={1.6} />
          ) : (
            <Moon className="size-[17px]" strokeWidth={1.6} />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

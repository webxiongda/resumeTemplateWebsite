"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { resume, type Resume } from "@/content/resume";
import { resumeEn } from "@/content/resume.en";

export type Language = "zh" | "en";

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (zh: string, en: string) => string;
  resume: Resume;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("zh");

  useEffect(() => {
    const saved = localStorage.getItem("language") === "en" ? "en" : "zh";
    const raf = requestAnimationFrame(() => setLanguage(saved));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === "en" ? "en" : "zh-CN";
    document.documentElement.dataset.language = language;
    try {
      localStorage.setItem("language", language);
    } catch {}
  }, [language]);

  const value: LanguageContextValue = {
    language,
    setLanguage,
    toggleLanguage: () =>
      setLanguage((current) => (current === "zh" ? "en" : "zh")),
    t: (zh, en) => (language === "zh" ? zh : en),
    resume: language === "zh" ? resume : resumeEn,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}

export function LocalizedText({ zh, en }: { zh: string; en: string }) {
  const { t } = useLanguage();
  return <>{t(zh, en)}</>;
}

"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import uiTexts from "@/config/ui-texts.json";

type Language = "en" | "bn";
type UiTexts = typeof uiTexts.en;

const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
  text: UiTexts;
}>({ language: "bn", setLanguage: () => undefined, text: uiTexts.bn });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("bn");
  const text = uiTexts[language];

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, text }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

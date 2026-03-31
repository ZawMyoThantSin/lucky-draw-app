"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { translations, type Language, type Translations } from "@/lib/translations";

type Theme = "dark" | "light";

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  t: Translations;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [theme, setThemeState] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  // Load saved preferences on mount
  useEffect(() => {
    const savedLang = localStorage.getItem("thingyan-lang") as Language | null;
    const savedTheme = localStorage.getItem("thingyan-theme") as Theme | null;
    
    if (savedLang && (savedLang === "en" || savedLang === "my")) {
      setLanguageState(savedLang);
    }
    
    if (savedTheme && (savedTheme === "dark" || savedTheme === "light")) {
      setThemeState(savedTheme);
      applyTheme(savedTheme);
    } else {
      applyTheme("light");
    }
    
    setMounted(true);
  }, []);

  const applyTheme = (newTheme: Theme) => {
    const root = document.documentElement;
    
    // Remove both classes first
    root.classList.remove("dark", "light");
    
    // Add the new theme class
    root.classList.add(newTheme);
    
    // Also set color-scheme for native elements
    root.style.colorScheme = newTheme;
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("thingyan-lang", lang);
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem("thingyan-theme", newTheme);
    applyTheme(newTheme);
  };

  const t = translations[language];

  // Prevent hydration mismatch by showing a minimal shell
  if (!mounted) {
    return (
      <AppContext.Provider
        value={{
          language: "en",
          setLanguage: () => {},
          theme: "light",
          setTheme: () => {},
          t: translations.en,
        }}
      >
        <div className="min-h-screen bg-white" />
      </AppContext.Provider>
    );
  }

  return (
    <AppContext.Provider value={{ language, setLanguage, theme, setTheme, t }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}

"use client";

import { useState } from "react";
import { useApp } from "@/contexts/app-context";

export default function SettingsToggle() {
  const { language, setLanguage, theme, setTheme, t } = useApp();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      {/* Settings button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
        title={t.settings}
        aria-label={t.settings}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      </button>

      {/* Dropdown panel */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Panel */}
          <div className="absolute right-0 top-10 sm:top-12 z-50 w-56 sm:w-64 panel-bg rounded-xl shadow-2xl overflow-hidden animate-bounce-in">
            <div className="p-3 sm:p-4 border-b border-primary/10">
              <h3 className="font-bold text-foreground text-xs sm:text-sm">{t.settings}</h3>
            </div>

            <div className="p-3 sm:p-4 space-y-4 sm:space-y-5">
              {/* Language Toggle */}
              <div>
                <label className="text-[10px] sm:text-xs font-semibold text-primary uppercase tracking-wider mb-1.5 sm:mb-2 block">
                  {t.language}
                </label>
                <div className="flex rounded-lg overflow-hidden border border-primary/20">
                  <button
                    onClick={() => setLanguage("en")}
                    className={`flex-1 py-2 sm:py-2.5 text-xs sm:text-sm font-bold transition-all duration-200 ${
                      language === "en"
                        ? "bg-primary text-primary-foreground"
                        : "bg-transparent text-muted-foreground hover:bg-primary/10"
                    }`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => setLanguage("my")}
                    className={`flex-1 py-2 sm:py-2.5 text-xs sm:text-sm font-bold transition-all duration-200 ${
                      language === "my"
                        ? "bg-primary text-primary-foreground"
                        : "bg-transparent text-muted-foreground hover:bg-primary/10"
                    }`}
                  >
                    မြန်မာ
                  </button>
                </div>
              </div>

              {/* Theme Toggle */}
              <div>
                <label className="text-[10px] sm:text-xs font-semibold text-primary uppercase tracking-wider mb-1.5 sm:mb-2 block">
                  {t.theme}
                </label>
                <div className="flex rounded-lg overflow-hidden border border-primary/20">
                  <button
                    onClick={() => setTheme("light")}
                    className={`flex-1 py-2 sm:py-2.5 text-xs sm:text-sm font-bold transition-all duration-200 flex items-center justify-center gap-1 sm:gap-2 ${
                      theme === "light"
                        ? "bg-primary text-primary-foreground"
                        : "bg-transparent text-muted-foreground hover:bg-primary/10"
                    }`}
                  >
                    <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                      />
                    </svg>
                    {t.lightMode}
                  </button>
                  <button
                    onClick={() => setTheme("dark")}
                    className={`flex-1 py-2 sm:py-2.5 text-xs sm:text-sm font-bold transition-all duration-200 flex items-center justify-center gap-1 sm:gap-2 ${
                      theme === "dark"
                        ? "bg-primary text-primary-foreground"
                        : "bg-transparent text-muted-foreground hover:bg-primary/10"
                    }`}
                  >
                    <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                      />
                    </svg>
                    {t.darkMode}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

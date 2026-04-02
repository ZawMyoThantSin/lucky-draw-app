"use client";

import { useState } from "react";
import { useApp } from "@/contexts/app-context";
import SettingsToggle from "./settings-toggle";

interface SetupScreenProps {
  onComplete: (count: number) => void;
}

export default function SetupScreen({ onComplete }: SetupScreenProps) {
  const { t, language } = useApp();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const presets = [50, 100, 200, 300, 500];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(value, 10);
    if (!num || num < 2 || num > 9999) {
      setError(t.enterNumber);
      return;
    }
    setError("");
    onComplete(num);
  };

  const handlePreset = (n: number) => {
    setValue(String(n));
    setError("");
  };

  return (
    <div className="thingyan-bg w-full h-full flex flex-col items-center justify-center px-3 sm:px-6 py-4 sm:py-0 overflow-y-auto">
      {/* Settings toggle - top right */}
      <div className="absolute top-2 right-2 sm:top-4 sm:right-4 z-30">
        <SettingsToggle />
      </div>

      {/* Decorative top bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-yellow-400 to-transparent opacity-70" />

      {/* Header */}
      <div className="text-center mb-3 sm:mb-6 lg:mb-10 mt-8 sm:mt-0">
        <h2
          className="shimmer-text font-black leading-tight py-3"
          style={{ fontSize: language === "my" ? "clamp(1rem, 3vw, 2.5rem)" : "clamp(1.25rem, 4vw, 3.5rem)" }}
        >
          {t.definePool}
        </h2>
        <p className="text-muted-foreground mt-0.5 sm:mt-2 text-xs sm:text-sm lg:text-base">
          {t.howManyParticipants}
        </p>
      </div>

      {/* Card */}
      <div className="panel-bg rounded-lg sm:rounded-xl lg:rounded-2xl p-4 sm:p-6 lg:p-8 w-full max-w-xs sm:max-w-md lg:max-w-lg shadow-2xl">
        {/* Icon */}
        <div className="flex justify-center mb-3 sm:mb-5 lg:mb-6">
          <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full bg-yellow-400/15 flex items-center justify-center ring-2 ring-yellow-400/30">
            <svg className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4 lg:space-y-5">
          <div>
            <label className="block text-[9px] sm:text-[10px] lg:text-xs font-semibold text-yellow-400 mb-1 sm:mb-1.5 tracking-wide uppercase">
              {t.totalParticipantsCount}
            </label>
            <input
              type="number"
              min="2"
              max="9999"
              value={value}
              onChange={(e) => { setValue(e.target.value); setError(""); }}
              placeholder={t.placeHolder}
              className="w-full px-3 sm:px-4 py-2.5 sm:py-3 lg:py-4 rounded-lg bg-white/5 border border-yellow-400/20 text-foreground
                         placeholder-muted-foreground text-center text-xl sm:text-2xl lg:text-3xl font-black tracking-widest
                         focus:outline-none focus:border-yellow-400/60 focus:ring-2 focus:ring-yellow-400/20
                         transition-all duration-200"
              autoFocus
            />
            {error && (
              <p className="mt-1.5 text-red-400 text-[10px] sm:text-xs text-center">{error}</p>
            )}
          </div>

          {/* Presets */}
          <div>
            <p className="text-muted-foreground text-[9px] sm:text-[10px] lg:text-xs  tracking-wider mb-1.5 sm:mb-2 text-center">
              {t.quickSelect}
            </p>
            <div className="flex gap-1 sm:gap-1.5 lg:gap-2 flex-wrap justify-center">
              {presets.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handlePreset(n)}
                  className={`px-2.5 sm:px-3 lg:px-4 py-1 sm:py-1.5 lg:py-2 rounded-md sm:rounded-lg text-[10px] sm:text-xs lg:text-sm font-bold transition-all duration-200
                    ${value === String(n)
                      ? "bg-yellow-400 text-black scale-105"
                      : "bg-white/5 border border-yellow-400/20 text-yellow-400 hover:bg-yellow-400/10"
                    }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Info */}
          {value && !error && parseInt(value) >= 2 && (
            <div className="bg-sky-400/10 border border-sky-400/20 rounded-md sm:rounded-lg p-1 sm:p-3 text-center">
              <p className="text-sky-400 text-[10px] sm:text-xs lg:text-sm">
                {t.poolInfo(parseInt(value))}
              </p>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 sm:py-3.5 lg:py-4 rounded-md sm:rounded-lg font-black text-sm sm:text-base lg:text-lg text-black tracking-widest uppercase
                       transition-all duration-200 hover:scale-[1.02] active:scale-95"
            style={{ background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)" }}
          >
            {t.createPool}
          </button>
        </form>
      </div>

      {/* Water wave bottom */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none hidden sm:block" style={{ height: "clamp(30px, 5vh, 60px)" }}>
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-full h-full">
          <path d="M0,40 C360,70 720,10 1080,40 C1260,55 1380,50 1440,45 L1440,80 L0,80 Z"
            fill="rgba(56,189,248,0.3)" />
        </svg>
      </div>
    </div>
  );
}

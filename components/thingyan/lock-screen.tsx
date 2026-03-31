"use client";

import { useState, useRef } from "react";
import { useApp } from "@/contexts/app-context";
import SettingsToggle from "./settings-toggle";

interface LockScreenProps {
  onStart: () => void;
}

export default function LockScreen({ onStart }: LockScreenProps) {
  const { t, language } = useApp();
  const [ripples, setRipples] = useState<{ id: string; x: number; y: number }[]>([]);
  const [pressed, setPressed] = useState(false);
  const counterRef = useRef(0);

  const handleClick = () => {
    if (pressed) return;
    setPressed(true);
    onStart();
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const id = `ripple-${counterRef.current++}`;
    setRipples((prev) => [
      ...prev.slice(-8),
      { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
    ]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 1000);
  };

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden cursor-pointer thingyan-bg px-4"
      onMouseMove={handleMouseMove}
      onClick={handleClick}
    >
      {/* Settings toggle - top right */}
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30" onClick={(e) => e.stopPropagation()}>
        <SettingsToggle />
      </div>

      {/* Mouse ripple effects */}
      {ripples.map((r) => (
        <div
          key={r.id}
          className="absolute pointer-events-none rounded-full border border-sky-400/40 animate-water-ripple"
          style={{
            left: r.x - 20,
            top: r.y - 20,
            width: 40,
            height: 40,
          }}
        />
      ))}

      {/* Top decorative wave */}
      <div className="absolute top-0 left-0 right-0 h-1 sm:h-2 bg-gradient-to-r from-transparent via-yellow-400/60 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-1 sm:h-2 bg-gradient-to-r from-transparent via-sky-400/60 to-transparent" />

      {/* Radial glow behind title */}
      <div className="absolute w-[300px] sm:w-[450px] lg:w-[600px] h-[300px] sm:h-[450px] lg:h-[600px] rounded-full bg-yellow-400/5 blur-3xl pointer-events-none" />

      {/* Spinning decorative ring */}
      <div className="absolute w-[280px] sm:w-[400px] lg:w-[500px] h-[280px] sm:h-[400px] lg:h-[500px] rounded-full border border-yellow-400/10 animate-spin-slow pointer-events-none" />
      <div
        className="absolute w-[240px] sm:w-[340px] lg:w-[420px] h-[240px] sm:h-[340px] lg:h-[420px] rounded-full border border-sky-400/10 pointer-events-none"
        style={{ animation: "spin-slow 12s linear infinite reverse" }}
      />

      {/* Padauk flower icon */}
      <div className="mb-4 sm:mb-6 relative">
        <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 relative">
          <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-lg" style={{ filter: "drop-shadow(0 0 12px #FFD700aa)" }}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
              <ellipse
                key={i}
                cx="40" cy="40" rx="8" ry="18"
                fill="#FFD700"
                opacity="0.85"
                transform={`rotate(${angle} 40 40)`}
              />
            ))}
            <circle cx="40" cy="40" r="10" fill="#b8860b" />
            <circle cx="40" cy="40" r="6" fill="#FFD700" />
          </svg>
        </div>
      </div>

      {/* Main title */}
      <div className="text-center space-y-2 sm:space-y-3 px-4 sm:px-8 z-10">
        <p className="text-sky-400 text-sm sm:text-lg font-semibold tracking-widest uppercase">
          {t.myanmar}
        </p>
        <h1 className="shimmer-text font-black leading-none tracking-tight"
          style={{ fontSize: language === "my" ? "clamp(2rem, 6vw, 5rem)" : "clamp(2.5rem, 8vw, 7rem)" }}>
          {t.thingyan}
        </h1>
        <h2 className="text-foreground font-bold tracking-wide"
          style={{ fontSize: language === "my" ? "clamp(1rem, 3vw, 2.5rem)" : "clamp(1.25rem, 4vw, 3.5rem)" }}>
          {t.luckyDraw}
        </h2>
        <p className="text-green-400 text-xs sm:text-base font-medium tracking-wider mt-1 sm:mt-2">
          {t.subtitle}
        </p>
      </div>

      {/* Start button */}
      <button
        onClick={handleClick}
        className="mt-8 sm:mt-14 relative group"
        aria-label={t.start}
      >
        {/* Glow ring */}
        <div className="absolute inset-0 rounded-full bg-yellow-400/20 blur-xl scale-110 group-hover:scale-125 transition-transform duration-500" />
        <div
          className="relative px-10 sm:px-16 py-3 sm:py-5 rounded-full font-black text-lg sm:text-2xl tracking-widest uppercase text-black animate-glow-pulse"
          style={{
            background: "linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FFD700 100%)",
            backgroundSize: "200% auto",
          }}
        >
          {t.start}
        </div>
      </button>

      <p className="mt-6 sm:mt-8 text-muted-foreground text-xs sm:text-sm animate-pulse text-center">
        {t.clickToBegin}
      </p>

      {/* Bottom wave decoration */}
      <WaveDecoration />
    </div>
  );
}

function WaveDecoration() {
  return (
    <div className="absolute bottom-0 left-0 right-0 pointer-events-none overflow-hidden" style={{ height: "clamp(60px, 10vh, 120px)" }}>
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-full h-full" fill="none">
        <path
          d="M0,60 C240,100 480,20 720,60 C960,100 1200,20 1440,60 L1440,120 L0,120 Z"
          fill="rgba(56,189,248,0.08)"
        />
        <path
          d="M0,80 C200,40 400,100 600,70 C800,40 1000,100 1200,70 C1300,55 1380,80 1440,75 L1440,120 L0,120 Z"
          fill="rgba(56,189,248,0.05)"
        />
      </svg>
    </div>
  );
}

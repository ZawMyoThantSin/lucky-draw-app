"use client";

import { useState } from "react";
import LockScreen from "@/components/thingyan/lock-screen";
import SetupScreen from "@/components/thingyan/setup-screen";
import DrawingDashboard from "@/components/thingyan/drawing-dashboard";

export type AppScreen = "lock" | "setup" | "draw";

export type DrawHistory = {
  id: string;
  prizeTitle: string;
  numbers: number[];
  drawnAt: Date;
};

export default function Home() {
  const [screen, setScreen] = useState<AppScreen>("lock");
  const [totalParticipants, setTotalParticipants] = useState(0);
  const [pool, setPool] = useState<number[]>([]);
  const [history, setHistory] = useState<DrawHistory[]>([]);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleStart = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setScreen("setup");
      setIsTransitioning(false);
    }, 900);
  };

  const handleSetupComplete = (count: number) => {
    const newPool = Array.from({ length: count }, (_, i) => i + 1);
    setTotalParticipants(count);
    setPool(newPool);
    setScreen("draw");
  };

  const handleDraw = (prizeTitle: string, drawn: number[]) => {
    const entry: DrawHistory = {
      id: crypto.randomUUID(),
      prizeTitle,
      numbers: drawn,
      drawnAt: new Date(),
    };
    setHistory((prev) => [entry, ...prev]);
    setPool((prev) => prev.filter((n) => !drawn.includes(n)));
  };

  const handleReset = () => {
    setScreen("lock");
    setPool([]);
    setTotalParticipants(0);
    setHistory([]);
    setIsTransitioning(false);
  };

  return (
    <main className="min-h-screen overflow-hidden relative flex flex-col w-full">
      {/* Lock Screen - with Background - Clickable */}
      {screen === "lock" && (
        <div
          className={`relative w-full h-screen flex flex-col transition-transform duration-900 ${isTransitioning ? '-translate-y-full' : 'translate-y-0'
            }`}
          onClick={handleStart}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              handleStart();
            }
          }}
        >
          {/* Full Screen Background Image */}
          <div
            className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: 'url(/background.png)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />

          {/* Floating petals layer */}
          <FloatingPetals />

          {/* Clickable Overlay - entire screen is clickable */}
          <div className="absolute inset-0 z-10 cursor-pointer" />

          {/* Fixed Footer */}
          {/* <footer className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-r from-amber-900 to-yellow-900 border-t-2 border-yellow-600 py-3 px-4">
            <div className="max-w-full mx-auto flex flex-wrap items-center justify-between gap-3 text-xs md:text-sm">
              <div className="flex items-center gap-2">
                <span className="font-bold text-yellow-100">SPONSORED BY:</span>
                <span className="text-yellow-200">Myanma Port Authority</span>
              </div>

              <div className="flex items-center gap-4 text-yellow-200">
                <a href="#" onClick={(e) => e.stopPropagation()} className="hover:text-yellow-100 transition">Terms & Conditions</a>
                <span className="text-yellow-600">|</span>
                <a href="#" onClick={(e) => e.stopPropagation()} className="hover:text-yellow-100 transition">Privacy Policy</a>
                <span className="text-yellow-600">|</span>
                <a href="#" onClick={(e) => e.stopPropagation()} className="hover:text-yellow-100 transition">CONTACT</a>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-yellow-200 text-xs">© 2026 MPA Thingyan Lucky Draw</span>
                <div className="flex gap-2">
                  <a href="#" onClick={(e) => e.stopPropagation()} className="text-yellow-300 hover:text-yellow-100 transition">f</a>
                  <a href="#" onClick={(e) => e.stopPropagation()} className="text-yellow-300 hover:text-yellow-100 transition">𝕏</a>
                  <a href="#" onClick={(e) => e.stopPropagation()} className="text-yellow-300 hover:text-yellow-100 transition">📷</a>
                </div>
              </div>
            </div>
          </footer> */}
        </div>
      )}

      {/* Setup Screen with Slide-up Transition */}
      {screen === "setup" && (
        <div
          className="relative w-full h-screen w-full h-screen animate-bounce-in"
        >
          <SetupScreen onComplete={handleSetupComplete} />
        </div>
      )}

      {/* Drawing Dashboard */}
      {screen === "draw" && (
        <div className="relative w-full h-screen">
          <DrawingDashboard
            pool={pool}
            totalParticipants={totalParticipants}
            history={history}
            onDraw={handleDraw}
            onReset={handleReset}
          />
        </div>
      )}


    </main>
  );
}

function FloatingPetals() {
  const petals = Array.from({ length: 28 }, (_, i) => ({
    id: i,
    left: `${(i * 3.5 + Math.random() * 5) % 100}%`,
    size: 8 + (i % 5) * 5,
    delay: `${(i * 0.8) % 8}s`,
    duration: `${7 + (i % 6) * 2.5}s`,
    color: i % 4 === 0 ? "#FFD700" : i % 4 === 1 ? "#FFA500" : i % 4 === 2 ? "#38BDF8" : "#4ADE80",
    type: i % 4,
  }));

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {petals.map((p) => (
        <div
          key={p.id}
          className="absolute animate-float-petal opacity-70"
          style={{
            left: p.left,
            top: "-30px",
            width: p.size,
            height: p.size,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        >
          {p.type === 0 ? (
            // Padauk flower - full flower
            <svg viewBox="0 0 20 20" fill={p.color} xmlns="http://www.w3.org/2000/svg">
              <circle cx="10" cy="10" r="2" />
              {[0, 72, 144, 216, 288].map((angle) => (
                <ellipse key={angle} cx="10" cy="10" rx="3" ry="6"
                  fill={p.color} opacity="0.9"
                  transform={`rotate(${angle} 10 10)`} />
              ))}
            </svg>
          ) : p.type === 1 ? (
            // Padauk petal - single petal
            <svg viewBox="0 0 20 20" fill={p.color} xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="10" cy="10" rx="4" ry="9" opacity="0.85" />
              <circle cx="10" cy="10" r="2" opacity="0.9" />
            </svg>
          ) : p.type === 2 ? (
            // Water droplet
            <svg viewBox="0 0 20 24" fill={p.color} xmlns="http://www.w3.org/2000/svg">
              <path d="M10 2 C10 2 2 10 2 15 A8 8 0 0 0 18 15 C18 10 10 2 10 2Z" opacity="0.85" />
            </svg>
          ) : (
            // Star / sparkle
            <svg viewBox="0 0 20 20" fill={p.color} xmlns="http://www.w3.org/2000/svg">
              <polygon points="10,2 12,8 18,8 13,12 15,18 10,14 5,18 7,12 2,8 8,8" opacity="0.9" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}

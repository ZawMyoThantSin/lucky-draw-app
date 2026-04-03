"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { DrawHistory } from "@/app/page";
import { useApp } from "@/contexts/app-context";
import NumberCard from "./number-card";
import HistoryPanel from "./history-panel";
import FinalResults from "./final-results";
import SettingsToggle from "./settings-toggle";
import DrawModeSelector from "./draw-mode-selector";
import { useSoundEffects } from "@/hooks/use-sound-effects";

interface DrawingDashboardProps {
  pool: number[];
  totalParticipants: number;
  history: DrawHistory[];
  onDraw: (prizeTitle: string, drawn: number[]) => void;
  onReset: () => void;
}

type DrawPhase = "idle" | "selectMode" | "shuffling" | "revealing" | "done";
type DrawMode = "single" | "multiple";

interface RevealedCard {
  number: number;
  index: number;
  revealed: boolean;
  state?: "hidden" | "shuffling" | "revealed"; // Individual card state
}

export default function DrawingDashboard({
  pool,
  totalParticipants,
  history,
  onDraw,
  onReset,
}: DrawingDashboardProps) {
  const { t, language } = useApp();
  const [prizeTitle, setPrizeTitle] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [phase, setPhase] = useState<DrawPhase>("idle");
  const [drawMode, setDrawMode] = useState<DrawMode | null>(null);
  const [currentCards, setCurrentCards] = useState<RevealedCard[]>([]);
  const [shuffleDisplay, setShuffleDisplay] = useState<number[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showFinalResults, setShowFinalResults] = useState(false);
  const [error, setError] = useState("");
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [allDrawnNumbers, setAllDrawnNumbers] = useState<number[]>([]);
  const [currentSingleDrawIndex, setCurrentSingleDrawIndex] = useState(0);
  const [showSingleDrawNextButton, setShowSingleDrawNextButton] = useState(false);
  const [singleDrawCurrentIndex, setSingleDrawCurrentIndex] = useState(0);
  const [batchFinalized, setBatchFinalized] = useState(false);
  const [isSingleDrawAnimating, setIsSingleDrawAnimating] = useState(false);
  const [singleDrawSpinningNumber, setSingleDrawSpinningNumber] = useState<number>(0);
  const [cardShuffleStates, setCardShuffleStates] = useState<Record<number, number[]>>({}); // Track shuffle numbers for each card
  const spinIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const shuffleIntervalsRef = useRef<Record<number, NodeJS.Timeout>>({});
  const { playDrumroll, playWaterSplash, stopDrumroll, toggleMusic, musicEnabled } = useSoundEffects();

  const remaining = pool.length;
  const drawn = totalParticipants - remaining;
  const isPoolEmpty = remaining === 0;

  const stopShuffleInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopShuffleInterval();
      // Clean up all shuffle intervals
      Object.values(shuffleIntervalsRef.current).forEach((interval) => clearInterval(interval));
      shuffleIntervalsRef.current = {};
    };
  }, [stopShuffleInterval]);

  useEffect(() => {
    if (drawMode !== "multiple" || (phase !== "revealing" && phase !== "done")) {
      return;
    }

    const activeIndex = currentCards.findIndex((card) => card.state === "shuffling");
    if (activeIndex < 0) return;

    const el = document.getElementById(`draw-card-${activeIndex}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [currentCards, drawMode, phase]);

  const pickRandomFromPool = (pool: number[], qty: number): number[] => {
    const result = new Set<number>();
  
    while (result.size < qty) {
      const rand = pool[Math.floor(Math.random() * pool.length)];
      result.add(rand);
    }
  
    return Array.from(result);
  };
  /*  original
  const pickRandomFromPool = (currentPool: number[], qty: number): number[] => {
    const shuffled = [...currentPool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, qty);
  };
  */

  const handleModeSelected = (mode: DrawMode) => {
    setDrawMode(mode);
    setPhase("shuffling");
    handleDrawWithMode(mode);
  };

  const handleDrawWithMode = async (mode: DrawMode) => {
    const qty = parseInt(quantity, 10);
    if (!prizeTitle.trim()) {
      setError(t.enterPrizeTitle);
      return;
    }
    if (!qty || qty < 1) {
      setError(t.quantityAtLeast);
      return;
    }
    if (qty > remaining) {
      setError(t.onlyRemaining(remaining));
      return;
    }
    setError("");
    
    // Clean up any existing shuffle intervals before starting new draw
    Object.values(shuffleIntervalsRef.current).forEach((interval) => clearInterval(interval));
    shuffleIntervalsRef.current = {};
    setCardShuffleStates({});

    const drawnNumbers = pickRandomFromPool(pool, qty);
    setAllDrawnNumbers(drawnNumbers);
    setCurrentPage(0);

    // For single mode: paginate into groups of 14 for display
    // For multiple mode: load ALL winners at once — no pagination
    const pageSize = 14;
    const firstPageNumbers = mode === "single"
      ? drawnNumbers.slice(0, pageSize)
      : drawnNumbers; // all numbers, no limit

    const cards: RevealedCard[] = firstPageNumbers.map((n, i) => ({
      number: n,
      index: i,
      revealed: false,
    }));

    setCurrentCards(cards);
    playDrumroll();

    // Shuffle animation — size matches what will be displayed
    // intervalRef.current = setInterval(() => {
    //   setShuffleDisplay(
    //     Array.from({ length: firstPageNumbers.length }, () =>
    //       Math.floor(Math.random() * totalParticipants) + 1
    //     )
    //   );
    // }, 80);

    // After 2.5s, stop and reveal one by one
    setTimeout(async () => {
      stopShuffleInterval();
      stopDrumroll();
      setPhase("revealing");

      // Sequential reveal based on draw mode
      if (mode === "single") {
        // Single Draw: Show first card and pause for user to click Next
        await new Promise<void>((resolve) => {
          setTimeout(() => {
            setCurrentSingleDrawIndex(0);
            setSingleDrawCurrentIndex(0);
            setCurrentCards((prev) =>
              prev.map((c) => (c.index === 0 ? { ...c, revealed: true } : c))
            );
            playWaterSplash();
            setConfettiTrigger((t) => t + 1);
            
            if (drawnNumbers.length === 1) {
              finalizeBatch(drawnNumbers);
            } else {
              setShowSingleDrawNextButton(true);
            }
            setPhase("done");
            resolve();
          }, 200);
        });
      } else {
        // Multiple Draws: One-by-one sequential spinning reveal
        // Initialize all cards as hidden (showing ?)
        setCurrentCards(
          cards.map((c) => ({
            ...c,
            state: "hidden" as const,
          }))
        );

        // Sequential reveal: one box spins at a time, others remain static
        playDrumroll();
        const spinDuration = 1000; // ms for each box's spin animation
        
        for (let i = 0; i < cards.length; i++) {
          await new Promise<void>((resolve) => {
            // Start spinning this specific box
            setCurrentCards((prev) =>
              prev.map((c) => ({
                ...c,
                state: c.index < i ? "revealed" : c.index === i ? "shuffling" : "hidden",
              }))
            );

            // Animate shuffle display for the current spinning box
            let shuffleInterval = setInterval(() => {
              setCardShuffleStates((prev) => ({
                ...prev,
                [i]: [Math.floor(Math.random() * totalParticipants) + 1],
              }));
            }, 80);

            // After spin duration, reveal this box and stop its animation
            setTimeout(() => {
              clearInterval(shuffleInterval);
              
              // Reveal the number for this box
              setCurrentCards((prev) =>
                prev.map((c) =>
                  c.index === i ? { ...c, state: "revealed", revealed: true } : c
                )
              );
              
              // Clear shuffle display
              setCardShuffleStates((prev) => ({ ...prev, [i]: [] }));

              // Play sound effect when this box is revealed
              playWaterSplash();
              setConfettiTrigger((t) => t + 1);
              
              resolve();
            }, spinDuration);
          });
        }

        stopDrumroll();
        setPhase("done");

        // Call onDraw exactly once with ALL drawn numbers
        onDraw(prizeTitle, drawnNumbers);
      }
    }, 800);
  };

  const finalizeBatch = (numbersOverride?: number[]) => {
    // Only finalize once per batch
    const numbersToFinalize = numbersOverride ?? allDrawnNumbers;
    if (!batchFinalized && numbersToFinalize.length > 0) {
      setBatchFinalized(true);
      onDraw(prizeTitle, numbersToFinalize);
    }
  };

  const handleSingleDrawNext = async () => {
    setIsSingleDrawAnimating(true);
    const nextIndex = singleDrawCurrentIndex + 1;
    const pageSize = 14;
    
    if (nextIndex >= currentCards.length) {
      // All cards on current page revealed - check if there are more pages
      const currentPageNum = currentPage;
      const totalPagesCount = Math.ceil(allDrawnNumbers.length / pageSize);
      
      if (currentPageNum < totalPagesCount - 1) {
        // More pages exist - transition to next page
        const nextPageNum = currentPageNum + 1;
        const pageNumbers = allDrawnNumbers.slice(nextPageNum * pageSize, (nextPageNum + 1) * pageSize);
        const cards: RevealedCard[] = pageNumbers.map((n, i) => ({
          number: n,
          index: i,
          revealed: false,
        }));

        setCurrentPage(nextPageNum);
        setCurrentCards(cards);
        setCurrentSingleDrawIndex(0);
        setSingleDrawCurrentIndex(0);
        setPhase("shuffling");
        playDrumroll();

        // Shuffle animation
        intervalRef.current = setInterval(() => {
          setShuffleDisplay(
            Array.from({ length: pageNumbers.length }, () =>
              Math.floor(Math.random() * totalParticipants) + 1
            )
          );
        }, 80);

        // After 2.5s, stop and reveal first card
        setTimeout(async () => {
          stopShuffleInterval();
          stopDrumroll();
          setPhase("done");

          await new Promise<void>((resolve) => {
            setTimeout(() => {
              setCurrentSingleDrawIndex(0);
              setSingleDrawCurrentIndex(0);
              setCurrentCards((prev) =>
                prev.map((c) => (c.index === 0 ? { ...c, revealed: true } : c))
              );
              playWaterSplash();
              setConfettiTrigger((t) => t + 1);
              setIsSingleDrawAnimating(false);
              resolve();
            }, 200);
          });
        }, 2500);
      }
      // Don't call onDraw here - user is just viewing paginated results
      return;
    }

    // Trigger shuffle phase before revealing the next card
    setPhase("shuffling");
    playDrumroll();

    // Start shuffle display animation
    intervalRef.current = setInterval(() => {
      setShuffleDisplay(
        Array.from({ length: currentCards.length }, () =>
          Math.floor(Math.random() * totalParticipants) + 1
        )
      );
    }, 80);

    // After shuffle duration (800-1000ms), reveal the card
    await new Promise<void>((resolve) => {
      setTimeout(() => {
        // Stop the shuffle animation
        stopShuffleInterval();
        stopDrumroll();
        setPhase("done");

        // Clear shuffle display and reveal the actual card
        setSingleDrawCurrentIndex(nextIndex);
        setCurrentSingleDrawIndex(nextIndex);
        setCurrentCards((prev) =>
          prev.map((c) => (c.index === nextIndex ? { ...c, revealed: true } : c))
        );
        setShuffleDisplay([]);
        playWaterSplash();
        setConfettiTrigger((t) => t + 1);
        setIsSingleDrawAnimating(false);

        // Check if this is the last winner - auto-finalize if so
        const revealedGlobalIndex = currentPage * pageSize + nextIndex;
        if (revealedGlobalIndex === allDrawnNumbers.length - 1) {
          finalizeBatch();
        }

        resolve();
      }, 900); // Shuffle duration: 900ms
    });
  };

  // handleNextPage is used only by Single Draw mode pagination.
  // Multiple Draw mode no longer paginates — all winners are loaded and revealed at once.
  const handleNextPage = async () => {
    const pageSize = 14;
    const nextPage = currentPage + 1;
    const totalPages = Math.ceil(allDrawnNumbers.length / pageSize);

    if (nextPage >= totalPages) {
      // No more pages — this shouldn't normally happen for single mode
      // because finalizeBatch is called when the last card is revealed.
      return;
    }

    const pageNumbers = allDrawnNumbers.slice(nextPage * pageSize, (nextPage + 1) * pageSize);
    const cards: RevealedCard[] = pageNumbers.map((n, i) => ({
      number: n,
      index: i,
      revealed: false,
    }));

    setCurrentPage(nextPage);
    setCurrentCards(cards);
    setCurrentSingleDrawIndex(0);
    setSingleDrawCurrentIndex(0);
    setPhase("shuffling");
    playDrumroll();

    intervalRef.current = setInterval(() => {
      setShuffleDisplay(
        Array.from({ length: pageNumbers.length }, () =>
          Math.floor(Math.random() * totalParticipants) + 1
        )
      );
    }, 80);

    setTimeout(async () => {
      stopShuffleInterval();
      stopDrumroll();

      await new Promise<void>((resolve) => {
        setTimeout(() => {
          setCurrentSingleDrawIndex(0);
          setSingleDrawCurrentIndex(0);
          setCurrentCards((prev) =>
            prev.map((c) => (c.index === 0 ? { ...c, revealed: true } : c))
          );
          playWaterSplash();
          setConfettiTrigger((t) => t + 1);
          setPhase("done");
          resolve();
        }, 200);
      });
    }, 2500);
  };

  const handleNewDraw = () => {
    setPhase("idle");
    setCurrentCards([]);
    setShuffleDisplay([]);
    setAllDrawnNumbers([]);
    setCurrentPage(0);
    setCurrentSingleDrawIndex(0);
    setSingleDrawCurrentIndex(0);
    setShowSingleDrawNextButton(false);
    setDrawMode(null);
    setPrizeTitle("");
    setQuantity("1");
    setBatchFinalized(false);
  };

  const handleDraw = () => {
    if (!prizeTitle.trim()) {
      setError(t.enterPrizeTitle);
      return;
    }
    
    const qty = parseInt(quantity, 10);
    if (!quantity || isNaN(qty) || qty < 1) {
      setError("Please enter a valid quantity (minimum 1)");
      return;
    }
    
    if (qty > remaining) {
      setError(t.onlyRemaining(remaining));
      return;
    }
    
    setPhase("selectMode");
  };

  // Show final results page when pool is empty and user clicks "Show Results"
  if (showFinalResults) {
    return (
      <FinalResults
        history={history}
        totalParticipants={totalParticipants}
        onExit={onReset}
      />
    );
  }

  const remainingPct = ((remaining / totalParticipants) * 100).toFixed(1);

  // Pagination info — only relevant for Single Draw mode
  const pageSize = 14;
  const maxDisplay = 15; 
  const visibleCards = shuffleDisplay.slice(0, maxDisplay);
  const isMultiDrawActive =
    drawMode === "multiple" && (phase === "shuffling" || phase === "revealing" || phase === "done");

  return (
    <div className="thingyan-bg w-full h-full flex flex-col overflow-hidden">
      {/* Confetti canvas */}
      <ConfettiEffect trigger={confettiTrigger} />

      {/* Draw Mode Selector Modal */}
      {phase === "selectMode" && (
        <DrawModeSelector 
          onSelect={handleModeSelected}
          quantity={parseInt(quantity, 10)}
          onClose={() => setPhase("idle")} 
        />
      )}

      {/* Top Header Bar - Responsive */}
      <header className="flex flex-col lg:flex-row items-center justify-between px-3 sm:px-4 lg:px-6 py-2 sm:py-3 border-b border-yellow-400/10 shrink-0 gap-2 lg:gap-0 relative">
        {/* Left decorative padauk */}
        {/* <div className="absolute left-0 top-1/2 transform -translate-y-1/2 pointer-events-none opacity-40 hidden lg:block">
          <img 
            src="/padauk-flower.jpg" 
            alt="Padauk decoration" 
            className="w-12 h-12 object-contain"
          />
        </div> */}

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-6 h-6 sm:w-8 sm:h-8">
            <svg viewBox="0 0 32 32" fill="none" className="w-full h-full">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                <ellipse key={i} cx="16" cy="16" rx="3" ry="7" fill="#FFD700" opacity="0.85"
                  transform={`rotate(${angle} 16 16)`} />
              ))}
              <circle cx="16" cy="16" r="4" fill="#b8860b" />
            </svg>
          </div>
          <span className="font-black text-sm sm:text-lg shimmer-text">{t.thingyan} {t.luckyDraw}</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 flex-wrap justify-center">
          {/* Pool status */}
          <div className="panel-bg px-2 sm:px-4 py-1 sm:py-2 rounded-lg sm:rounded-xl flex items-center gap-1 sm:gap-2">
            <span className="text-muted-foreground text-[10px] sm:text-xs uppercase tracking-wider">{t.pool}</span>
            <span className="font-black text-yellow-400 text-sm sm:text-lg tabular-nums">
              {remaining.toLocaleString()}
            </span>
            <span className="text-muted-foreground text-[10px] sm:text-xs">/ {totalParticipants.toLocaleString()}</span>
          </div>

          {/* Drawn count */}
          <div className="panel-bg px-2 sm:px-4 py-1 sm:py-2 rounded-lg sm:rounded-xl flex items-center gap-1 sm:gap-2">
            <span className="text-muted-foreground text-[10px] sm:text-xs uppercase tracking-wider">{t.drawn}</span>
            <span className="font-black text-sky-400 text-sm sm:text-lg tabular-nums">{drawn.toLocaleString()}</span>
          </div>

          {/* History button - hidden when pool is empty */}
          {!isPoolEmpty && (
            <button
              onClick={() => setShowHistory(true)}
              className="panel-bg px-2 sm:px-4 py-1 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold text-yellow-400 hover:bg-yellow-400/10 transition-colors flex items-center gap-1 sm:gap-2"
            >
              <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="hidden sm:inline">{t.history}</span> ({history.length})
            </button>
          )}

          {/* Music toggle */}
          <button
            onClick={toggleMusic}
            className={`p-1.5 sm:p-2 rounded-lg transition-colors ${
              musicEnabled
                ? "text-yellow-400 bg-yellow-400/10"
                : "text-muted-foreground hover:text-yellow-400 hover:bg-yellow-400/10"
            }`}
            title={musicEnabled ? t.muteMusic : t.playMusic}
          >
            {musicEnabled ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15.536 8.464a5 5 0 010 7.072M12 6v12m0-12l-4 4H5v4h3l4 4V6z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
              </svg>
            )}
          </button>

          {/* Settings toggle */}
          <SettingsToggle />

          {/* Reset button */}
          <button
            onClick={() => setShowResetConfirm(true)}
            className="text-muted-foreground hover:text-red-400 transition-colors p-1.5 sm:p-2 rounded-lg hover:bg-red-400/10"
            title={t.resetSession}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>

        {/* Right decorative padauk */}
        {/* <div className="absolute right-0 top-1/2 transform -translate-y-1/2 pointer-events-none opacity-40 hidden lg:block">
          <img 
            src="/padauk-flower.jpg" 
            alt="Padauk decoration" 
            className="w-12 h-12 object-contain transform scale-x-[-1]"
          />
        </div> */}
      </header>

      {/* Pool progress bar */}
      <div className="h-1 bg-white/5 shrink-0">
        <div
          className="h-full bg-gradient-to-r from-yellow-400 to-sky-400 transition-all duration-1000"
          style={{ width: `${remainingPct}%` }}
        />
      </div>

      {/* Main content */}
      <div
        className={`flex-1 flex flex-col items-center px-3 sm:px-6 py-4 overflow-auto ${
          isMultiDrawActive ? "justify-start" : "justify-center"
        }`}
      >

        {/* Draw Form — shown when idle */}
        {phase === "idle" && (
          <div className="w-full max-w-2xl space-y-4 sm:space-y-6 animate-bounce-in">
            <div className="text-center">
              <h2 
                className="font-black text-foreground tracking-wide"
                style={{ fontSize: language === "my" ? "clamp(1.5rem, 4vw, 2.5rem)" : "clamp(1.75rem, 5vw, 3rem)" }}
              >
                {isPoolEmpty ? t.sessionComplete : t.readyToDraw}
              </h2>
              <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                {isPoolEmpty
                  ? t.allNumbersDrawn
                  : t.numbersAvailable(remaining)}
              </p>
            </div>

            {!isPoolEmpty ? (
              <div className="panel-bg rounded-xl sm:rounded-2xl p-4 sm:p-8 space-y-4 sm:space-y-6">
                <div>
                  <label className="block text-[10px] sm:text-xs font-semibold text-yellow-400 mb-1.5 sm:mb-2 uppercase tracking-wider">
                    {t.prizeTitle}
                  </label>
                  <input
                    type="text"
                    value={prizeTitle}
                    onChange={(e) => { setPrizeTitle(e.target.value); setError(""); }}
                    placeholder={t.prizePlaceholder}
                    className="w-full px-3 sm:px-5 py-3 sm:py-4 rounded-lg sm:rounded-xl bg-white/5 border border-yellow-400/20 text-foreground
                               placeholder-muted-foreground text-lg sm:text-2xl font-bold text-center
                               focus:outline-none focus:border-yellow-400/50 focus:ring-2 focus:ring-yellow-400/20
                               transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] sm:text-xs font-semibold text-sky-400 mb-1.5 sm:mb-2 uppercase tracking-wider">
                    {t.quantityToDraw}
                  </label>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <button
                      onClick={() => setQuantity((q) => String(Math.max(1, parseInt(q) - 1)))}
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-white/5 border border-sky-400/20 text-sky-400 font-black text-lg sm:text-xl
                                 hover:bg-sky-400/10 transition-colors flex items-center justify-center"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={remaining}
                      value={quantity}
                      onChange={(e) => {
                        const val = e.target.value;
                        // Only allow positive integers
                        if (val === "") {
                          setQuantity("");
                        } else {
                          const num = parseInt(val, 10);
                          if (!isNaN(num) && num >= 1 && num <= remaining) {
                            setQuantity(String(num));
                            setError("");
                          } else if (num > remaining) {
                            setQuantity(String(remaining));
                            setError("");
                          } else if (num < 1) {
                            setQuantity("1");
                            setError("");
                          }
                        }
                      }}
                      className="flex-1 px-3 sm:px-5 py-2 sm:py-3 rounded-lg sm:rounded-xl bg-white/5 border border-sky-400/20 text-foreground
                                 text-2xl sm:text-3xl font-black text-center
                                 focus:outline-none focus:border-sky-400/50 focus:ring-2 focus:ring-sky-400/20
                                 transition-all duration-200"
                    />
                    <button
                      onClick={() => setQuantity((q) => String(Math.min(remaining, parseInt(q) + 1)))}
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-white/5 border border-sky-400/20 text-sky-400 font-black text-lg sm:text-xl
                                 hover:bg-sky-400/10 transition-colors flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="text-red-400 text-xs sm:text-sm text-center font-semibold">{error}</p>
                )}

                <button
                  onClick={handleDraw}
                  className="w-full py-4 sm:py-5 rounded-lg sm:rounded-xl font-black text-lg sm:text-2xl text-black tracking-widest uppercase
                             hover:scale-[1.02] active:scale-95 transition-all duration-200 animate-glow-pulse"
                  style={{ background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)" }}
                >
                  {t.drawNow}
                </button>
              </div>
            ) : (
              /* Pool is empty - Show "Show Results" button */
              <div className="panel-bg rounded-xl sm:rounded-2xl p-6 sm:p-10 text-center space-y-4 sm:space-y-6">
                <p className="text-4xl sm:text-5xl lg:text-6xl">🎊</p>
                <p 
                  className="font-bold text-yellow-400"
                  style={{ fontSize: language === "my" ? "clamp(1rem, 2.5vw, 1.5rem)" : "clamp(1.25rem, 3vw, 1.75rem)" }}
                >
                  {t.allDrawn}
                </p>
                <p className="text-muted-foreground text-sm sm:text-base">{t.congratulations}</p>
                
                <button
                  onClick={() => setShowFinalResults(true)}
                  className="w-full py-4 sm:py-5 rounded-lg sm:rounded-xl font-black text-lg sm:text-2xl text-black tracking-widest uppercase
                             hover:scale-[1.02] active:scale-95 transition-all duration-200 animate-glow-pulse"
                  style={{ background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)" }}
                >
                  {t.showResults}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Shuffling phase */}
        {phase === "shuffling" && (
          <div className="w-full max-w-6xl mx-auto flex flex-col items-center animate-bounce-in">
            <div className="text-center space-y-2 sm:space-y-4 shrink-0">
              <p className="text-sky-400 text-xs sm:text-sm font-semibold uppercase tracking-widest mb-1 sm:mb-2">{t.drawingFor}</p>
              <h2
                className="font-black text-yellow-400 leading-tight text-balance"
                style={{ fontSize: language === "my" ? "clamp(1.5rem, 4vw, 2.5rem)" : "clamp(2rem, 5vw, 3rem)" }}
              >
                {prizeTitle}
              </h2>
            </div>

            <p className="text-muted-foreground animate-pulse font-semibold text-sm sm:text-lg tracking-widest shrink-0">
              {t.selectingWinners}
            </p>

            {drawMode === "single" ? (
              // Single Draw: Show only ONE large centered card
              <div className="flex justify-center mt-4">
                <div className="animate-number-shuffle">
                  <NumberCard 
                    number={shuffleDisplay.length > 0 ? shuffleDisplay[0] : Math.floor(Math.random() * 999) + 1} 
                    state="shuffling" 
                    size="large" 
                  />
                </div>
              </div>
            ) : (
              // Multiple Draws: Show cards matching the quantity with responsive grid
              <div className="w-full overflow-y-auto mt-4 px-2">
                <div 
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 justify-items-center"
                  
                >
                  {visibleCards.map((n, i) => (
                    <div
                      key={i}
                      className="w-full max-w-[110px] sm:max-w-[130px] animate-number-shuffle"
                    >
                      <NumberCard number={n} state="shuffling" size="large" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Drum roll visual */}
            <div className="flex justify-center gap-1">
              {Array.from({ length: 7 }).map((_, i) => (
                <div
                  key={i}
                  className="w-1.5 sm:w-2 rounded-full bg-yellow-400"
                  style={{
                    height: `${20 + Math.sin(Date.now() / 100 + i) * 12}px`,
                    animation: `number-shuffle ${0.1 + i * 0.02}s ease-in-out infinite alternate`,
                    animationDelay: `${i * 0.05}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Revealing / Done phase */}
        {(phase === "revealing" || phase === "done") && (
          <div className="w-full max-w-6xl mx-auto space-y-4 sm:space-y-6 px-2 sm:px-4">
            <div className="text-center">
              <p className="text-sky-400 text-xs sm:text-sm font-semibold uppercase tracking-widest mb-1 sm:mb-2">{t.winnersFor}</p>
              <h2
                className="font-black text-yellow-400 leading-tight text-center break-words"
                style={{ fontSize: language === "my" ? "clamp(1.5rem, 4vw, 2.5rem)" : "clamp(2rem, 5vw, 3rem)" }}
              >
                {prizeTitle}
              </h2>
            </div>
            <div className="w-full ">
              <div 
               className={
                drawMode === "single"
                  ? "flex justify-center items-center w-full" 
                  : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-y-3 gap-x-2 justify-items-center"
              }
               style={{
                  maxWidth: parseInt(quantity) <= 4 ? '100%' : parseInt(quantity) <= 9 ? '90%' : '100%',
                }}
              >
                {drawMode === "single" ? (
                  // Single Draw: Show only current card
                  currentCards.length > 0 && (
                    <div className="w-full max-w-[130px]">
                      <div key={currentSingleDrawIndex}>
                        {currentCards[currentSingleDrawIndex]?.revealed ? (
                          <div className="animate-winner-pop">
                            <NumberCard 
                              number={currentCards[currentSingleDrawIndex].number} 
                              state="revealed" 
                              size="large"
                              sequenceIndex={0}
                              isSequential={false}
                            />
                          </div>
                        ) : (
                          <NumberCard 
                            number={0} 
                            state="hidden" 
                            size="large"
                            sequenceIndex={0}
                            isSequential={false}
                          />
                        )}
                      </div>
                      {/* Spinning animation when Next is clicked */}
                      {isSingleDrawAnimating && (
                        <div className="flex justify-center mt-6 sm:mt-8">
                          <div className="flex gap-1">
                            {[0, 1, 2].map((i) => (
                              <div
                                key={i}
                                className="w-1 sm:w-1.5 bg-yellow-400 rounded-full"
                                style={{
                                  height: "32px",
                                  animation: `spin-bars 1.2s ease-in-out infinite`,
                                  animationDelay: `${i * 0.15}s`,
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                ) : (
                  // Multiple Draws: One-by-one sequential reveal with individual spinning
                  currentCards.map((card) => {
                    const cardState = card.state || "hidden";
                    const shuffleNum = cardShuffleStates[card.index]?.[0] || 0;
                    
                    return (
                      <div
                        id={`draw-card-${card.index}`}
                        key={card.index}
                        className="w-full max-w-[110px] sm:max-w-[130px]"
                      >
                        {cardState === "revealed" ? (
                          // Revealed: Show the actual winning number
                          <div className="animate-winner-pop">
                            <NumberCard 
                              number={card.number} 
                              state="revealed" 
                              size="large"
                              sequenceIndex={card.index}
                              isSequential={true}
                            />
                          </div>
                        ) : cardState === "shuffling" ? (
                          // Spinning: Show random numbers spinning
                          <div className="animate-number-shuffle">
                            <NumberCard 
                              number={shuffleNum || Math.floor(Math.random() * totalParticipants) + 1} 
                              state="shuffling" 
                              size="large"
                              sequenceIndex={card.index}
                              isSequential={true}
                            />
                          </div>
                        ) : (
                          // Pending: Show static question mark
                          <NumberCard 
                            number={0} 
                            state="hidden" 
                            size="large"
                            sequenceIndex={card.index}
                            isSequential={true}
                          />
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
            {/* Remaining count for single draw mode */}
            {drawMode === "single" && allDrawnNumbers.length > 0 && (
              <div className="text-center mt-4 sm:mt-6 text-sm text-sky-400 font-semibold">
                {allDrawnNumbers.length - (currentPage * pageSize + currentSingleDrawIndex + 1)} remaining
              </div>
            )}

            {phase === "done" && (
              <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 mt-4 sm:mt-6 px-4">
                {/* Single Draw Mode: Show "Next" button for step-by-step reveal */}
                {drawMode === "single" ? (
                  <>
                    {(() => {
                      // Check if there are more winners to reveal
                      const allRevealed = singleDrawCurrentIndex === currentCards.length - 1;
                      const currentPageNum = currentPage;
                      const totalPagesCount = Math.ceil(allDrawnNumbers.length / pageSize);
                      const isOnLastPage = currentPageNum === totalPagesCount - 1;
                      const hasMoreToShow = !allRevealed || !isOnLastPage;

                      if (hasMoreToShow) {
                        // Still have winners to show - show Next button
                        return (
                          <>
                            <button
                              onClick={handleSingleDrawNext}
                              className="px-6 sm:px-10 py-3 sm:py-4 rounded-lg sm:rounded-xl font-black text-base sm:text-lg text-black tracking-wider uppercase
                                         hover:scale-[1.02] active:scale-95 transition-all duration-200"
                              style={{ background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)" }}
                            >
                              Next
                            </button>
                            <button
                              onClick={() => setShowHistory(true)}
                              className="px-6 sm:px-10 py-3 sm:py-4 rounded-lg sm:rounded-xl font-black text-base sm:text-lg text-sky-400 tracking-wider uppercase
                                         border border-sky-400/30 hover:bg-sky-400/10 transition-colors"
                            >
                              {t.viewHistory}
                            </button>
                          </>
                        );
                      } else {
                        // All winners have been revealed and batch is auto-finalized - show Draw Next Prize button
                        return (
                          <>
                            <button
                              onClick={handleNewDraw}
                              className="px-6 sm:px-10 py-3 sm:py-4 rounded-lg sm:rounded-xl font-black text-base sm:text-lg text-black tracking-wider uppercase
                                         hover:scale-[1.02] active:scale-95 transition-all duration-200"
                              style={{ background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)" }}
                            >
                              Draw Next Prize
                            </button>
                            <button
                              onClick={() => setShowHistory(true)}
                              className="px-6 sm:px-10 py-3 sm:py-4 rounded-lg sm:rounded-xl font-black text-base sm:text-lg text-sky-400 tracking-wider uppercase
                                         border border-sky-400/30 hover:bg-sky-400/10 transition-colors"
                            >
                              {t.viewHistory}
                            </button>
                          </>
                        );
                      }
                    })()}
                  </>
                ) : (
                  <>
                    {/* Multiple Draws: all winners revealed at once — show final action buttons */}
                    {remaining > 0 && (
                      <button
                        onClick={handleNewDraw}
                        className="px-6 sm:px-10 py-3 sm:py-4 rounded-lg sm:rounded-xl font-black text-base sm:text-lg text-black tracking-wider uppercase
                                   hover:scale-[1.02] active:scale-95 transition-all duration-200"
                        style={{ background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)" }}
                      >
                        {t.nextDraw}
                      </button>
                    )}

                    {remaining > 0 ? (
                      <button
                        onClick={() => setShowHistory(true)}
                        className="px-6 sm:px-10 py-3 sm:py-4 rounded-lg sm:rounded-xl font-black text-base sm:text-lg text-sky-400 tracking-wider uppercase
                                   border border-sky-400/30 hover:bg-sky-400/10 transition-colors"
                      >
                        {t.viewHistory}
                      </button>
                    ) : (
                      <button
                        onClick={() => setShowFinalResults(true)}
                        className="px-6 sm:px-10 py-3 sm:py-4 rounded-lg sm:rounded-xl font-black text-base sm:text-lg text-black tracking-wider uppercase
                                   hover:scale-[1.02] active:scale-95 transition-all duration-200"
                        style={{ background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)" }}
                      >
                        {t.showResults}
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* History Panel */}
      {showHistory && (
        <HistoryPanel
          history={history}
          totalParticipants={totalParticipants}
          onClose={() => setShowHistory(false)}
        />
      )}

      {/* Reset Confirm Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="panel-bg rounded-xl sm:rounded-2xl p-6 sm:p-8 max-w-sm w-full text-center space-y-4 sm:space-y-5">
            <div className="text-3xl sm:text-4xl">⚠️</div>
            <h3 className="font-black text-lg sm:text-xl text-foreground">{t.resetConfirm}</h3>
            <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
              {t.resetWarning}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-bold text-sm sm:text-base text-muted-foreground border border-border hover:bg-white/5 transition-colors"
              >
                {t.cancel}
              </button>
              <button
                onClick={() => { setShowResetConfirm(false); onReset(); }}
                className="flex-1 py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-bold text-sm sm:text-base text-white bg-red-500 hover:bg-red-600 transition-colors"
              >
                {t.reset}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Canvas-confetti style effect using CSS
function ConfettiEffect({ trigger }: { trigger: number }) {
  const [particles, setParticles] = useState<
    { id: number; x: number; color: string; size: number; delay: number }[]
  >([]);

  useEffect(() => {
    if (trigger === 0) return;
    const colors = ["#FFD700", "#38BDF8", "#4ADE80", "#FFA500", "#FF6B9D"];
    const newParticles = Array.from({ length: 40 }, (_, i) => ({
      id: Date.now() + i,
      x: 5 + Math.random() * 90,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 6 + Math.random() * 10,
      delay: Math.random() * 0.4,
    }));
    setParticles((prev) => [...prev, ...newParticles]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !newParticles.find((n) => n.id === p.id)));
    }, 4000);
  }, [trigger]);

  return (
    <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute animate-float-petal"
          style={{
            left: `${p.x}%`,
            top: "-20px",
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: Math.random() > 0.5 ? "50%" : "2px",
            animationDuration: `${1.5 + Math.random() * 2}s`,
            animationDelay: `${p.delay}s`,
            transform: `rotate(${Math.random() * 360}deg)`,
            opacity: 0.9,
          }}
        />
      ))}
    </div>
  );
}

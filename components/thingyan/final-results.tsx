"use client";

import type { DrawHistory } from "@/app/page";
import { useApp } from "@/contexts/app-context";
import SettingsToggle from "./settings-toggle";

interface FinalResultsProps {
  history: DrawHistory[];
  totalParticipants: number;
  onExit: () => void;
}

export default function FinalResults({ history, totalParticipants, onExit }: FinalResultsProps) {
  const { t, language } = useApp();

  const handleExportCSV = () => {
    if (history.length === 0) return;

    const header = ["Draw #", "Prize Title", "Numbers Drawn", "Count", "Date & Time"];
    const rows = history.map((entry, i) => [
      history.length - i,
      `"${entry.prizeTitle}"`,
      `"${entry.numbers.join(", ")}"`,
      entry.numbers.length,
      entry.drawnAt.toLocaleString(),
    ]);

    const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `thingyan-lucky-draw-${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const totalDrawn = history.reduce((sum, e) => sum + e.numbers.length, 0);

  return (
    <div className="thingyan-bg w-full h-full flex flex-col overflow-hidden">
      {/* Header */}
      <header className="flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 lg:px-8 py-3 sm:py-4 border-b border-yellow-400/10 shrink-0 gap-3 sm:gap-0">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 sm:w-8 sm:h-8">
            <svg viewBox="0 0 32 32" fill="none" className="w-full h-full">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                <ellipse key={i} cx="16" cy="16" rx="3" ry="7" fill="#FFD700" opacity="0.85"
                  transform={`rotate(${angle} 16 16)`} />
              ))}
              <circle cx="16" cy="16" r="4" fill="#b8860b" />
            </svg>
          </div>
          <span className="font-black text-base sm:text-lg shimmer-text">{t.finalResults}</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 flex-wrap justify-center">
          {/* Stats */}
          <div className="panel-bg px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl flex items-center gap-2">
            <span className="text-muted-foreground text-[10px] sm:text-xs uppercase tracking-wider">{t.totalParticipants}</span>
            <span className="font-black text-yellow-400 text-sm sm:text-lg tabular-nums">
              {totalParticipants.toLocaleString()}
            </span>
          </div>

          <div className="panel-bg px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl flex items-center gap-2">
            <span className="text-muted-foreground text-[10px] sm:text-xs uppercase tracking-wider">{t.drawn}</span>
            <span className="font-black text-sky-400 text-sm sm:text-lg tabular-nums">{totalDrawn.toLocaleString()}</span>
          </div>

          <SettingsToggle />
        </div>
      </header>

      {/* Congratulations banner */}
      <div className="flex-1 overflow-y-auto">
        <div className="bg-gradient-to-r from-yellow-400/10 via-yellow-400/20 to-yellow-400/10 py-2 sm:py-2 text-center border-b border-yellow-400/10">
          <p className="text-3xl sm:text-4xl lg:text-5xl mb-2">🎊</p>
          <h1 
            className="font-black text-yellow-400 mb-1"
            style={{ fontSize: language === "my" ? "clamp(1.2rem, 3vw, 2rem)" : "clamp(1.5rem, 4vw, 2.5rem)" }}
          >
            {t.sessionComplete}
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base">{t.congratulations}</p>
        </div>

        {/* Results list */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="max-w-4xl mx-auto space-y-4">
            {history.map((entry, i) => (
              <div 
                key={entry.id} 
                className="panel-bg rounded-xl sm:rounded-2xl p-4 sm:p-6 hover:border-yellow-400/30 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 sm:mb-4 gap-2">
                  <div>
                    <span className="text-xs text-muted-foreground font-mono">
                      #{history.length - i}
                    </span>
                    <h3 
                      className="font-black text-yellow-400 leading-tight"
                      style={{ fontSize: language === "my" ? "clamp(1rem, 2.5vw, 1.5rem)" : "clamp(1.25rem, 3vw, 2rem)" }}
                    >
                      {entry.prizeTitle}
                    </h3>
                  </div>
                  <div className="text-xs sm:text-sm text-muted-foreground">
                    {entry.drawnAt.toLocaleTimeString()} &bull; {t.winners(entry.numbers.length)}
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {entry.numbers.map((n) => (
                    <span
                      key={n}
                      className="px-2.5 sm:px-4 py-1 sm:py-2 rounded-lg text-sm sm:text-lg lg:text-xl font-black tabular-nums text-black"
                      style={{ background: "linear-gradient(135deg, #FFD700, #FFA500)" }}
                    >
                      {String(n).padStart(3, "0")}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer actions */}
      <div className="border-t border-yellow-400/10 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 shrink-0">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row gap-3 sm:gap-4">
          <button
            onClick={handleExportCSV}
            className="flex-1 py-3 sm:py-4 rounded-xl font-black text-base sm:text-lg text-black tracking-wider uppercase
                       transition-all duration-200 hover:scale-[1.02] active:scale-95"
            style={{ background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)" }}
          >
            {t.exportCSV}
          </button>
          <button
            onClick={onExit}
            className="flex-1 py-3 sm:py-4 rounded-xl font-black text-base sm:text-lg text-red-400 tracking-wider uppercase
                       border border-red-400/30 hover:bg-red-400/10 transition-colors"
          >
            {t.exitSession}
          </button>
        </div>
      </div>
    </div>
  );
}

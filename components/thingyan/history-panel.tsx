"use client";

import type { DrawHistory } from "@/app/page";
import { useApp } from "@/contexts/app-context";

interface HistoryPanelProps {
  history: DrawHistory[];
  totalParticipants: number;
  onClose: () => void;
}

export default function HistoryPanel({ history, totalParticipants, onClose }: HistoryPanelProps) {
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-end"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Panel */}
      <div
        className="relative w-full sm:max-w-lg h-full flex flex-col overflow-hidden panel-bg"
        style={{
          borderLeft: "1px solid rgba(255,215,0,0.15)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-yellow-400/10">
          <div>
            <h2 
              className="font-black text-yellow-400"
              style={{ fontSize: language === "my" ? "clamp(1rem, 2.5vw, 1.25rem)" : "clamp(1.125rem, 3vw, 1.5rem)" }}
            >
              {t.drawHistory}
            </h2>
            <p className="text-muted-foreground text-[10px] sm:text-xs mt-1">
              {t.drawsCount(history.length)} &bull; {t.numbersDrawnCount(totalDrawn)}
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={handleExportCSV}
              disabled={history.length === 0}
              className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold text-black tracking-wide uppercase
                         transition-all duration-200 hover:scale-105 active:scale-95
                         disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)" }}
            >
              {t.exportCSV}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
              aria-label="Close history"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Stats bar */}
        <div className="px-4 sm:px-6 py-2 sm:py-3 border-b border-yellow-400/10 flex gap-4 sm:gap-6 flex-wrap">
          <div>
            <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wide">{t.totalParticipants}</p>
            <p className="font-black text-foreground text-sm sm:text-lg">{totalParticipants.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wide">{t.numbersDrawn}</p>
            <p className="font-black text-sky-400 text-sm sm:text-lg">{totalDrawn.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wide">{t.remaining}</p>
            <p className="font-black text-green-400 text-sm sm:text-lg">
              {(totalParticipants - totalDrawn).toLocaleString()}
            </p>
          </div>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center px-4 sm:px-6">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-white/5 flex items-center justify-center mb-3 sm:mb-4">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-muted-foreground text-sm">{t.noDrawsYet}</p>
            </div>
          ) : (
            <ul className="divide-y divide-yellow-400/5">
              {history.map((entry, i) => (
                <li key={entry.id} className="px-4 sm:px-6 py-3 sm:py-4 hover:bg-white/3 transition-colors">
                  <div className="flex items-start justify-between mb-1.5 sm:mb-2">
                    <div>
                      <span className="text-[10px] sm:text-xs text-muted-foreground font-mono">
                        #{history.length - i}
                      </span>
                      <h3 
                        className="font-black text-yellow-400 leading-tight"
                        style={{ fontSize: language === "my" ? "clamp(0.875rem, 2vw, 1rem)" : "clamp(1rem, 2.5vw, 1.125rem)" }}
                      >
                        {entry.prizeTitle}
                      </h3>
                      <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1">
                        {entry.drawnAt.toLocaleTimeString()} &bull; {t.winners(entry.numbers.length)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 sm:gap-1.5 mt-1.5 sm:mt-2">
                    {entry.numbers.map((n) => (
                      <span
                        key={n}
                        className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg text-xs sm:text-sm font-black tabular-nums text-black"
                        style={{ background: "linear-gradient(135deg, #FFD700, #FFA500)" }}
                      >
                        {String(n).padStart(3, "0")}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { useState } from "react";
import { useApp } from "@/contexts/app-context";

interface DrawModeSelectorProps {
  onSelect: (mode: "single" | "multiple") => void;
  quantity: number;
  onClose?: () => void;
}

export default function DrawModeSelector({ onSelect, quantity, onClose }: DrawModeSelectorProps) {
  const { t } = useApp();
  const [selectedMode, setSelectedMode] = useState<"single" | "multiple" | null>(null);

  const handleSelect = (mode: "single" | "multiple") => {
    setSelectedMode(mode);
    onSelect(mode);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);
  
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only close if clicking directly on the backdrop, not the modal content
    if (e.target === e.currentTarget && onClose) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" 
      onClick={handleBackdropClick}
      >
      <div className="panel-bg rounded-xl sm:rounded-2xl p-6 sm:p-8 max-w-md w-full space-y-6 animate-bounce-in">
        <div className="text-center">
          <h3 className="font-black text-xl sm:text-2xl text-yellow-400 mb-2">
            Draw Mode Selection
          </h3>
          <p className="text-muted-foreground text-sm sm:text-base">
            Choose how to draw {quantity} winner{quantity !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="space-y-3">
          {/* Single Draw Option */}
          <button
            onClick={() => handleSelect("single")}
            className={`w-full p-4 sm:p-5 rounded-xl border-2 transition-all duration-200 group cursor-pointer ${
              selectedMode === "single"
                ? "border-yellow-400 bg-yellow-400/20 hover:bg-yellow-400/30"
                : "border-gray-400/30 bg-gray-400/5 hover:bg-yellow-400/10"
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-1 transition-colors ${
                  selectedMode === "single"
                    ? "border-yellow-400 bg-yellow-400"
                    : "border-gray-400/50 bg-transparent"
                }`}
              >
                {selectedMode === "single" && (
                  <div className="w-2 h-2 bg-black rounded-full" />
                )}
              </div>
              <div className="text-left">
                <p
                  className={`font-bold text-base transition-colors ${
                    selectedMode === "single" ? "text-yellow-400" : "text-gray-500"
                  }`}
                >
                  Single Draw
                </p>
                <p
                  className={`text-sm transition-colors ${
                    selectedMode === "single" ? "text-yellow-300/70" : "text-muted-foreground"
                  }`}
                >
                  Spin one winner at a time with individual animations
                </p>
              </div>
            </div>
          </button>

          {/* Multiple Draw Option */}
          <button
            onClick={() => handleSelect("multiple")}
            className={`w-full p-4 sm:p-5 rounded-xl border-2 transition-all duration-200 group cursor-pointer ${
              selectedMode === "multiple"
                ? "border-sky-400 bg-sky-400/20 hover:bg-sky-400/30"
                : "border-gray-400/30 bg-gray-400/5 hover:bg-sky-400/10"
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-1 transition-colors ${
                  selectedMode === "multiple"
                    ? "border-sky-400 bg-sky-400"
                    : "border-gray-400/50 bg-transparent"
                }`}
              >
                {selectedMode === "multiple" && (
                  <div className="w-2 h-2 bg-black rounded-full" />
                )}
              </div>
              <div className="text-left">
                <p
                  className={`font-bold text-base transition-colors ${
                    selectedMode === "multiple" ? "text-sky-400" : "text-gray-500"
                  }`}
                >
                  Multiple Draws
                </p>
                <p
                  className={`text-sm transition-colors ${
                    selectedMode === "multiple" ? "text-sky-300/70" : "text-muted-foreground"
                  }`}
                >
                  Spin all winners simultaneously with sequential reveals
                </p>
              </div>
            </div>
          </button>
        </div>

        <div className="bg-sky-400/10 border border-sky-400/20 rounded-lg p-3 text-center text-sm text-sky-400">
          {quantity > 14 ? (
            <p>📄 Your draw will be split across {Math.ceil(quantity / 14)} pages</p>
          ) : (
            <p>✓ All winners will fit on one page</p>
          )}
        </div>
      </div>
    </div>
  );
}

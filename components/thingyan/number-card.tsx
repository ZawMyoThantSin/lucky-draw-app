"use client";

interface NumberCardProps {
  number: number;
  state: "shuffling" | "hidden" | "revealed";
  size?: "normal" | "large";
  sequenceIndex?: number;
  isSequential?: boolean;
}

const sizeMap = {
  normal: {
    card: "w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24",
    text: "text-xl sm:text-2xl lg:text-3xl",
  },
  large: {
    card: "w-20 h-20 sm:w-28 sm:h-28 lg:w-36 lg:h-36 xl:w-40 xl:h-40",
    text: "text-2xl sm:text-4xl lg:text-5xl xl:text-6xl",
  },
};

export default function NumberCard({ 
  number, 
  state, 
  size = "normal",
  sequenceIndex = 0,
  isSequential = false,
}: NumberCardProps) {
  const sz = sizeMap[size];
  const animationDelay = isSequential ? `${sequenceIndex * 0.1}s` : "0s";

  if (state === "hidden") {
    return (
      <div
        className={`${sz.card} rounded-2xl flex items-center justify-center 
          bg-white/5 border border-yellow-400/20 relative overflow-hidden`}
      >
        {/* Pulsing question mark */}
        <span className="text-4xl font-black text-yellow-400/40 animate-pulse select-none">?</span>
        {/* Shimmer overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_1.5s_ease-in-out_infinite]" />
      </div>
    );
  }

  if (state === "shuffling") {
    return (
      <div
        className={`${sz.card} rounded-2xl flex items-center justify-center
          bg-yellow-400/10 border border-yellow-400/40 relative overflow-hidden`}
        style={{
          animation: isSequential ? `pulse-in 0.6s ease-out forwards` : 'none',
          animationDelay: animationDelay,
        }}
      >
        <span
          className={`${sz.text} font-black tabular-nums text-yellow-300 select-none animate-number-shuffle`}
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {String(number).padStart(3, "0")}
        </span>
      </div>
    );
  }

  // Revealed
  return (
    <div
      className={`${sz.card} flex flex-col items-center justify-center
        relative overflow-hidden animate-glow-pulse`}
      style={{
        background: "linear-gradient(135deg, rgba(255,215,0,0.2) 0%, rgba(255,165,0,0.1) 100%)",
        border: "2px solid rgba(255,215,0,0.6)",
        boxShadow: "0 0 30px rgba(255,215,0,0.3), inset 0 0 20px rgba(255,215,0,0.05)",
      }}
    >
      {/* Top ribbon */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-yellow-400 to-transparent" />

      {/* Star sparkles */}
      <div className="absolute top-2 right-2 w-3 h-3 text-yellow-400 opacity-70">
        <svg viewBox="0 0 12 12" fill="currentColor">
          <polygon points="6,1 7.5,4.5 11,4.5 8.5,7 9.5,10.5 6,8.5 2.5,10.5 3.5,7 1,4.5 4.5,4.5" />
        </svg>
      </div>
      <div className="absolute bottom-2 left-2 w-2 h-2 text-sky-400 opacity-60">
        <svg viewBox="0 0 12 12" fill="currentColor">
          <polygon points="6,1 7.5,4.5 11,4.5 8.5,7 9.5,10.5 6,8.5 2.5,10.5 3.5,7 1,4.5 4.5,4.5" />
        </svg>
      </div>

      <span
        className={`${sz.text} font-black tabular-nums shimmer-text select-none`}
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {String(number).padStart(
          String(number).length <= 3 ? 3 : String(number).length,
          "0"
        )}
      </span>

      {/* Bottom ribbon */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-yellow-400 to-transparent" />
    </div>
  );
}

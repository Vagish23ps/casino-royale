"use client";

import React, { useEffect, useState, useRef } from "react";
import { cn } from "cn";
import { casinoSound } from "./casino-sound";

export interface SlotScoreReelProps {
  value: number;
  delta?: number | null;
  isSpinning?: boolean;
  staggerDelay?: number;
  variant?: "champion" | "silver" | "bronze" | "standard";
  className?: string;
  showDelta?: boolean;
  onSettled?: () => void;
}

interface SingleFlipDigitProps {
  targetDigit: number;
  isSpinning: boolean;
  settleDelayMs: number;
  variant: "champion" | "silver" | "bronze" | "standard";
  isLastDigit: boolean;
  onSettled?: () => void;
}

const SingleFlipDigit = React.memo(function SingleFlipDigit({
  targetDigit,
  isSpinning,
  settleDelayMs,
  variant,
  isLastDigit,
  onSettled,
}: SingleFlipDigitProps) {
  const [displayDigit, setDisplayDigit] = useState<number>(targetDigit);
  const [isFlipping, setIsFlipping] = useState<boolean>(false);
  const [flipKey, setFlipKey] = useState<number>(0);

  const settleDurationMs = 420;

  const onSettledRef = useRef(onSettled);
  useEffect(() => {
    onSettledRef.current = onSettled;
  }, [onSettled]);

  const settledFiredRef = useRef(false);

  // Sync displayDigit when idle
  useEffect(() => {
    if (!isSpinning) {
      setDisplayDigit(targetDigit);
      setIsFlipping(false);
    }
  }, [isSpinning, targetDigit]);

  useEffect(() => {
    if (!isSpinning) {
      return;
    }

    settledFiredRef.current = false;
    setIsFlipping(false);

    // Subtle pre-settle digit cycling during the stagger window
    let cycleTick = 0;
    const cycleInterval = setInterval(() => {
      cycleTick++;
      setDisplayDigit((targetDigit + cycleTick) % 10);
    }, 95);

    let lockTimer: ReturnType<typeof setTimeout> | null = null;

    const settleTimer = setTimeout(() => {
      clearInterval(cycleInterval);
      setDisplayDigit(targetDigit);
      setIsFlipping(true);
      setFlipKey((k) => k + 1);

      lockTimer = setTimeout(() => {
        setIsFlipping(false);
        casinoSound.playSlotReelLock();
        if (isLastDigit && !settledFiredRef.current) {
          settledFiredRef.current = true;
          onSettledRef.current?.();
        }
      }, settleDurationMs);
    }, settleDelayMs);

    return () => {
      clearInterval(cycleInterval);
      clearTimeout(settleTimer);
      if (lockTimer) clearTimeout(lockTimer);
    };
  }, [isSpinning, settleDelayMs, targetDigit, isLastDigit]);

  // Responsive viewport dimensions by variant
  const cellWidth = {
    champion: "w-10 sm:w-13 lg:w-16",
    silver: "w-8.5 sm:w-11 lg:w-13",
    bronze: "w-8.5 sm:w-11 lg:w-13",
    standard: "w-6.5 sm:w-7.5 lg:w-8.5",
  }[variant];

  const cellHeight = {
    champion: "h-14 sm:h-18 lg:h-22",
    silver: "h-12 sm:h-15 lg:h-17",
    bronze: "h-12 sm:h-15 lg:h-17",
    standard: "h-9 sm:h-10 lg:h-11",
  }[variant];

  const fontSizes = {
    champion: "text-3xl sm:text-5xl lg:text-6xl",
    silver: "text-2xl sm:text-4xl lg:text-5xl",
    bronze: "text-2xl sm:text-4xl lg:text-5xl",
    standard: "text-lg sm:text-xl lg:text-2xl",
  }[variant];

  const digitDivider = {
    champion: "border-white/10",
    silver: "border-white/10",
    bronze: "border-white/10",
    standard: "border-[#E06B80]/45",
  }[variant];

  const isUpdating = isSpinning;

  return (
    <div
      className={cn(
        "relative overflow-hidden flex items-center justify-center border-r last:border-r-0 select-none shrink-0 bg-[#09090d]",
        digitDivider,
        cellWidth,
        cellHeight
      )}
    >
      {/* Split-flap center hinge hairline & subtle inner depth */}
      <div className="absolute inset-x-0 top-1/2 h-px bg-black/75 z-10 pointer-events-none" />
      <div className="absolute inset-x-0 top-[calc(50%+1px)] h-px bg-white/[0.05] z-10 pointer-events-none" />
      <div className="absolute inset-0 pointer-events-none z-10 shadow-[inset_0_4px_8px_rgba(0,0,0,0.75),inset_0_-4px_8px_rgba(0,0,0,0.75)]" />

      {/* 3D Digital Flip Digit */}
      <span
        key={flipKey}
        className={cn(
          "relative z-0 flex items-center justify-center leading-none select-none font-black font-mono tabular-nums transition-colors duration-200",
          fontSizes,
          isUpdating
            ? "text-[#ffd4dc] drop-shadow-[0_0_12px_rgba(213,30,56,0.75)]"
            : "text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]",
          isFlipping && "obsidian-score-flip"
        )}
      >
        {displayDigit}
      </span>
    </div>
  );
});

export const SlotScoreReel = React.memo(function SlotScoreReel({
  value,
  delta = null,
  isSpinning = false,
  staggerDelay = 1800,
  variant = "standard",
  className,
  showDelta = true,
  onSettled,
}: SlotScoreReelProps) {
  const [settleHighlight, setSettleHighlight] = useState(false);

  // Parse value into character array (handles integers, decimals, and negative scores)
  const isNegative = value < 0;
  const absValue = Math.abs(value);
  const formattedStr = Number.isInteger(absValue)
    ? String(absValue)
    : absValue.toFixed(1);
  const characters = (isNegative ? `-${formattedStr}` : formattedStr).split("");

  // Count only digit characters for stagger calculations
  const digitIndices: number[] = [];
  characters.forEach((char, idx) => {
    if (char >= "0" && char <= "9") {
      digitIndices.push(idx);
    }
  });

  useEffect(() => {
    if (!isSpinning) {
      return;
    }

    // Subtle crimson confirmation glow right after the last digit settles
    const lastDigitDelay = staggerDelay + Math.max(0, digitIndices.length - 1) * 160 + 420;
    let clearTimer: ReturnType<typeof setTimeout> | null = null;
    const flashTimer = setTimeout(() => {
      setSettleHighlight(true);
      clearTimer = setTimeout(() => setSettleHighlight(false), 900);
    }, lastDigitDelay + 40);

    return () => {
      clearTimeout(flashTimer);
      if (clearTimer) clearTimeout(clearTimer);
    };
  }, [isSpinning, staggerDelay, digitIndices.length]);

  const frameBezel = {
    champion:
      "border-2 border-[#C6A15B] bg-[#09080B]/92 shadow-[0_0_22px_rgba(198,161,91,0.32),0_0_16px_rgba(181,30,57,0.3),inset_0_1px_6px_rgba(240,209,138,0.16)]",
    silver:
      "border-[1.5px] border-[#C8CDD5]/85 bg-[#09080B]/92 shadow-[0_0_16px_rgba(200,205,213,0.22),inset_0_1px_6px_rgba(247,245,242,0.1)]",
    bronze:
      "border-[1.5px] border-[#CD7F32]/85 bg-[#09080B]/92 shadow-[0_0_16px_rgba(205,127,50,0.24),inset_0_1px_6px_rgba(226,167,111,0.1)]",
    standard: "obsidian-score-frame-standard bg-[#09080B]/94",
  }[variant];

  const nonDigitDivider = {
    champion: "border-white/10",
    silver: "border-white/10",
    bronze: "border-white/10",
    standard: "border-[#E06B80]/45",
  }[variant];

  const nonDigitCellHeight = {
    champion: "h-14 sm:h-18 lg:h-22",
    silver: "h-12 sm:h-15 lg:h-17",
    bronze: "h-12 sm:h-15 lg:h-17",
    standard: "h-9 sm:h-10 lg:h-11",
  }[variant];

  let currentDigitCount = 0;
  const isRowVariant = variant === "standard";

  return (
    <div
      className={cn(
        "inline-flex items-center",
        isRowVariant ? "flex-row gap-2 justify-end" : "flex-col gap-1.5 items-center",
        className
      )}
    >
      {/* Positive / Negative Delta Badge (Row Variant) */}
      {showDelta && delta !== null && delta !== 0 && isRowVariant && (
        <div
          className={cn(
            "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase border shadow-sm animate-obsidian-delta shrink-0",
            delta > 0
              ? "bg-emerald-950/90 text-emerald-300 border-emerald-500/60"
              : "bg-red-950/90 text-red-300 border-[#D51E3A]/75"
          )}
        >
          <span>{delta > 0 ? "▲" : "▼"}</span>
          <span>{delta > 0 ? `+${delta}` : `${delta}`}</span>
        </div>
      )}

      {/* Digital Flip-Counter Window */}
      <div
        className={cn(
          "relative flex items-center rounded-xl sm:rounded-2xl overflow-hidden p-0.5 sm:p-1 transition-all duration-300 shrink-0",
          frameBezel,
          isSpinning && "border-[#D51E38] shadow-[0_0_26px_rgba(213,30,56,0.55)]",
          settleHighlight && "ring-2 ring-[#F0D18A]/75 shadow-[0_0_32px_rgba(213,30,56,0.65)]"
        )}
      >
        {/* Subtle top specular glass edge */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.06] via-transparent to-black/35 pointer-events-none z-20" />

        {characters.map((char, idx) => {
          if (char === "-") {
            return (
              <div
                key={idx}
                className={cn(
                  "flex items-center justify-center font-mono font-black text-red-400 px-1 shrink-0 border-r select-none bg-[#09090d]",
                  nonDigitDivider,
                  nonDigitCellHeight,
                  variant === "champion"
                    ? "text-2xl sm:text-4xl lg:text-5xl w-6 sm:w-8 lg:w-10"
                    : "text-xl sm:text-3xl w-5 sm:w-6 lg:w-8"
                )}
              >
                -
              </div>
            );
          }

          if (char === ".") {
            return (
              <div
                key={idx}
                className={cn(
                  "flex items-end justify-center font-mono font-black text-white/85 pb-1.5 sm:pb-2.5 px-0.5 shrink-0 border-r select-none bg-[#09090d]",
                  nonDigitDivider,
                  nonDigitCellHeight,
                  variant === "champion"
                    ? "text-2xl sm:text-4xl lg:text-5xl w-4 sm:w-6"
                    : "text-xl sm:text-3xl w-3 sm:w-4"
                )}
              >
                .
              </div>
            );
          }

          const digitVal = Number(char);
          const thisDigitOrder = currentDigitCount;
          currentDigitCount++;
          const isLastDigit = thisDigitOrder === digitIndices.length - 1;

          return (
            <SingleFlipDigit
              key={idx}
              targetDigit={digitVal}
              isSpinning={isSpinning}
              settleDelayMs={staggerDelay + thisDigitOrder * 160}
              variant={variant}
              isLastDigit={isLastDigit}
              onSettled={isLastDigit ? onSettled : undefined}
            />
          );
        })}
      </div>

      {/* Positive / Negative Delta Badge (Podium Variants) */}
      {showDelta && delta !== null && delta !== 0 && !isRowVariant && (
        <div
          className={cn(
            "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase border shadow-md animate-obsidian-delta shrink-0 mt-1",
            delta > 0
              ? "bg-emerald-950/90 text-emerald-300 border-emerald-500/60"
              : "bg-red-950/90 text-red-300 border-[#D51E3A]/75"
          )}
        >
          <span>{delta > 0 ? "▲" : "▼"}</span>
          <span>{delta > 0 ? `+${delta} PTS` : `${delta} PTS`}</span>
        </div>
      )}
    </div>
  );
});

"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { FastForward } from "lucide-react";
import { cn } from "cn";
import { casinoSound } from "./casino-sound";

interface BrandRevealProps {
  onComplete: () => void;
  headingFontClassName?: string;
}

type BrandPhase = "phase-1" | "phase-2" | "phase-3" | "phase-4";

export function BrandReveal({
  onComplete,
  headingFontClassName,
}: BrandRevealProps) {
  // Phase 1: PowerHouse logo appears on the left
  // Phase 2: OBSIDIAN appears on the right in bold chunky display typography
  // Phase 3: Dissolve both brand elements in red-and-black
  // Phase 4: Scoreboard reveal (onComplete called)
  const [phase, setPhase] = useState<BrandPhase>("phase-1");
  const timersRef = useRef<NodeJS.Timeout[]>([]);
  const hasCompletedRef = useRef(false);

  const completeSequence = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setPhase("phase-4");
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    hasCompletedRef.current = false;
    const addTimer = (fn: () => void, delayMs: number) => {
      const id = setTimeout(fn, delayMs);
      timersRef.current.push(id);
      return id;
    };

    // Phase 1 is active on mount (0ms)

    // Phase 2: OBSIDIAN title appears horizontally beside PowerHouse logo (at 750ms)
    addTimer(() => {
      setPhase("phase-2");
      casinoSound.playScoreReveal(true);
    }, 750);

    // Phase 3: Dissolve of brand elements into subtle red-and-black (at 1900ms)
    addTimer(() => {
      setPhase("phase-3");
    }, 1900);

    // Phase 4: Smoothly complete brand reveal and transition to scoreboard (at 2700ms)
    addTimer(() => {
      completeSequence();
    }, 2700);

    // Safety fallback
    const safetyId = setTimeout(completeSequence, 3500);
    timersRef.current.push(safetyId);

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [completeSequence]);

  if (phase === "phase-4") {
    return null;
  }

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center select-none overflow-hidden transition-opacity duration-800 ease-in-out obsidian-brand-reveal",
        phase === "phase-3" ? "opacity-0 pointer-events-none" : "opacity-100",
        "bg-[#050508]"
      )}
      style={{
        backgroundImage:
          "radial-gradient(ellipse at center, rgba(159, 16, 40, 0.34) 0%, rgba(33, 7, 13, 0.88) 55%, #080709 100%)",
      }}
    >
      {/* Subtle red-and-black ambient lighting */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] rounded-full bg-gradient-to-b from-[#9F1028]/25 via-[#21070D]/15 to-transparent blur-3xl" />
      </div>

      {/* Discrete Skip Button */}
      <button
        onClick={completeSequence}
        title="Skip to scoreboard"
        className="absolute top-5 right-6 z-50 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/35 hover:bg-black/60 text-neutral-500 hover:text-neutral-300 border border-white/5 hover:border-white/15 text-xs font-mono uppercase tracking-wider backdrop-blur-sm transition-colors cursor-pointer"
      >
        <FastForward className="w-3.5 h-3.5" />
        <span>Skip</span>
      </button>

      {/* Brand Sequence Content: PowerHouse logo on left, OBSIDIAN title on right */}
      <div className="relative z-30 flex flex-row items-center justify-center gap-4 sm:gap-7 max-w-4xl w-full px-4">
        {/* PHASE 1: POWERHOUSE Logo (Left) */}
        <div
          className={cn(
            "transition-all duration-700 ease-out shrink-0",
            phase === "phase-1" && "opacity-100 scale-100 translate-y-0",
            phase === "phase-2" && "opacity-100 scale-100 translate-y-0",
            phase === "phase-3" && "opacity-0 scale-98 -translate-y-2 filter blur-[2px]"
          )}
        >
          <div className="relative shrink-0 flex items-center justify-center rounded-xl overflow-hidden bg-black shadow-[0_0_35px_rgba(192,57,43,0.35)] border border-red-950/60 p-2 sm:p-2.5">
            <Image
              src="/powerhouse-logo.png"
              alt="PowerHouse"
              width={319}
              height={249}
              className="h-12 sm:h-16 lg:h-20 w-auto object-contain"
              priority
            />
          </div>
        </div>

        {/* PHASE 2: OBSIDIAN (Right, large, uppercase, chunky white display typography) */}
        <h1
          className={cn(
            "text-4xl sm:text-6xl lg:text-7xl uppercase font-black tracking-[0.06em] sm:tracking-[0.08em] text-white drop-shadow-[0_4px_24px_rgba(220,38,38,0.45)] transition-all duration-700 ease-out leading-none",
            headingFontClassName || "font-sans",
            phase === "phase-1" && "opacity-0 translate-y-4 scale-95 pointer-events-none",
            phase === "phase-2" && "opacity-100 translate-y-0 scale-100",
            phase === "phase-3" && "opacity-0 -translate-y-3 scale-102 filter blur-[2px]"
          )}
        >
          OBSIDIAN
        </h1>
      </div>
    </div>
  );
}

// Backwards compatibility aliases
export { BrandReveal as CurtainReveal, BrandReveal as RouletteReveal };

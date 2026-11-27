"use client";

import React from "react";
import { cn } from "cn";

export interface TeamNameplateProps {
  teamId: string;
  teamName: string;
  teamColor?: string | null;
  variant?: "champion" | "silver" | "bronze" | "standard";
  className?: string;
  isShuffling?: boolean;
}

export const TeamNameplate = React.memo(function TeamNameplate({
  teamName,
  teamColor,
  variant = "standard",
  className,
  isShuffling = false,
}: TeamNameplateProps) {
  const plateStyling = {
    champion:
      "bg-[#09080B]/70 border-2 border-[#C6A15B] shadow-[0_6px_18px_rgba(0,0,0,0.88),inset_0_1px_1px_rgba(240,209,138,0.28),inset_0_-6px_12px_rgba(181,30,57,0.2)]",
    silver:
      "bg-[#09080B]/68 border-[1.5px] border-[#C8CDD5]/80 shadow-[0_4px_16px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(247,245,242,0.18)]",
    bronze:
      "bg-[#09080B]/68 border-[1.5px] border-[#CD7F32]/80 shadow-[0_4px_16px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(226,167,111,0.18)]",
    standard: "bg-[#09080B]/76 obsidian-nameplate-frame-standard",
  }[variant];

  const fontStyling = {
    champion:
      "text-sm sm:text-base lg:text-lg font-bold font-obsidian-condensed text-[#F0D18A] tracking-wider uppercase truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]",
    silver:
      "text-sm sm:text-base lg:text-lg font-bold font-obsidian-condensed text-[#F7F5F2] tracking-wider uppercase truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]",
    bronze:
      "text-sm sm:text-base lg:text-lg font-bold font-obsidian-condensed text-[#F7F5F2] tracking-wider uppercase truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]",
    standard:
      "text-sm sm:text-base font-bold font-obsidian-condensed text-[#F7F5F2] tracking-wider uppercase truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.92)]",
  }[variant];

  const dotRing = {
    champion: "ring-[#C6A15B]/70",
    silver: "ring-[#C8CDD5]/65",
    bronze: "ring-[#CD7F32]/65",
    standard: "ring-[#C6A15B]/60",
  }[variant];

  return (
    <div
      className={cn(
        "relative flex items-center justify-center px-3.5 sm:px-4.5 h-10 sm:h-11 rounded-lg sm:rounded-xl select-none transition-[box-shadow,border-color] duration-300",
        plateStyling,
        isShuffling &&
          "shadow-[0_8px_24px_rgba(240,209,138,0.35),0_4px_18px_rgba(213,30,58,0.45)] border-[#F0D18A] ring-1 ring-[#F0D18A]/70",
        className
      )}
    >
      {/* Team Color Marker */}
      <div
        className={cn(
          "w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full shrink-0 mr-2 sm:mr-2.5 shadow-sm ring-1 border border-black/50",
          dotRing
        )}
        style={{ backgroundColor: teamColor || "#D51E3A" }}
      />
      <span className={fontStyling}>{teamName}</span>
    </div>
  );
});

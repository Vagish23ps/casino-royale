"use client";

import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "cn";
import type { LeaderboardEntry } from "@/lib/types";
import { TeamNameplate } from "./team-nameplate";
import { SlotScoreReel } from "./slot-score-reel";
import type { RankShiftInfo } from "./podium-card";

export interface LeaderboardRowProps {
  team: LeaderboardEntry;
  rank: number;
  currentScore: number;
  scoreDelta: number | null;
  isSpinning: boolean;
  isShuffling: boolean;
  shiftInfo?: RankShiftInfo;
  staggerDelay: number;
  itemClass: string;
  onReelSettled: (teamId: string) => void;
}

export const LeaderboardRow = React.memo(function LeaderboardRow({
  team,
  rank,
  currentScore,
  scoreDelta,
  isSpinning,
  isShuffling,
  shiftInfo,
  staggerDelay,
  itemClass,
  onReelSettled,
}: LeaderboardRowProps) {
  const teamId = team.team_id;
  const handleSettled = React.useCallback(() => {
    onReelSettled(teamId);
  }, [teamId, onReelSettled]);

  return (
    <div
      key={teamId}
      className={cn(
        "h-14 sm:h-16 flex items-center justify-between px-3.5 sm:px-4 rounded-xl obsidian-standings-row-frame bg-[#140c10]/85 backdrop-blur-md hover:bg-[#1c0c12]/90 transition-all duration-300 relative",
        shiftInfo && "obsidian-rank-shuffle bg-[#21070D]/85",
        itemClass
      )}
    >
      {/* Fixed Stationary Rank Badge & Shift Indicator */}
      <div className="flex items-center gap-2.5 shrink-0 z-10">
        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#09080B]/95 border-solid border border-[#E06B80] text-sm sm:text-base font-obsidian-condensed font-semibold text-[#F7F5F2] shrink-0 shadow-sm">
          #{rank}
        </span>

        {shiftInfo && (
          <span
            className={cn(
              "flex items-center gap-0.5 text-[10px] sm:text-xs font-bold shrink-0",
              shiftInfo.direction === "up" ? "text-emerald-400" : "text-[#D51E3A]"
            )}
          >
            {shiftInfo.direction === "up" ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            <span>
              {shiftInfo.direction === "up"
                ? `+${shiftInfo.from - shiftInfo.to}`
                : `-${shiftInfo.to - shiftInfo.from}`}
            </span>
          </span>
        )}
      </div>

      {/* THE SINGLE MOVABLE IDENTITY WRAPPER */}
      <div
        key={teamId}
        data-team-identity={teamId}
        className="flex items-center justify-between flex-1 min-w-0 pl-3 will-change-transform select-none relative"
      >
        <TeamNameplate
          teamId={teamId}
          teamName={team.team_name}
          teamColor={team.team_color}
          variant="standard"
          isShuffling={isShuffling}
          className="max-w-[210px] sm:max-w-[250px]"
        />

        <div className="text-right shrink-0">
          <SlotScoreReel
            value={currentScore}
            delta={scoreDelta}
            isSpinning={isSpinning}
            staggerDelay={staggerDelay}
            variant="standard"
            onSettled={handleSettled}
          />
        </div>
      </div>
    </div>
  );
});

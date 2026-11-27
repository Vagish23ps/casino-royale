"use client";

import React from "react";
import { Crown, Trophy, Medal, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "cn";
import type { LeaderboardEntry } from "@/lib/types";
import { TeamNameplate } from "./team-nameplate";
import { SlotScoreReel } from "./slot-score-reel";

export interface RankShiftInfo {
  from: number;
  to: number;
  direction: "up" | "down";
}

export interface PodiumCardProps {
  variant: "champion" | "silver" | "bronze";
  team: LeaderboardEntry | null;
  currentScore: number;
  scoreDelta: number | null;
  isSpinning: boolean;
  isShuffling: boolean;
  shiftInfo?: RankShiftInfo;
  crownCelebration?: boolean;
  staggerDelay: number;
  onReelSettled: (teamId: string) => void;
}

export const PodiumCard = React.memo(function PodiumCard({
  variant,
  team,
  currentScore,
  scoreDelta,
  isSpinning,
  isShuffling,
  shiftInfo,
  crownCelebration = false,
  staggerDelay,
  onReelSettled,
}: PodiumCardProps) {
  const teamId = team?.team_id;
  const handleSettled = React.useCallback(() => {
    if (teamId) {
      onReelSettled(teamId);
    }
  }, [teamId, onReelSettled]);

  if (!team) {
    const fallbackHeight = variant === "champion" ? "h-40" : "h-32";
    const fallbackBorder =
      variant === "champion"
        ? "border-[#C6A15B]/70 text-[#F0D18A]"
        : variant === "silver"
        ? "border-[#C8CDD5]/60 text-[#C8CDD5]"
        : "border-[#CD7F32]/60 text-[#E2A76F]";
    const label = variant === "champion" ? "Rank 1" : variant === "silver" ? "Rank 2" : "Rank 3";

    return (
      <div className="flex flex-col items-center">
        <div
          className={cn(
            "w-full rounded-2xl border border-dashed flex items-center justify-center text-xs uppercase bg-[#121014]/65 backdrop-blur-md font-obsidian-condensed font-semibold tracking-wider",
            fallbackHeight,
            fallbackBorder
          )}
        >
          {label}
        </div>
      </div>
    );
  }

  const resolvedTeamId = team.team_id;

  if (variant === "champion") {
    return (
      <div className="flex flex-col items-center -translate-y-2 sm:-translate-y-5 transition-all duration-700 ease-out z-10 relative">
        {/* Prominent Crimson Spotlight Beam above Rank 1 */}
        <div
          className={cn(
            "absolute -top-36 left-1/2 w-72 sm:w-96 h-[420px] blur-2xl pointer-events-none -z-10 transition-opacity duration-700 animate-obsidian-champion-spotlight",
            crownCelebration ? "opacity-100" : "opacity-85"
          )}
          style={{
            background:
              "linear-gradient(180deg, rgba(213, 30, 58, 0.55) 0%, rgba(181, 30, 57, 0.28) 46%, rgba(116, 16, 37, 0.1) 78%, transparent 94%)",
          }}
        />

        {/* Soft Radial Crimson Glow behind Champion Card */}
        <div
          className={cn(
            "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[125%] h-[115%] rounded-full blur-2xl pointer-events-none -z-10 transition-opacity duration-700",
            crownCelebration ? "opacity-95" : "opacity-70"
          )}
          style={{
            background:
              "radial-gradient(circle, rgba(213, 30, 58, 0.38) 0%, rgba(181, 30, 57, 0.18) 54%, transparent 78%)",
          }}
        />

        <div
          className={cn(
            "w-full rounded-3xl border-2 border-[#C6A15B] bg-[#16070d]/78 backdrop-blur-xl p-4 sm:p-6 text-center space-y-2.5 transition-all duration-700 relative",
            crownCelebration
              ? "obsidian-champion-glow ring-2 ring-[#F0D18A] scale-[1.03]"
              : "animate-obsidian-podium",
            shiftInfo && "obsidian-rank-shuffle"
          )}
        >
          {/* Metallic Gold Top Rim & Restrained Crimson Inner Glow */}
          <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
            <div className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#F0D18A]/90 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(213,30,58,0.22),transparent_65%)]" />
          </div>

          {/* Rank Shift Indicator */}
          {shiftInfo && (
            <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#3D0A17]/90 text-[#F0D18A] border border-[#C6A15B] shadow-lg z-20">
              <TrendingUp className="w-3.5 h-3.5 text-[#F0D18A]" />
              <span>NEW LEADER</span>
            </div>
          )}

          {/* Gold Crown Badge */}
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-b from-[#B51E39]/45 to-[#16070d]/90 border-2 border-[#C6A15B] text-[#F0D18A] flex items-center justify-center mx-auto shadow-[0_0_24px_rgba(213,30,58,0.5),inset_0_1px_2px_rgba(240,209,138,0.35)]">
            <Crown className="w-6 h-6 sm:w-9 sm:h-9 text-[#F0D18A] drop-shadow-[0_0_10px_rgba(240,209,138,0.45)]" />
          </div>

          <span className="text-xs sm:text-sm font-semibold text-[#F0D18A] uppercase tracking-widest block font-obsidian-condensed">
            Rank 1 • Champion
          </span>

          {/* THE SINGLE MOVABLE IDENTITY WRAPPER */}
          <div
            key={resolvedTeamId}
            data-team-identity={resolvedTeamId}
            className="space-y-2.5 flex flex-col items-center w-full will-change-transform select-none relative"
          >
            <TeamNameplate
              teamId={resolvedTeamId}
              teamName={team.team_name}
              teamColor={team.team_color}
              variant="champion"
              isShuffling={isShuffling}
              className="w-full max-w-[220px] sm:max-w-[270px]"
            />

            {/* Gold-Framed Digital Flip-Counter for Rank 1 */}
            <div className="pt-2.5 border-t border-[#C6A15B]/35 flex justify-center w-full">
              <SlotScoreReel
                value={currentScore}
                delta={scoreDelta}
                isSpinning={isSpinning}
                staggerDelay={staggerDelay}
                variant="champion"
                onSettled={handleSettled}
              />
            </div>
          </div>
        </div>

        {/* Gold-Trimmed Crimson Pedestal Base */}
        <div className="hidden sm:block w-5/6 h-5 bg-gradient-to-r from-[#3D0A17]/80 via-[#B51E39]/70 to-[#3D0A17]/80 border-x border-b border-[#C6A15B]/80 rounded-b-2xl shadow-[0_8px_24px_rgba(181,30,57,0.4)]" />
      </div>
    );
  }

  if (variant === "silver") {
    return (
      <div className="flex flex-col items-center transition-all duration-700 ease-out">
        <div
          className={cn(
            "w-full rounded-2xl border-2 border-[#C8CDD5]/85 bg-[#121014]/78 backdrop-blur-xl p-3 sm:p-5 text-center space-y-2 shadow-[0_12px_30px_rgba(0,0,0,0.85),0_0_20px_rgba(200,205,213,0.16)] hover:border-[#F7F5F2] transition-all duration-500 relative",
            shiftInfo && "obsidian-rank-shuffle border-[#F0D18A]"
          )}
        >
          {/* Silver Top Rim Highlight */}
          <div className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#C8CDD5]/75 to-transparent pointer-events-none" />

          {/* Rank Shift Indicator */}
          {shiftInfo && (
            <div className="absolute top-2 right-2 flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-black bg-[#09080B]/90 text-[#F7F5F2] border border-[#C8CDD5]/75 z-20">
              {shiftInfo.direction === "up" ? (
                <TrendingUp className="w-3 h-3 text-emerald-400" />
              ) : (
                <TrendingDown className="w-3 h-3 text-[#D51E3A]" />
              )}
              <span className={shiftInfo.direction === "up" ? "text-emerald-300" : "text-red-300"}>
                {shiftInfo.direction === "up"
                  ? `▲ ${shiftInfo.from - shiftInfo.to}`
                  : `▼ ${shiftInfo.to - shiftInfo.from}`}
              </span>
            </div>
          )}

          {/* Silver Trophy Badge */}
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-[#C8CDD5]/25 to-[#121014]/90 border border-[#C8CDD5]/80 text-[#C8CDD5] flex items-center justify-center mx-auto shadow-[0_0_16px_rgba(200,205,213,0.2)]">
            <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-[#F7F5F2]" />
          </div>

          <span className="text-[11px] sm:text-xs font-semibold text-[#C8CDD5] uppercase tracking-widest block font-obsidian-condensed">
            Rank 2 • Silver
          </span>

          {/* THE SINGLE MOVABLE IDENTITY WRAPPER */}
          <div
            key={resolvedTeamId}
            data-team-identity={resolvedTeamId}
            className="space-y-2 flex flex-col items-center w-full will-change-transform select-none relative"
          >
            <TeamNameplate
              teamId={resolvedTeamId}
              teamName={team.team_name}
              teamColor={team.team_color}
              variant="silver"
              isShuffling={isShuffling}
              className="w-full max-w-[210px] sm:max-w-[250px]"
            />

            {/* Silver-Framed Digital Flip-Counter for Rank 2 */}
            <div className="pt-2 border-t border-[#C8CDD5]/25 flex justify-center w-full">
              <SlotScoreReel
                value={currentScore}
                delta={scoreDelta}
                isSpinning={isSpinning}
                staggerDelay={staggerDelay}
                variant="silver"
                onSettled={handleSettled}
              />
            </div>
          </div>
        </div>

        {/* Silver Pedestal Base */}
        <div className="hidden sm:block w-4/5 h-4 bg-gradient-to-r from-[#121014]/80 via-[#C8CDD5]/35 to-[#121014]/80 border-x border-b border-[#C8CDD5]/60 rounded-b-xl shadow-md" />
      </div>
    );
  }

  // Bronze variant (Rank 3)
  return (
    <div className="flex flex-col items-center transition-all duration-700 ease-out">
      <div
        className={cn(
          "w-full rounded-2xl border-2 border-[#CD7F32]/85 bg-[#150a0d]/78 backdrop-blur-xl p-3 sm:p-5 text-center space-y-2 shadow-[0_12px_30px_rgba(0,0,0,0.85),0_0_20px_rgba(205,127,50,0.2)] hover:border-[#E2A76F] transition-all duration-500 relative",
          shiftInfo && "obsidian-rank-shuffle border-[#F0D18A]"
        )}
      >
        {/* Bronze Top Rim Highlight */}
        <div className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#E2A76F]/65 to-transparent pointer-events-none" />

        {/* Rank Shift Indicator */}
        {shiftInfo && (
          <div className="absolute top-2 right-2 flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-black bg-[#09080B]/90 text-[#F7F5F2] border border-[#CD7F32]/80 z-20">
            {shiftInfo.direction === "up" ? (
              <TrendingUp className="w-3 h-3 text-emerald-400" />
            ) : (
              <TrendingDown className="w-3 h-3 text-[#D51E3A]" />
            )}
            <span className={shiftInfo.direction === "up" ? "text-emerald-300" : "text-red-300"}>
              {shiftInfo.direction === "up"
                ? `▲ ${shiftInfo.from - shiftInfo.to}`
                : `▼ ${shiftInfo.to - shiftInfo.from}`}
            </span>
          </div>
        )}

        {/* Bronze Medal Badge */}
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-[#CD7F32]/30 to-[#150a0d]/90 border border-[#CD7F32]/80 text-[#E2A76F] flex items-center justify-center mx-auto shadow-[0_0_16px_rgba(205,127,50,0.28)]">
          <Medal className="w-5 h-5 sm:w-6 sm:h-6 text-[#E2A76F]" />
        </div>

        <span className="text-[11px] sm:text-xs font-semibold text-[#E2A76F] uppercase tracking-widest block font-obsidian-condensed">
          Rank 3 • Bronze
        </span>

        {/* THE SINGLE MOVABLE IDENTITY WRAPPER */}
        <div
          key={resolvedTeamId}
          data-team-identity={resolvedTeamId}
          className="space-y-2 flex flex-col items-center w-full will-change-transform select-none relative"
        >
          <TeamNameplate
            teamId={resolvedTeamId}
            teamName={team.team_name}
            teamColor={team.team_color}
            variant="bronze"
            isShuffling={isShuffling}
            className="w-full max-w-[210px] sm:max-w-[250px]"
          />

          {/* Bronze-Framed Digital Flip-Counter for Rank 3 */}
          <div className="pt-2 border-t border-[#CD7F32]/30 flex justify-center w-full">
            <SlotScoreReel
              value={currentScore}
              delta={scoreDelta}
              isSpinning={isSpinning}
              staggerDelay={staggerDelay}
              variant="bronze"
              onSettled={handleSettled}
            />
          </div>
        </div>
      </div>

      {/* Bronze Pedestal Base */}
      <div className="hidden sm:block w-4/5 h-4 bg-gradient-to-r from-[#150a0d]/80 via-[#CD7F32]/35 to-[#150a0d]/80 border-x border-b border-[#CD7F32]/65 rounded-b-xl shadow-md" />
    </div>
  );
});

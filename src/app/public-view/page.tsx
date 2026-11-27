import { Bowlby_One_SC, Oswald } from "next/font/google";
import { getPublicScoreboardData } from "@/lib/data";
import { LiveScoreboard } from "@/components/scoreboard/live-scoreboard";

// Temporary fallback for OBSIDIAN poster title until licensed Boldfat Mighty .woff2 asset is provided
const obsidianTitleFallback = Bowlby_One_SC({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const oswaldCondensed = Oswald({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  variable: "--font-obsidian-condensed",
});

export default async function PublicViewPage() {
  const { event, settings, activeRound, leaderboard } = await getPublicScoreboardData();

  return (
    <LiveScoreboard
      initialEvent={event}
      initialSettings={settings}
      initialRound={activeRound}
      initialLeaderboard={leaderboard}
      isPublicView={true}
      headingFontClassName={obsidianTitleFallback.className}
      condensedFontVariableClassName={oswaldCondensed.variable}
    />
  );
}

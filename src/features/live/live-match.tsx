"use client";

import { Cameras } from "@/features/cameras/cameras";
import { Chat } from "@/features/chat/chat";
import type { Goal, Match } from "@/types/api";

import { GoalList } from "./goal-list";
import { Score } from "./live-score";
import { useLiveMatch } from "./use-live-match";

/** Everything that visitors can follow of a match: score, cameras, goals and chat. */
export function LiveMatchView({ match, goals }: { match: Match; goals: Goal[] }) {
  const { live, isOffline } = useLiveMatch(match, goals);
  const isOver = live.status === "completed" || live.status === "cancelled";

  return (
    <div className="border-y">
      <Score match={match} live={live} isOffline={isOffline} />
      {!isOver && <Cameras cameras={live.cameras} />}
      <GoalList goals={live.goals} match={match} />
      {!isOver && <Chat match={match} status={live.status} />}
    </div>
  );
}

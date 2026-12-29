"use client";

import { useState } from "react";

import type { Camera, Goal, LiveMatch, Match } from "@/types/api";

import { canChange } from "./follow";
import { useEventStream } from "./use-event-stream";

const NO_GOALS: Goal[] = [];
const NO_CAMERAS: Camera[] = [];

/** Follows the score and the cameras of a match while it can change. */
export function useLiveMatch(match: Match, goals: Goal[] = NO_GOALS) {
  const [update, setUpdate] = useState<{ match: Match; live: LiveMatch }>();

  // When the page itself loads the match again, that version is the newest
  const live: LiveMatch =
    update?.match === match ? update.live : { ...match, goals, cameras: NO_CAMERAS };

  const { isOffline } = useEventStream<LiveMatch>({
    path: `/matches/${match.id}/live`,
    isWanted: () => canChange(live.status, match.kickoff, new Date()),
    onEvent: (received) => setUpdate({ match, live: received }),
  });

  return { live, isOffline };
}

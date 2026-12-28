"use client";

import { useEffect, useEffectEvent, useState } from "react";

import { API_BASE_URL } from "@/config/api";
import type { Goal, LiveMatch, Match } from "@/types/api";

import { canChange } from "./follow";

const CHECK_INTERVAL_MS = 30_000;
const NO_GOALS: Goal[] = [];

/**
 * Follows the score of a match while it can change. The browser connects to the API itself,
 * because the functions of the host cannot keep a connection open. A hidden page disconnects.
 */
export function useLiveMatch(match: Match, goals: Goal[] = NO_GOALS) {
  const [update, setUpdate] = useState<{ match: Match; live: LiveMatch }>();
  const [isOffline, setIsOffline] = useState(false);

  // When the page itself loads the match again, that version is the newest
  const live: LiveMatch = update?.match === match ? update.live : { ...match, goals };

  const isWanted = useEffectEvent(
    () => !document.hidden && canChange(live.status, match.kickoff, new Date()),
  );
  const receive = useEffectEvent((event: MessageEvent<string>) =>
    setUpdate({ match, live: JSON.parse(event.data) as LiveMatch }),
  );

  useEffect(() => {
    let source: EventSource | undefined;

    const connect = () => {
      if (!isWanted()) {
        source?.close();
        source = undefined;
      } else if (!source || source.readyState === EventSource.CLOSED) {
        // Browsers reconnect after a cut, but not after an answer with an error
        source = new EventSource(`${API_BASE_URL}/matches/${match.id}/live`);
        source.onopen = () => setIsOffline(false);
        source.onmessage = (event) => receive(event);
      }
    };
    const check = () => {
      connect();
      setIsOffline(source !== undefined && source.readyState !== EventSource.OPEN);
    };

    connect();
    const interval = setInterval(check, CHECK_INTERVAL_MS);
    document.addEventListener("visibilitychange", connect);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", connect);
      source?.close();
    };
  }, [match.id]);

  return { live, isOffline };
}

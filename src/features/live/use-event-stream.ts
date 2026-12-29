"use client";

import { useEffect, useEffectEvent, useState } from "react";

import { API_BASE_URL } from "@/config/api";

const CHECK_INTERVAL_MS = 30_000;

interface EventStreamOptions<T> {
  path: string;
  /** Whether there is something to follow now. It is checked regularly. */
  isWanted: () => boolean;
  onEvent: (data: T) => void;
}

/**
 * Receives the events of the API while the page is visible. The browser connects to the API
 * itself, because the functions of the host cannot keep a connection open.
 */
export function useEventStream<T>({ path, isWanted, onEvent }: EventStreamOptions<T>) {
  const [isOffline, setIsOffline] = useState(false);
  const mustConnect = useEffectEvent(() => !document.hidden && isWanted());
  const receive = useEffectEvent((event: MessageEvent<string>) =>
    onEvent(JSON.parse(event.data) as T),
  );

  useEffect(() => {
    let source: EventSource | undefined;

    const connect = () => {
      if (!mustConnect()) {
        source?.close();
        source = undefined;
      } else if (!source || source.readyState === EventSource.CLOSED) {
        // Browsers reconnect after a cut, but not after an answer with an error
        source = new EventSource(`${API_BASE_URL}${path}`);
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
  }, [path]);

  return { isOffline };
}

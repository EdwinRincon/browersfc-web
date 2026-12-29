"use client";

import { useState } from "react";

import { canChange } from "@/features/live/follow";
import { useEventStream } from "@/features/live/use-event-stream";
import type { ChatChange, ChatMessage, ChatMode, Match, MatchStatus } from "@/types/api";

import { applyChange } from "./messages";

interface ChatState {
  messages: ChatMessage[];
  mode: ChatMode;
}

/** Follows the chat of a match. There is no chat until the API sends the first messages. */
export function useChat(match: Match, status: MatchStatus) {
  const [chat, setChat] = useState<ChatState>();

  const { isOffline } = useEventStream<ChatChange>({
    path: `/matches/${match.id}/chat`,
    isWanted: () => canChange(status, match.kickoff, new Date()),
    onEvent: (change) =>
      setChat((current) => ({
        messages: applyChange(current?.messages ?? [], change),
        mode: change.mode,
      })),
  });

  return { chat, isOffline };
}

"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { formatTime } from "@/lib/dates";
import type { ChatMessage } from "@/types/api";

/** Distance to the end, in pixels, at which the reader is still following the chat. */
const FOLLOW_MARGIN = 80;

interface MessageListProps {
  messages: ChatMessage[];
  /** Controls of each message. */
  actions?: (message: ChatMessage) => ReactNode;
}

/** Messages of the chat. It moves to the newest unless the reader went back to older ones. */
export function MessageList({ messages, actions }: MessageListProps) {
  const list = useRef<HTMLDivElement>(null);
  const isFollowing = useRef(true);

  useEffect(() => {
    if (isFollowing.current && list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [messages]);

  return (
    <div
      ref={list}
      role="log"
      aria-label="Mensajes"
      tabIndex={0}
      onScroll={({ currentTarget: { scrollHeight, scrollTop, clientHeight } }) => {
        isFollowing.current = scrollHeight - scrollTop - clientHeight < FOLLOW_MARGIN;
      }}
      className="h-80 overflow-y-auto overscroll-contain border bg-white p-4"
    >
      {messages.length === 0 && (
        <p className="text-muted-foreground">Todavía no hay mensajes. Escribe el primero.</p>
      )}
      <ul className="space-y-3">
        {messages.map((message) => (
          <li key={message.id} className="flex items-start justify-between gap-3">
            <p className="min-w-0 break-words">
              <strong>{message.nickname}</strong>{" "}
              <time dateTime={message.sent_at} className="text-sm text-muted-foreground">
                {formatTime(message.sent_at)}
              </time>
              <br />
              {message.text}
            </p>
            {actions?.(message)}
          </li>
        ))}
      </ul>
    </div>
  );
}

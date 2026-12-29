import type { ChatChange, ChatMessage } from "@/types/api";

/** The API sends as many to those who arrive. */
export const MAX_MESSAGES = 100;

/** Messages on the screen after a change. */
export function applyChange(messages: ChatMessage[], change: ChatChange): ChatMessage[] {
  if (change.reset) return change.messages;
  if (change.messages.length === 0 && change.deleted.length === 0) return messages;

  return [...messages.filter(({ id }) => !change.deleted.includes(id)), ...change.messages].slice(
    -MAX_MESSAGES,
  );
}

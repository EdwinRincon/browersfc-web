import { describe, expect, it } from "vitest";

import type { ChatChange, ChatMessage } from "@/types/api";

import { applyChange, MAX_MESSAGES } from "./messages";

const message = (id: number): ChatMessage => ({
  id,
  nickname: "Ana",
  text: "hola",
  sent_at: "2026-05-10T12:00:00Z",
});
const change = (values: Partial<ChatChange>): ChatChange => ({
  reset: false,
  messages: [],
  deleted: [],
  mode: "open",
  ...values,
});
const ids = (messages: ChatMessage[]) => messages.map(({ id }) => id);

describe("applyChange", () => {
  it("adds and deletes messages", () => {
    const current = [message(1), message(2), message(3)];
    expect(ids(applyChange(current, change({ messages: [message(4)] })))).toEqual([1, 2, 3, 4]);
    expect(ids(applyChange(current, change({ deleted: [1, 3] })))).toEqual([2]);
  });

  it("replaces the messages after connecting again", () => {
    const received = change({ reset: true, messages: [message(9)] });
    expect(ids(applyChange([message(1)], received))).toEqual([9]);
  });

  it("keeps only the last messages", () => {
    const current = Array.from({ length: MAX_MESSAGES }, (_, index) => message(index + 1));
    const updated = applyChange(current, change({ messages: [message(MAX_MESSAGES + 1)] }));
    expect(updated).toHaveLength(MAX_MESSAGES);
    expect(updated[0]?.id).toBe(2);
  });
});

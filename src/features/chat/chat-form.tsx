"use client";

import { SendIcon } from "lucide-react";
import { useState, useTransition, type SubmitEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { loadNickname, saveNickname } from "./nickname";
import { postMessage } from "./post-message";

const MAX_NICKNAME = 20;
const MAX_TEXT = 200;

/** Form of the chat. It must render only in the browser, where the nickname is. */
export function ChatForm({ matchId }: { matchId: number }) {
  const [nickname, setNickname] = useState(loadNickname);
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    startTransition(async () => {
      const failure = await postMessage(matchId, { nickname, text });
      setError(failure);
      if (failure) return;
      saveNickname(nickname);
      // What the visitor wrote in the meantime stays
      setText((current) => (current === text ? "" : current));
    });
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[12rem_1fr_auto] sm:items-end">
        <Field>
          <FieldLabel htmlFor="chat-nickname">Apodo</FieldLabel>
          <Input
            id="chat-nickname"
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            required
            maxLength={MAX_NICKNAME}
            autoComplete="off"
            className="h-12 bg-white"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="chat-text">Mensaje</FieldLabel>
          <Input
            id="chat-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            required
            maxLength={MAX_TEXT}
            autoComplete="off"
            enterKeyHint="send"
            className="h-12 bg-white"
          />
        </Field>
        {/* It is not disabled while it sends, so that the keyboard of the phone stays open */}
        <Button type="submit" aria-disabled={isPending} className="h-12 px-5 text-base">
          <SendIcon />
          Enviar
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}

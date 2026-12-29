"use client";

import { Trash2Icon, VolumeXIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/features/admin/action-result";
import { ConfirmButton } from "@/features/live/confirm-button";
import type { ChatMode, Match, MatchStatus } from "@/types/api";

import { deleteMessage, muteAuthor, setChatMode, unmuteAll } from "./actions";
import { MessageList } from "./message-list";
import { useChat } from "./use-chat";

const MODES: { mode: ChatMode; label: string }[] = [
  { mode: "open", label: "Abierto" },
  { mode: "slow", label: "Lento" },
  { mode: "closed", label: "Cerrado" },
];

interface ChatModerationProps {
  match: Match;
  status: MatchStatus;
  disabled: boolean;
  run: (action: () => Promise<ActionResult>, done: string) => void;
}

/** Chat of a match, with the controls of the administrators. */
export function ChatModeration({ match, status, disabled, run }: ChatModerationProps) {
  const { chat, isOffline } = useChat(match, status);

  if (!chat) {
    return (
      <p className="text-muted-foreground">
        {isOffline
          ? "Sin conexión con el chat. Reintentando…"
          : "El chat se abre 30 minutos antes del partido."}
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div role="group" aria-label="Quién puede escribir" className="grid grid-cols-3 gap-2">
        {MODES.map(({ mode, label }) => (
          <Button
            key={mode}
            variant={chat.mode === mode ? "default" : "outline"}
            aria-pressed={chat.mode === mode}
            disabled={disabled}
            className="h-12"
            onClick={() => run(() => setChatMode(match.id, mode), "Chat actualizado")}
          >
            {label}
          </Button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        En modo lento cada persona envía un mensaje cada 30 segundos. Cerrado, solo se puede leer.
      </p>
      <MessageList
        messages={chat.messages}
        actions={(message) => (
          <span className="flex shrink-0 gap-2">
            <Button
              variant="outline"
              aria-label={`Borrar el mensaje de ${message.nickname}`}
              disabled={disabled}
              className="size-11"
              onClick={() => run(() => deleteMessage(match.id, message.id), "Mensaje borrado")}
            >
              <Trash2Icon />
            </Button>
            <ConfirmButton
              variant="destructive"
              aria-label={`Silenciar a ${message.nickname}`}
              className="size-11"
              disabled={disabled}
              title={`¿Silenciar a ${message.nickname}?`}
              description="Se borran sus mensajes y no podrá escribir más en este partido. También afecta a quien use su misma red, por ejemplo el wifi del campo."
              confirmLabel="Silenciar"
              onConfirm={() => run(() => muteAuthor(match.id, message.id), "Silenciado")}
            >
              <VolumeXIcon />
            </ConfirmButton>
          </span>
        )}
      />
      <Button
        variant="outline"
        className="h-12 w-full"
        disabled={disabled}
        onClick={() => run(() => unmuteAll(match.id), "Todos pueden escribir")}
      >
        Quitar todos los silencios
      </Button>
    </div>
  );
}

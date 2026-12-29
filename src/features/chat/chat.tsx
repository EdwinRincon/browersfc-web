"use client";

import type { Match, MatchStatus } from "@/types/api";

import { ChatForm } from "./chat-form";
import { MessageList } from "./message-list";
import { useChat } from "./use-chat";

/** Chat of the visitors during a match. */
export function Chat({ match, status }: { match: Match; status: MatchStatus }) {
  const { chat, isOffline } = useChat(match, status);

  return (
    <section aria-labelledby="chat-title" className="space-y-4 bg-secondary p-4 sm:p-6">
      <h2 id="chat-title" className="display text-3xl">
        Chat
      </h2>
      {isOffline && <p role="status">Sin conexión con el chat. Reintentando…</p>}
      {!chat && !isOffline && <p>El chat se abre 30 minutos antes del partido.</p>}
      {chat && (
        <>
          <MessageList messages={chat.messages} />
          {chat.mode === "closed" ? (
            <p role="status">El chat está cerrado por ahora. Solo se puede leer.</p>
          ) : (
            <ChatForm matchId={match.id} />
          )}
          <p className="text-sm text-muted-foreground">
            {chat.mode === "slow" && "Modo lento: un mensaje cada 30 segundos. "}
            Escribe con respeto y sin datos personales. Los mensajes se borran al terminar el
            partido.
          </p>
        </>
      )}
    </section>
  );
}

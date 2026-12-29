"use client";

import { MicIcon, MicOffIcon, VideoIcon, VideoOffIcon } from "lucide-react";
import { useEffect, useRef, type SubmitEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useLiveMatch } from "@/features/live/use-live-match";
import type { Match } from "@/types/api";

import { useBroadcast } from "./use-broadcast";

const BIG_BUTTON = "h-14 w-full text-lg";
const MAX_NAME = 30;

const STATUS_LABELS = {
  starting: "Conectando…",
  live: "En directo",
  reconnecting: "Se ha perdido la conexión. Reconectando…",
};

/** Turns this phone into a camera of the match. */
export function Broadcaster({ match }: { match: Match }) {
  const { live } = useLiveMatch(match);
  const { status, message, stream, hasSound, start, stop, toggleSound } = useBroadcast({
    matchId: match.id,
    cameras: live.cameras,
    matchStatus: live.status,
  });

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    void start(String(new FormData(event.currentTarget).get("name")));
  };

  if (status === "idle") {
    return (
      <form onSubmit={submit} className="space-y-6">
        {message && (
          <p role="alert" className="bg-secondary p-4">
            {message}
          </p>
        )}
        <Field>
          <FieldLabel htmlFor="camera-name">Desde dónde grabas</FieldLabel>
          <Input
            id="camera-name"
            name="name"
            required
            maxLength={MAX_NAME}
            defaultValue="Banda"
            autoComplete="off"
            className="h-12"
          />
        </Field>
        <Button type="submit" className={BIG_BUTTON}>
          <VideoIcon />
          Emitir
        </Button>
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          <li>Pide permiso a quien vaya a salir en el vídeo, y a sus padres si es menor.</li>
          <li>El sonido empieza apagado. No se graba ni se guarda nada.</li>
          <li>
            Coloca el móvil en horizontal, no lo bloquees y no cambies de aplicación. Con datos
            móviles gasta unos 15 MB por minuto.
          </li>
          <li>La cámara se cierra sola a las 2 horas o al terminar el partido.</li>
        </ul>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <Preview stream={stream} />
      <p role="status" className="flex items-center justify-center gap-2 font-bold">
        {status === "live" ? <span className="size-3 rounded-full bg-live" /> : <Spinner />}
        {STATUS_LABELS[status]}
      </p>
      {stream && stream.getAudioTracks().length > 0 ? (
        <Button
          variant="outline"
          aria-pressed={hasSound}
          className={BIG_BUTTON}
          onClick={toggleSound}
        >
          {hasSound ? <MicIcon /> : <MicOffIcon />}
          {hasSound ? "Apagar el sonido" : "Encender el sonido"}
        </Button>
      ) : (
        stream && <p className="text-center text-muted-foreground">Emites sin micrófono.</p>
      )}
      <Button variant="destructive" className={BIG_BUTTON} onClick={() => stop()}>
        <VideoOffIcon />
        Dejar de emitir
      </Button>
    </div>
  );
}

function Preview({ stream }: { stream?: MediaStream }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (video.current) video.current.srcObject = stream ?? null;
  }, [stream]);

  return (
    <video
      ref={video}
      aria-label="Lo que graba tu cámara"
      autoPlay
      muted
      playsInline
      className="aspect-video w-full bg-foreground object-contain"
    />
  );
}

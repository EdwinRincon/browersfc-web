"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { Spinner } from "@/components/ui/spinner";

import { watchCamera, type ViewerStatus } from "./viewer";

const MESSAGES: Record<Exclude<ViewerStatus, "playing">, string> = {
  connecting: "Conectando con la cámara…",
  full: "No quedan plazas para ver el vídeo. Prueba dentro de un rato.",
  exhausted: "Este mes ya no se puede ver más vídeo. El marcador sigue en directo.",
};

/** Video of a camera. A page in the background does not download it. */
export function CameraPlayer({ cameraId, name }: { cameraId: number; name: string }) {
  const isVisible = useSyncExternalStore(
    subscribeToVisibility,
    () => !document.hidden,
    () => false,
  );
  const video = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<ViewerStatus>("connecting");

  useEffect(() => {
    if (!isVisible) return;
    return watchCamera(cameraId, {
      onStatus: setStatus,
      onStream: (stream) => {
        // Each track announces the same stream
        if (video.current && video.current.srcObject !== stream) video.current.srcObject = stream;
      },
    });
  }, [cameraId, isVisible]);

  return (
    <div className="relative aspect-video max-h-[75dvh] w-full bg-foreground">
      <video
        ref={video}
        aria-label={`Vídeo de la cámara ${name}`}
        autoPlay
        muted
        playsInline
        controls={status === "playing"}
        className="size-full object-contain"
      />
      {status !== "playing" && (
        <p
          role="status"
          className="absolute inset-0 flex items-center justify-center gap-3 bg-foreground/80 p-6 text-center text-white"
        >
          {status === "connecting" && <Spinner />}
          {MESSAGES[status]}
        </p>
      )}
    </div>
  );
}

function subscribeToVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

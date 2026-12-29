"use client";

import { VideoIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { Camera } from "@/types/api";

import { CameraPlayer } from "./camera-player";

/** Cameras of a match. Nothing downloads until the visitor chooses one. */
export function Cameras({ cameras }: { cameras: Camera[] }) {
  const [chosenId, setChosenId] = useState<number>();
  const chosen = cameras.find((camera) => camera.id === chosenId);

  if (cameras.length === 0) {
    return (
      chosenId !== undefined && (
        <p role="status" className="bg-secondary p-6 text-center">
          La cámara se ha cerrado.
        </p>
      )
    );
  }

  return (
    <section aria-label="Cámaras en directo" className="space-y-3">
      {chosen && <CameraPlayer key={chosen.id} cameraId={chosen.id} name={chosen.name} />}
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        {!chosen && (
          <p className="w-full">
            {chosenId === undefined
              ? "Elige una cámara para ver el partido. Gasta unos 15 MB de datos por minuto."
              : "La cámara se ha cerrado. Puedes elegir otra."}
          </p>
        )}
        {cameras.map((camera) => (
          <Button
            key={camera.id}
            variant={camera === chosen ? "default" : "outline"}
            aria-pressed={camera === chosen}
            className="h-12 px-5 text-base"
            onClick={() => setChosenId(camera.id)}
          >
            <VideoIcon />
            {camera.name}
          </Button>
        ))}
      </div>
    </section>
  );
}

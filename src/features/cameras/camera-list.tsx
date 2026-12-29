import { ConfirmButton } from "@/features/live/confirm-button";
import type { Camera } from "@/types/api";

interface CameraListProps {
  cameras: Camera[];
  disabled: boolean;
  onClose: (camera: Camera) => void;
}

/** Open cameras of a match, for the administrators. */
export function CameraList({ cameras, disabled, onClose }: CameraListProps) {
  if (cameras.length === 0) return <p className="text-muted-foreground">Nadie está emitiendo.</p>;

  return (
    <ul className="divide-y rounded-lg border">
      {cameras.map((camera) => (
        <li key={camera.id} className="flex items-center justify-between gap-4 p-3">
          <span className="min-w-0 break-words">{camera.name}</span>
          <ConfirmButton
            variant="destructive"
            className="h-12"
            disabled={disabled}
            title={`¿Cortar la cámara ${camera.name}?`}
            description="El vídeo se corta para todos. Quien emite puede abrir otra cámara; para impedirlo, quítale el acceso en Usuarios."
            confirmLabel="Cortar"
            onConfirm={() => onClose(camera)}
          >
            Cortar
          </ConfirmButton>
        </li>
      ))}
    </ul>
  );
}

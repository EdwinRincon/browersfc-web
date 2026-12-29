const VIDEO: MediaTrackConstraints = {
  facingMode: "environment",
  width: { ideal: 1280 },
  height: { ideal: 720 },
  frameRate: { ideal: 30, max: 30 },
};

/** Failure to use the camera, with a message for the user. */
export class CaptureError extends Error {}

/** Asks for the camera and the microphone, which starts muted. The microphone is optional. */
export async function startCapture(): Promise<MediaStream> {
  if (!navigator.mediaDevices) {
    throw new CaptureError("Este navegador no permite usar la cámara en esta página.");
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: VIDEO, audio: true });
    setSound(stream, false);
    return stream;
  } catch {
    // Without a microphone, or without permission for it, there can still be video
    return navigator.mediaDevices.getUserMedia({ video: VIDEO }).catch((error: unknown) => {
      throw new CaptureError(captureMessage(error));
    });
  }
}

export function stopCapture(stream: MediaStream) {
  for (const track of stream.getTracks()) track.stop();
}

export function setSound(stream: MediaStream, isOn: boolean) {
  for (const track of stream.getAudioTracks()) track.enabled = isOn;
}

function captureMessage(error: unknown): string {
  switch (error instanceof DOMException && error.name) {
    case "NotAllowedError":
      return "No has dado permiso para usar la cámara. Permítelo en los ajustes del navegador.";
    case "NotFoundError":
      return "Este dispositivo no tiene cámara.";
    case "NotReadableError":
      return "Otra aplicación está usando la cámara. Ciérrala y prueba otra vez.";
    default:
      return "No se ha podido usar la cámara.";
  }
}

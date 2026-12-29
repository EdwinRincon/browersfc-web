"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import type { Camera, MatchStatus } from "@/types/api";

import { closeCamera, openCamera } from "./actions";
import { CaptureError, setSound, startCapture, stopCapture } from "./capture";
import { createPublisher, publish } from "./publisher";

const RETRY_MS = 5_000;
const UNREACHABLE = 503;

type Status = "idle" | "starting" | "live" | "reconnecting";

/** Everything that must stop at the end. A new object is a new broadcast. */
interface Broadcast {
  name: string;
  stream?: MediaStream;
  peer?: RTCPeerConnection;
  cameraId?: number;
  wasAnnounced?: boolean;
  retry?: ReturnType<typeof setTimeout>;
}

interface BroadcastOptions {
  matchId: number;
  /** Open cameras of the match, as the API announces them. */
  cameras: Camera[];
  matchStatus: MatchStatus;
}

/** Sends the camera of this device to a match, and connects again if the network changes. */
export function useBroadcast({ matchId, cameras, matchStatus }: BroadcastOptions) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string>();
  const [stream, setStream] = useState<MediaStream>();
  const [hasSound, setHasSound] = useState(false);
  const [cameraId, setCameraId] = useState<number>();
  const current = useRef<Broadcast>(undefined);

  const stop = (reason?: string) => {
    const broadcast = current.current;
    if (!broadcast) return;
    current.current = undefined;
    clearTimeout(broadcast.retry);
    broadcast.peer?.close();
    if (broadcast.stream) stopCapture(broadcast.stream);
    // If it fails, the API closes the camera when its signal stops
    if (broadcast.cameraId) closeCamera(broadcast.cameraId).catch(() => {});
    setStatus("idle");
    setStream(undefined);
    setHasSound(false);
    setCameraId(undefined);
    setMessage(reason);
  };

  const connect = async () => {
    const broadcast = current.current;
    if (!broadcast?.stream) return;
    broadcast.peer?.close();
    const peer = createPublisher(broadcast.stream);
    broadcast.peer = peer;
    const isCurrent = () => current.current === broadcast && broadcast.peer === peer;

    const reconnect = () => {
      if (!isCurrent()) return;
      setStatus("reconnecting");
      clearTimeout(broadcast.retry);
      broadcast.retry = setTimeout(() => void connect(), RETRY_MS);
    };
    peer.onconnectionstatechange = () => {
      if (!isCurrent()) return;
      if (peer.connectionState === "connected") setStatus("live");
      if (peer.connectionState === "failed") reconnect();
    };

    try {
      const result = await publish(peer, (camera) =>
        openCamera(matchId, { ...camera, name: broadcast.name }),
      );
      if (!isCurrent()) {
        if (result.ok) closeCamera(result.data.id).catch(() => {});
      } else if (result.ok) {
        broadcast.cameraId = result.data.id;
        broadcast.wasAnnounced = false;
        setCameraId(result.data.id);
      } else if (broadcast.cameraId && result.status === UNREACHABLE) {
        reconnect();
      } else {
        stop(result.message);
      }
    } catch {
      // The phone has no network, so not even the action could run
      if (broadcast.cameraId) reconnect();
      else if (isCurrent()) stop("No se ha podido conectar. Comprueba tu conexión.");
    }
  };

  const start = async (name: string) => {
    if (current.current) return;
    const broadcast: Broadcast = { name };
    current.current = broadcast;
    setStatus("starting");
    setMessage(undefined);
    try {
      const captured = await startCapture();
      if (current.current !== broadcast) return stopCapture(captured);
      broadcast.stream = captured;
      setStream(captured);
      await connect();
    } catch (error) {
      if (current.current !== broadcast) return;
      stop(error instanceof CaptureError ? error.message : "No se ha podido usar la cámara.");
    }
  };

  const toggleSound = () => {
    if (!stream) return;
    setSound(stream, !hasSound);
    setHasSound(!hasSound);
  };

  // The API closes the camera at its time limit, and an administrator can do it at any moment
  const checkAnnouncement = useEffectEvent(() => {
    const broadcast = current.current;
    if (!broadcast?.cameraId) return;
    if (matchStatus === "completed" || matchStatus === "cancelled") {
      stop("El partido ha terminado y la cámara se ha cerrado.");
    } else if (cameras.some(({ id }) => id === broadcast.cameraId)) {
      broadcast.wasAnnounced = true;
    } else if (broadcast.wasAnnounced && status === "live") {
      stop("La cámara se ha cerrado: por un administrador o por llegar a las 2 horas.");
    }
  });
  useEffect(() => checkAnnouncement(), [cameras, matchStatus, cameraId]);

  const leave = useEffectEvent(() => stop());
  useEffect(() => () => leave(), []);
  useWakeLock(status !== "idle");

  return { status, message, stream, hasSound, start, stop, toggleSound };
}

/** Keeps the screen on, because a phone that locks stops its camera. */
function useWakeLock(isActive: boolean) {
  useEffect(() => {
    if (!isActive || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let isDone = false;

    const request = () => {
      if (document.hidden) return;
      navigator.wakeLock.request("screen").then(
        (granted) => {
          if (isDone) void granted.release();
          else lock = granted;
        },
        () => {}, // For example, with the battery saver on
      );
    };
    request();
    // The browser releases it when the page is hidden
    document.addEventListener("visibilitychange", request);
    return () => {
      isDone = true;
      document.removeEventListener("visibilitychange", request);
      void lock?.release();
    };
  }, [isActive]);
}

import { browserRequest } from "@/lib/api/browser";
import { isApiError } from "@/lib/api/error";

import { CONNECTION_SETTINGS } from "./connection";

/** The API gives the place to somebody else after 50 seconds without news. */
const KEEP_INTERVAL_MS = 20_000;
const RETRY_MS = 5_000;

export type ViewerStatus = "connecting" | "playing" | "full" | "exhausted";

interface ViewerEvents {
  onStream: (stream: MediaStream) => void;
  onStatus: (status: ViewerStatus) => void;
}

/** Limits that waiting a few seconds does not change. */
const FINAL_STATUS: Record<string, ViewerStatus> = {
  too_many_viewers: "full",
  video_quota: "exhausted",
};

/** Watches a camera, and connects again after a cut, until the returned function is called. */
export function watchCamera(cameraId: number, { onStream, onStatus }: ViewerEvents): () => void {
  let stopped = false;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let disconnect = () => {};

  const reconnect = () => {
    disconnect();
    if (stopped) return;
    clearTimeout(retry);
    retry = setTimeout(connect, RETRY_MS);
  };

  const connect = async () => {
    onStatus("connecting");
    const peer = new RTCPeerConnection(CONNECTION_SETTINGS);
    let viewerId: string | undefined;
    let keep: ReturnType<typeof setInterval> | undefined;
    let isClosed = false;

    disconnect = () => {
      if (isClosed) return;
      isClosed = true;
      clearInterval(keep);
      peer.close();
      if (viewerId) leave(viewerId);
    };
    // The video server does not say that both tracks belong together
    const stream = new MediaStream();
    peer.ontrack = ({ track }) => {
      stream.addTrack(track);
      onStream(stream);
    };
    peer.onconnectionstatechange = () => {
      if (peer.connectionState === "connected") onStatus("playing");
      if (peer.connectionState === "failed") reconnect();
    };

    try {
      const viewer = await browserRequest<{ id: string; offer: string }>(
        `/cameras/${cameraId}/viewers`,
        { method: "POST" },
      );
      if (isClosed) return leave(viewer.id);
      viewerId = viewer.id;

      await peer.setRemoteDescription({ type: "offer", sdp: viewer.offer });
      await peer.setLocalDescription();
      await browserRequest(`/viewers/${viewerId}/answer`, {
        method: "PUT",
        body: { answer: peer.localDescription?.sdp },
      });
      if (isClosed) return;
      keep = setInterval(() => {
        browserRequest(`/viewers/${viewerId}`, { method: "PUT" }).catch((error: unknown) => {
          // The API restarted, so it does not know this viewer
          if (isApiError(error, 404) && !isClosed) reconnect();
        });
      }, KEEP_INTERVAL_MS);
    } catch (error) {
      if (isClosed) return;
      const status = isApiError(error) && FINAL_STATUS[error.body.reason ?? ""];
      if (!status) return reconnect();
      disconnect();
      onStatus(status);
    }
  };

  void connect();
  return () => {
    stopped = true;
    clearTimeout(retry);
    disconnect();
  };
}

/** Frees the place. If it fails, the API does it by itself later. */
function leave(viewerId: string) {
  browserRequest(`/viewers/${viewerId}`, { method: "DELETE", keepalive: true }).catch(() => {});
}

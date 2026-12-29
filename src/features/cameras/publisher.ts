import type { Loaded } from "@/features/admin/action-result";

import type { OpenedCamera } from "./actions";
import { CONNECTION_SETTINGS } from "./connection";

const MAX_VIDEO_BITRATE = 2_000_000;

type Open = (camera: {
  offer: string;
  video_track: string;
  audio_track: string;
}) => Promise<Loaded<OpenedCamera>>;

/** Prepares the connection that sends a stream. */
export function createPublisher(stream: MediaStream): RTCPeerConnection {
  const peer = new RTCPeerConnection(CONNECTION_SETTINGS);
  for (const track of stream.getTracks()) {
    peer.addTransceiver(track, {
      direction: "sendonly",
      sendEncodings: track.kind === "video" ? [{ maxBitrate: MAX_VIDEO_BITRATE }] : undefined,
    });
  }
  return peer;
}

/** Connects it to the camera that `open` creates in the API. */
export async function publish(peer: RTCPeerConnection, open: Open): Promise<Loaded<OpenedCamera>> {
  await peer.setLocalDescription();
  const trackId = (kind: string) =>
    peer.getTransceivers().find(({ sender }) => sender.track?.kind === kind)?.mid ?? "";

  const result = await open({
    offer: peer.localDescription?.sdp ?? "",
    video_track: trackId("video"),
    audio_track: trackId("audio"),
  });
  if (result.ok && peer.signalingState !== "closed") {
    await peer.setRemoteDescription({ type: "answer", sdp: result.data.answer });
  }
  return result;
}

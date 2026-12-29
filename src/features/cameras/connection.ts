/** Settings of the WebRTC connections. The STUN server tells each device its public address. */
export const CONNECTION_SETTINGS: RTCConfiguration = {
  bundlePolicy: "max-bundle",
  iceServers: [{ urls: "stun:stun.cloudflare.com:3478" }],
};

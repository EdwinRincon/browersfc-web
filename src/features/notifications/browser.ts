/** Web Push in the browser of the visitor. */

const WORKER_URL = "/sw.js";

export type AlertsState = "on" | "off" | "blocked" | "needs-install" | "unsupported";

function isAppleMobile(): boolean {
  // The iPad says it is a Mac, but no Mac has a touch screen
  return (
    /iPhone|iPad/.test(navigator.userAgent) ||
    (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1)
  );
}

function isSupported(): boolean {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

async function currentSubscription(): Promise<PushSubscription | null> {
  const registration = await navigator.serviceWorker.getRegistration(WORKER_URL);
  return (await registration?.pushManager.getSubscription()) ?? null;
}

function usesKey(subscription: PushSubscription, publicKey: string): boolean {
  const key = subscription.options.applicationServerKey;
  if (!key) return false;
  const encoded = btoa(String.fromCharCode(...new Uint8Array(key)));
  return encoded.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "") === publicKey;
}

export async function getAlertsState(publicKey: string): Promise<AlertsState> {
  // On the iPhone, only the websites added to the home screen have notifications
  if (!isSupported()) return isAppleMobile() ? "needs-install" : "unsupported";
  if (Notification.permission === "denied") return "blocked";

  const subscription = await currentSubscription();
  return subscription && usesKey(subscription, publicKey) ? "on" : "off";
}

/** Asks for permission and subscribes. Returns `null` when the visitor does not give it. */
export async function createSubscription(publicKey: string): Promise<PushSubscription | null> {
  if ((await Notification.requestPermission()) !== "granted") return null;

  await navigator.serviceWorker.register(WORKER_URL);
  const { pushManager } = await navigator.serviceWorker.ready;
  // One made with another key would make the browser reject the new one
  await (await pushManager.getSubscription())?.unsubscribe();
  return pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey });
}

/** Cancels the subscription and returns its endpoint, for the API to forget it. */
export async function removeSubscription(): Promise<string | null> {
  const subscription = await currentSubscription();
  await subscription?.unsubscribe();
  return subscription?.endpoint ?? null;
}

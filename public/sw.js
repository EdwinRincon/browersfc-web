/** Service worker of the notifications. It does not store pages nor handle requests. */

const LIVE_PAGE = "/live";

function describe({ kind, home_team, away_team, home_goals, away_goals, scorer }) {
  const teams = `${home_team} - ${away_team}`;
  const score = `${home_team} ${home_goals} - ${away_goals} ${away_team}`;
  switch (kind) {
    case "welcome":
      return ["Avisos activados", "Te avisaremos del inicio, los goles y el final."];
    case "start":
      return ["Empieza el partido", teams];
    case "goal":
      return ["¡Gol!", scorer ? `${score}. Marca ${scorer}.` : score];
    case "correction":
      return ["Marcador corregido", score];
    case "end":
      return ["Final del partido", score];
    default:
      return ["Browers FC", "Hay novedades en el partido."];
  }
}

self.addEventListener("push", (event) => {
  const notice = event.data.json();
  const [title, body] = describe(notice);
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: "/icons/icon-192x192.png",
      // Each notification of a match replaces the previous one, and still makes a sound
      tag: `match-${notice.match_id ?? "none"}`,
      renotify: true,
    }),
  );
});

async function openLivePage() {
  const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  const open = windows.find(({ url }) => new URL(url).pathname === LIVE_PAGE);
  await (open ? open.focus() : self.clients.openWindow(LIVE_PAGE));
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(openLivePage());
});

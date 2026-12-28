import "server-only";

export const CLUB = {
  name: "Browers FC",
  email: "info@browersfc.com",
  twitter: { handle: "@BrowersFC", url: "https://twitter.com/BrowersFC" },
  instagram: { handle: "@browers_fc", url: "https://instagram.com/browers_fc" },
} as const;

/**
 * ID of the club's own team in the API. When set, public pages show only its matches;
 * otherwise they show every match in the league.
 */
export function getClubTeamId(): number | null {
  const id = Number(process.env.CLUB_TEAM_ID);
  return Number.isInteger(id) && id > 0 ? id : null;
}

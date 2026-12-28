import { describe, expect, it } from "vitest";

import { EMPTY_LINE } from "./lineups/player-line";
import { matchPlayersSchema } from "./lineups/schema";
import { matchSchema } from "./matches/schema";
import { playerSchema } from "./players/schema";
import { seasonSchema } from "./seasons/schema";
import { squadMemberSchema } from "./squads/schema";
import { teamSchema } from "./teams/schema";
import { userSchema } from "./users/schema";

/** The schemas receive the text of the form controls and produce the payload of the API. */
describe("form schemas", () => {
  const match = {
    status: "scheduled",
    kickoff: "2026-07-15T18:30",
    location: " Aluche ",
    season_id: "1",
    home_team_id: "2",
    away_team_id: "3",
    home_goals: "0",
    away_goals: "0",
    updated_at: "",
  };

  it("converts a match into the API payload", () => {
    const payload = JSON.parse(JSON.stringify(matchSchema.parse(match)));
    expect(payload).toEqual({
      status: "scheduled",
      kickoff: "2026-07-15T16:30:00.000Z",
      location: "Aluche",
      season_id: 1,
      home_team_id: 2,
      away_team_id: 3,
      home_goals: 0,
      away_goals: 0,
    });
  });

  it("rejects a team playing against itself", () => {
    const result = matchSchema.safeParse({ ...match, away_team_id: "2" });
    expect(result.error?.issues[0]?.path).toEqual(["away_team_id"]);
  });

  it("rejects missing references and numbers", () => {
    const result = matchSchema.safeParse({ ...match, season_id: "", home_goals: "" });
    expect(result.error?.issues.map((issue) => issue.path[0]).sort()).toEqual([
      "home_goals",
      "season_id",
    ]);
  });

  it("requires a season to end after it starts", () => {
    const season = { year: "2026", start_date: "2026-08-01", end_date: "2026-08-01" };
    expect(seasonSchema.safeParse(season).success).toBe(false);
    expect(seasonSchema.safeParse({ ...season, end_date: "2027-05-31" }).success).toBe(true);
  });

  it("only needs the name of a rival", () => {
    const rival = { full_name: "Real Montaña", short_name: "", shield: "", is_club: false };
    expect(teamSchema.parse(rival)).toEqual(rival);
    expect(teamSchema.safeParse({ ...rival, full_name: " " }).success).toBe(false);
    expect(teamSchema.safeParse({ ...rival, short_name: "MONTAN" }).success).toBe(false);
    expect(teamSchema.safeParse({ ...rival, shield: "javascript:alert(1)" }).success).toBe(false);
  });

  it("accepts a match without a location", () => {
    expect(matchSchema.parse({ ...match, location: " " }).location).toBe("");
  });

  it("validates the country codes of a player", () => {
    const player = {
      nick_name: "Edu",
      position: "del",
      foot: "R",
      birth_date: "",
      height: "180",
      country_iso2: "es",
      secondary_country_iso2: "",
      injured: false,
      career_summary: "",
    };
    expect(playerSchema.parse(player).country_iso2).toBe("ES");
    expect(playerSchema.safeParse({ ...player, country_iso2: "zz1" }).success).toBe(false);
    expect(playerSchema.parse(player).birth_date).toBeNull();
    expect(playerSchema.parse({ ...player, birth_date: "2000-02-29" }).birth_date).toBe(
      "2000-02-29T00:00:00Z",
    );
    expect(playerSchema.safeParse({ ...player, birth_date: "2200-01-01" }).success).toBe(false);
  });

  it("accepts a squad member without a number", () => {
    const member = { player_id: "1", season_id: "3", squad_number: "" };
    expect(squadMemberSchema.parse(member).squad_number).toBeNull();
    expect(squadMemberSchema.safeParse({ ...member, squad_number: "100" }).success).toBe(false);
  });

  it("checks the players of a match", () => {
    const player = (player_id: number, starting = true) => ({
      ...EMPTY_LINE,
      player_id,
      position: "del" as const,
      starting,
    });
    const isValid = (players: ReturnType<typeof player>[], mvp: number | null = null) =>
      matchPlayersSchema.safeParse({
        players,
        mvp_player_id: mvp,
        updated_at: "2026-05-10T12:00:00.123456Z",
      }).success;
    const seven = [1, 2, 3, 4, 5, 6, 7].map((id) => player(id));

    expect(isValid([])).toBe(true);
    expect(isValid([...seven, player(8, false)], 8)).toBe(true);
    expect(isValid([...seven, player(8)])).toBe(false);
    expect(isValid([player(1), player(1, false)])).toBe(false);
    expect(isValid([player(1)], 2)).toBe(false);
  });

  it("accepts a new user without the optional fields", () => {
    const user = {
      username: "ana@example.com",
      name: "Ana",
      last_name: "Pérez",
      role_id: "2",
      birthdate: "",
      img_profile: "",
      img_banner: "",
    };
    expect(userSchema.safeParse(user).success).toBe(true);
  });

  it("sends the cleared optional fields, so that the API removes their value", () => {
    const user = userSchema.parse({
      username: "ana@example.com",
      name: "Ana",
      last_name: "Pérez",
      role_id: "2",
      birthdate: "",
      img_profile: "",
      img_banner: "https://example.com/banner.png",
    });
    expect(user).toMatchObject({
      birthdate: null,
      img_profile: "",
      img_banner: "https://example.com/banner.png",
    });
  });
});

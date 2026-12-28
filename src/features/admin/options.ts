import "server-only";

import { cache } from "react";

import { matchLabel } from "@/features/matches/label";
import { matchesResource } from "@/features/matches/resource";
import { playersResource } from "@/features/players/resource";
import { seasonsResource } from "@/features/seasons/resource";
import { teamsResource } from "@/features/teams/resource";
import { rolesResource } from "@/features/users/resource";
import { formatDate } from "@/lib/dates";
import { ROLE_LABELS, seasonLabel } from "@/lib/labels";

import type { SelectOption } from "./form-fields";

/** Options of the selects that reference other entities, loaded once per request. */

export const getSeasons = cache(() => seasonsResource.listAll({ sort: "year", order: "desc" }));

export const getSeasonOptions = cache(async (): Promise<SelectOption[]> => {
  const seasons = await getSeasons();
  return seasons.map(({ id, year, is_current }) => ({
    value: String(id),
    label: is_current ? `${seasonLabel(year)} (actual)` : seasonLabel(year),
  }));
});

export const getTeamOptions = cache(async (): Promise<SelectOption[]> => {
  const teams = await teamsResource.listAll({ sort: "full_name", order: "asc" });
  return teams.map((team) => ({ value: String(team.id), label: team.full_name }));
});

export const getPlayerOptions = cache(async (): Promise<SelectOption[]> => {
  const players = await playersResource.listAll({ sort: "nick_name", order: "asc" });
  return players.map((player) => ({ value: String(player.id), label: player.nick_name }));
});

export const getMatchOptions = cache(async (): Promise<SelectOption[]> => {
  const matches = await matchesResource.listAll({ sort: "kickoff", order: "desc" });
  return matches.map((match) => ({
    value: String(match.id),
    label: `${matchLabel(match)} · ${formatDate(match.kickoff)}`,
  }));
});

export const getRoleOptions = cache(async (): Promise<SelectOption[]> => {
  const roles = await rolesResource.listAll({ sort: "name", order: "asc" });
  return roles.flatMap(({ id, name }) => {
    const label = ROLE_LABELS[name];
    return label ? [{ value: String(id), label }] : [];
  });
});

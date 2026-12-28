import "server-only";

import type { SelectOption } from "./form-fields";
import { pickSeason, type ListFilters, type SearchParams } from "./list-params";
import { getSeasonOptions, getSeasons, getTeamOptions } from "./options";

/** Reads the season in the URL. The lists start in the current season. */
export async function getSeasonFilter(searchParams: Promise<SearchParams>): Promise<ListFilters> {
  const [{ season }, seasons] = await Promise.all([searchParams, getSeasons()]);
  return { season: pickSeason(seasons, season)?.id };
}

/** Reads the season and the team in the URL. Without a team, the list holds all of them. */
export async function getSeasonAndTeamFilter(
  searchParams: Promise<SearchParams>,
): Promise<ListFilters> {
  const [{ team }, filters, teams] = await Promise.all([
    searchParams,
    getSeasonFilter(searchParams),
    getTeamOptions(),
  ]);
  const selected = teams.find((option) => option.value === team);
  return { ...filters, team: selected && Number(selected.value) };
}

/** Options of the filters, and of the selects of a form. */
export async function getSeasonAndTeamOptions(): Promise<{
  seasons: SelectOption[];
  teams: SelectOption[];
}> {
  const [seasons, teams] = await Promise.all([getSeasonOptions(), getTeamOptions()]);
  return { seasons, teams };
}

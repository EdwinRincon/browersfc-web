import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { getPublic, getPublicList, PUBLIC_DATA_TAG } from "@/lib/api/public";
import type { Match, Season, Team } from "@/types/api";

import { buildSchedule, headline, type Schedule } from "./schedule";

const MATCH_LIMIT = 100;

/** Matches of the current season of the club, or of the whole league until a team is marked as it. */
async function getClubMatches(): Promise<Match[]> {
  const [club, season] = await Promise.all([
    getPublic<Team>("/club"),
    getPublic<Season>("/seasons/current"),
  ]);
  return getPublicList<Match>("/matches", {
    team_id: club?.id,
    season_id: season?.id,
    page: 0,
    pageSize: MATCH_LIMIT,
    sort: "kickoff",
    order: "desc",
  });
}

/** Everything here depends on the current time, so it is cached together. */
export async function getSchedule(): Promise<Schedule<Match> & { headline: string }> {
  "use cache";
  cacheLife("publicData");
  cacheTag(PUBLIC_DATA_TAG);

  const now = new Date();
  const schedule = buildSchedule(await getClubMatches(), now);
  return { ...schedule, headline: headline(schedule.featured, now) };
}

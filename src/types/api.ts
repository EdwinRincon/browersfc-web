/** Types of the browersfc-rest-api responses (see `api/dto` in that repository). */

export const PLAYER_POSITIONS = [
  "por",
  "ceni",
  "cenm",
  "cend",
  "lati",
  "med",
  "latd",
  "del",
  "deli",
  "deld",
] as const;
export type PlayerPosition = (typeof PLAYER_POSITIONS)[number];

export const MATCH_STATUSES = [
  "scheduled",
  "in_progress",
  "completed",
  "postponed",
  "cancelled",
] as const;
export type MatchStatus = (typeof MATCH_STATUSES)[number];

export const PLAYER_FEET = ["L", "R"] as const;
export type PlayerFoot = (typeof PLAYER_FEET)[number];

export interface Paginated<T> {
  items: T[];
  total_count: number;
}

interface Timestamps {
  created_at: string;
  updated_at: string;
}

export interface SeasonShort {
  id: number;
  year: number;
}

export interface Season extends SeasonShort, Timestamps {
  start_date: string;
  end_date: string;
  is_current: boolean;
}

export interface TeamShort {
  id: number;
  full_name: string;
  short_name: string;
}

export interface Team extends TeamShort, Timestamps {
  primary_color: string;
  secondary_color: string;
  shield: string;
  next_match_id?: number;
  next_match?: MatchShort;
}

export interface PlayerShort {
  id: number;
  nick_name: string;
  position: PlayerPosition;
}

/** What visitors can see of a player. */
export interface PublicPlayer extends PlayerShort {
  height: number;
  country_iso2: string;
  secondary_country_iso2?: string;
  foot: PlayerFoot;
  squad_number: number;
  rating: number;
  matches: number;
  y_cards: number;
  r_cards: number;
  goals: number;
  assists: number;
  saves: number;
  career_summary?: string;
  mvp_count: number;
}

export interface Player extends PublicPlayer, Timestamps {
  age: number;
  injured: boolean;
}

export interface MatchShort {
  id: number;
  status: MatchStatus;
  kickoff: string;
  location: string;
  home_goals: number;
  away_goals: number;
}

export interface Match extends MatchShort, Timestamps {
  home_team: TeamShort;
  away_team: TeamShort;
  season: SeasonShort;
  mvp_player?: PlayerShort;
}

export interface Lineup extends Timestamps {
  id: number;
  position: PlayerPosition;
  player_id: number;
  player: PlayerShort;
  match_id: number;
  match: MatchShort;
  starting: boolean;
}

export interface PlayerStat extends Timestamps {
  id: number;
  player_id: number;
  match_id: number;
  season_id: number;
  team_id?: number;
  goals: number;
  assists: number;
  saves: number;
  yellow_cards: number;
  red_cards: number;
  rating: number;
  starting: boolean;
  minutes_played: number;
  is_mvp: boolean;
  position?: PlayerPosition;
  player: PlayerShort;
  match: MatchShort;
  season: SeasonShort;
  team?: TeamShort;
}

export interface PlayerTeam extends Timestamps {
  id: number;
  player_id: number;
  team_id: number;
  season_id: number;
  start_date: string;
  end_date?: string;
  player: PlayerShort;
  team: TeamShort;
  season: SeasonShort;
}

export interface TeamStats extends Timestamps {
  id: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  points: number;
  rank: number;
  season_id: number;
  team_id: number;
  team?: TeamShort;
  season?: SeasonShort;
}

export interface Article extends Timestamps {
  id: number;
  title: string;
  content: string;
  img_banner?: string;
  date: string;
  season: SeasonShort;
}

export interface RoleShort {
  id: number;
  name: string;
}

export interface User extends Timestamps {
  id: string;
  name: string;
  last_name: string;
  username: string;
  birthdate?: string;
  img_profile?: string;
  img_banner?: string;
  role: RoleShort;
  /** Whether the user has used an invitation and can log in. */
  has_passkey: boolean;
}

export interface Passkey {
  id: string;
  name: string;
  created_at: string;
  last_used_at?: string;
}

export interface Invitation {
  url: string;
  expires_at: string;
}

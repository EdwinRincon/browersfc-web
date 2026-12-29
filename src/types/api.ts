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
  /** Empty when the team has none. */
  short_name: string;
  /** Whether it is the team of the club that owns the website. */
  is_club: boolean;
}

export interface Team extends TeamShort, Timestamps {
  shield: string;
}

export interface PlayerShort {
  id: number;
  nick_name: string;
  position: PlayerPosition;
}

interface PlayerProfile extends PlayerShort {
  height: number;
  country_iso2: string;
  secondary_country_iso2?: string;
  foot: PlayerFoot;
  career_summary?: string;
}

/** Sums of the matches of a player, calculated by the API. */
export interface PlayerTotals {
  matches: number;
  starts: number;
  goals: number;
  assists: number;
  saves: number;
  yellow_cards: number;
  red_cards: number;
  mvp_count: number;
  /** Average, or `null` without rated matches. */
  rating: number | null;
}

/** What visitors can see of a player. */
export interface PublicPlayer extends PlayerProfile, PlayerTotals {
  /** Number in the current season. */
  squad_number: number | null;
}

export interface Player extends PlayerProfile, Timestamps {
  birth_date: string | null;
  injured: boolean;
}

/** Totals of a player in one season. */
export interface PlayerSeasonStats extends PlayerTotals {
  player: PlayerShort;
  squad_number: number | null;
}

export interface MatchShort {
  id: number;
  status: MatchStatus;
  kickoff: string;
  /** Empty when it is not known. */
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

/** A player of the club in the lineup of a match, with what the player did in it. */
export interface MatchPlayer {
  player: PlayerShort;
  position: PlayerPosition;
  starting: boolean;
  goals: number;
  assists: number;
  saves: number;
  yellow_cards: number;
  red_cards: number;
  rating: number | null;
}

/** A player in the squad of the club in a season. */
export interface SquadMember extends Timestamps {
  id: number;
  squad_number: number | null;
  player: PlayerShort;
  season: SeasonShort;
}

export interface Standing {
  rank: number;
  team: TeamShort;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  points: number;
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

/** Goal noted while the match was in play. */
export interface Goal {
  id: number;
  /** The team that gets the goal. */
  team_id: number;
  /** Only for the players of the club. */
  player?: PlayerShort;
  scored_at: string;
}

/** Open camera of a match. */
export interface Camera {
  id: number;
  name: string;
}

/** State of a match, which the API sends whenever it changes. */
export interface LiveMatch {
  status: MatchStatus;
  home_goals: number;
  away_goals: number;
  goals: Goal[];
  cameras: Camera[];
}

/** How much the visitors can write in the chat. */
export type ChatMode = "open" | "slow" | "closed";

export interface ChatMessage {
  id: number;
  nickname: string;
  text: string;
  sent_at: string;
}

export interface ChatChange {
  /** The messages replace the ones on the screen. */
  reset: boolean;
  messages: ChatMessage[];
  /** IDs of the messages to remove. */
  deleted: number[];
  mode: ChatMode;
}

export type SearchParams = Record<string, string | string[] | undefined>;

export type SortOrder = "asc" | "desc";

/** IDs that narrow a list down. */
export interface ListFilters {
  season?: number;
  team?: number;
}

export interface ListParams {
  /** One-based, as shown in the URL. */
  page: number;
  sort: string;
  order: SortOrder;
  filters?: ListFilters;
}

export interface Sorting {
  /** Fields the API can sort this resource by. It answers with an error for any other. */
  keys: readonly string[];
  sort: string;
  order: SortOrder;
}

export const PAGE_SIZE = 10;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Reads the list state from the URL and falls back to the defaults for invalid values. */
export function parseListParams(searchParams: SearchParams, defaults: Sorting): ListParams {
  const page = Number(first(searchParams.page));
  const sort = first(searchParams.sort);
  const order = first(searchParams.order);
  const hasValidSort = sort !== undefined && defaults.keys.includes(sort);

  return {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    sort: hasValidSort ? sort : defaults.sort,
    order: hasValidSort && (order === "asc" || order === "desc") ? order : defaults.order,
  };
}

/** Picks the season in the URL or, without a valid one, the current season or the newest. */
export function pickSeason<T extends { id: number; year: number; is_current: boolean }>(
  seasons: readonly T[],
  requested: SearchParams[string],
): T | undefined {
  return (
    seasons.find((season) => String(season.id) === first(requested)) ??
    seasons.find((season) => season.is_current) ??
    seasons.toSorted((a, b) => b.year - a.year)[0]
  );
}

/** Address of a list in the given state. */
export function listQuery({ filters, page, sort, order }: ListParams): string {
  const search = new URLSearchParams();
  for (const [key, id] of Object.entries(filters ?? {})) {
    if (id !== undefined) search.set(key, String(id));
  }
  search.set("page", String(page));
  search.set("sort", sort);
  search.set("order", order);
  return `?${search}`;
}

export function nextSortOrder(params: ListParams, key: string): SortOrder {
  return params.sort === key && params.order === "asc" ? "desc" : "asc";
}

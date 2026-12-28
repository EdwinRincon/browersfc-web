type SearchParams = Record<string, string | string[] | undefined>;

export type SortOrder = "asc" | "desc";

export interface ListParams {
  /** One-based, as shown in the URL. */
  page: number;
  sort: string;
  order: SortOrder;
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

export function nextSortOrder(params: ListParams, key: string): SortOrder {
  return params.sort === key && params.order === "asc" ? "desc" : "asc";
}

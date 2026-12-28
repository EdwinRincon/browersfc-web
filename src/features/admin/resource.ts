import "server-only";

import { normalizePage } from "@/lib/api/client";
import { authenticatedRequest } from "@/lib/auth/session";
import type { Paginated } from "@/types/api";

import type { EntityId } from "./action-result";
import { PAGE_SIZE, type ListParams } from "./list-params";

/** The largest page that every endpoint of the API accepts. */
const MAX_PAGE_SIZE = 100;

export interface AdminResource<TEntity, TPayload> {
  list(params: ListParams, pageSize?: number): Promise<Paginated<TEntity>>;
  listAll(params: Omit<ListParams, "page">): Promise<TEntity[]>;
  create(payload: TPayload): Promise<void>;
  update(id: EntityId, payload: Partial<TPayload>): Promise<void>;
  remove(id: EntityId): Promise<void>;
}

interface ResourceOptions {
  /** Defaults to `/{name}`; writes always go to `/admin/{name}`. */
  listPath?: string;
}

/** Reads one page of a list of the API as the current user. */
export async function fetchPage<TEntity>(
  path: string,
  { page, sort, order, filters }: ListParams,
  pageSize = PAGE_SIZE,
): Promise<Paginated<TEntity>> {
  return normalizePage(
    await authenticatedRequest<{ items: TEntity[] | null; total_count: number }>(path, {
      query: {
        page: page - 1,
        pageSize,
        sort,
        order,
        season_id: filters?.season,
        team_id: filters?.team,
      },
    }),
  );
}

/** Creates the data access object of an API resource, acting as the current user. */
export function createAdminResource<TEntity, TPayload>(
  name: string,
  { listPath = `/${name}` }: ResourceOptions = {},
): AdminResource<TEntity, TPayload> {
  const adminPath = `/admin/${name}`;
  const entityPath = (id: EntityId) => `${adminPath}/${encodeURIComponent(id)}`;

  const list: AdminResource<TEntity, TPayload>["list"] = (params, pageSize) =>
    fetchPage(listPath, params, pageSize);

  return {
    list,
    async listAll(params) {
      const firstPage = await list({ ...params, page: 1 }, MAX_PAGE_SIZE);
      const pageCount = Math.ceil(firstPage.total_count / MAX_PAGE_SIZE);
      const otherPages = await Promise.all(
        Array.from({ length: Math.max(pageCount - 1, 0) }, (_, index) =>
          list({ ...params, page: index + 2 }, MAX_PAGE_SIZE),
        ),
      );
      return [firstPage, ...otherPages].flatMap((page) => page.items);
    },
    create: (payload) => authenticatedRequest(adminPath, { method: "POST", body: payload }),
    update: (id, payload) => authenticatedRequest(entityPath(id), { method: "PUT", body: payload }),
    remove: (id) => authenticatedRequest(entityPath(id), { method: "DELETE" }),
  };
}

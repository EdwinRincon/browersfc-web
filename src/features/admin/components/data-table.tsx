import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Paginated } from "@/types/api";

import type { EntityId } from "../action-result";
import { listQuery, nextSortOrder, PAGE_SIZE, type ListParams } from "../list-params";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  /** Field the API sorts by. Without it, the column is not sortable. */
  sortKey?: string;
}

interface DataTableProps<T> {
  /** Describes the table to screen readers. */
  caption: string;
  columns: readonly Column<T>[];
  data: Paginated<T>;
  params: ListParams;
  /** Buttons of each row. Without them, the table is read-only. */
  rowActions?: (row: T) => ReactNode;
}

function listHref(params: ListParams): Route {
  return listQuery(params) as Route;
}

function SortableHeader({
  sortKey,
  params,
  children,
}: {
  sortKey: string;
  params: ListParams;
  children: ReactNode;
}) {
  const isActive = params.sort === sortKey;
  const ActiveIcon = params.order === "asc" ? ArrowUpIcon : ArrowDownIcon;
  const Icon = isActive ? ActiveIcon : ChevronsUpDownIcon;

  return (
    <Link
      href={listHref({
        ...params,
        page: 1,
        sort: sortKey,
        order: nextSortOrder(params, sortKey),
      })}
      className="inline-flex items-center gap-1 hover:underline"
    >
      {children}
      <Icon aria-hidden className="size-3.5 opacity-60" />
    </Link>
  );
}

function ariaSort(column: { sortKey?: string }, params: ListParams) {
  if (!column.sortKey) return undefined;
  if (column.sortKey !== params.sort) return "none";
  return params.order === "asc" ? "ascending" : "descending";
}

/** Server-rendered table. The URL holds its page and sorting. */
export function DataTable<T extends { id: EntityId }>({
  caption,
  columns,
  data,
  params,
  rowActions,
}: DataTableProps<T>) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border bg-card">
        <Table>
          <TableCaption className="sr-only">{caption}</TableCaption>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.header} aria-sort={ariaSort(column, params)}>
                  {column.sortKey ? (
                    <SortableHeader sortKey={column.sortKey} params={params}>
                      {column.header}
                    </SortableHeader>
                  ) : (
                    column.header
                  )}
                </TableHead>
              ))}
              {rowActions && (
                <TableHead>
                  <span className="sr-only">Acciones</span>
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.map((row) => (
              <TableRow key={row.id}>
                {columns.map((column) => (
                  <TableCell key={column.header}>{column.cell(row)}</TableCell>
                ))}
                {rowActions && (
                  <TableCell>
                    <div className="flex justify-end gap-1">{rowActions(row)}</div>
                  </TableCell>
                )}
              </TableRow>
            ))}
            {data.items.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (rowActions ? 1 : 0)}
                  className="h-32 text-center text-muted-foreground"
                >
                  No hay registros.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <TablePagination params={params} totalCount={data.total_count} />
    </div>
  );
}

function TablePagination({ params, totalCount }: { params: ListParams; totalCount: number }) {
  const pageCount = Math.max(Math.ceil(totalCount / PAGE_SIZE), 1);

  return (
    <nav aria-label="Paginación" className="flex items-center justify-between gap-4 text-sm">
      <p className="text-muted-foreground">
        {totalCount} {totalCount === 1 ? "registro" : "registros"} · Página {params.page} de{" "}
        {pageCount}
      </p>
      <div className="flex gap-2">
        <PageButton params={params} page={params.page - 1} pageCount={pageCount}>
          Anterior
        </PageButton>
        <PageButton params={params} page={params.page + 1} pageCount={pageCount}>
          Siguiente
        </PageButton>
      </div>
    </nav>
  );
}

function PageButton({
  params,
  page,
  pageCount,
  children,
}: {
  params: ListParams;
  page: number;
  pageCount: number;
  children: ReactNode;
}) {
  if (page < 1 || page > pageCount) {
    return (
      <Button variant="outline" size="sm" disabled>
        {children}
      </Button>
    );
  }
  return (
    <Button
      variant="outline"
      size="sm"
      nativeButton={false}
      render={<Link href={listHref({ ...params, page })} />}
    >
      {children}
    </Button>
  );
}

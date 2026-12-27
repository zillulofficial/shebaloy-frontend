"use client";

import { useChanged } from "@/src/components/motion/StaffMotion";
import { ErrorState, EmptyState, LoadingRows } from "@/src/components/shared/States";
import { cn } from "@/lib/utils";
import type { Page } from "@/src/types/common.types";
import { TablePagination } from "./TablePagination";

export type Column<T> = { header: string; cell: (row: T) => React.ReactNode; className?: string };
type Query<T> = { data: Page<T> | undefined; error: unknown; isPending: boolean; isPlaceholderData?: boolean; refetch: () => unknown };
type Props<T> = {
  query: Query<T>;
  columns: Column<T>[];
  /** Buttons at the end of each row. */
  actions?: (row: T) => React.ReactNode;
  empty: { title: string; text?: string };
  onPage: (page: number) => void;
};

/** Lights up for a second when what it shows has changed, and stays quiet otherwise. */
function Row({ as: Tag, data, ...props }: { as: "tr" | "li"; data: unknown; className: string; children: React.ReactNode }) {
  return <Tag data-changed={useChanged(JSON.stringify(data))} {...props} />;
}

/** A table on wide screens. On a phone each row becomes a card, so nothing scrolls sideways. */
export function DataTable<T extends { _id: string }>({ query, columns, actions, empty, onPage }: Props<T>) {
  if (query.isPending) return <LoadingRows rows={6} />;
  if (!query.data) return <ErrorState error={query.error} retry={() => void query.refetch()} />;
  const { items, total, page, pages } = query.data;
  if (!items.length) return <EmptyState {...empty} />;
  const [first, ...rest] = columns;

  return (
    <div className={cn("transition-opacity", query.isPlaceholderData && "opacity-60")}>
      <table className="-mx-3 hidden w-[calc(100%+1.5rem)] text-left text-sm lg:table">
        <thead>
          <tr className="text-muted-foreground">
            {columns.map((c) => (
              <th key={c.header} scope="col" className={cn("sticky top-16 z-10 border-b bg-card px-3 py-2.5 font-medium", c.className)}>
                {c.header}
              </th>
            ))}
            {actions && <th scope="col" className="sticky top-16 z-10 border-b bg-card"><span className="sr-only">Actions</span></th>}
          </tr>
        </thead>
        <tbody className="divide-y">
          {items.map((row) => (
            <Row as="tr" data={row} key={row._id} className="transition-colors duration-quick hover:bg-secondary/70">
              {columns.map((c) => (
                <td key={c.header} className={cn("max-w-72 px-3 py-4", c.className)}>
                  {c.cell(row)}
                </td>
              ))}
              {actions && <td className="px-3 py-4"><div className="flex justify-end gap-2">{actions(row)}</div></td>}
            </Row>
          ))}
        </tbody>
      </table>
      <ul className="space-y-3 lg:hidden">
        {items.map((row) => (
          <Row as="li" data={row} key={row._id} className="rounded-xl bg-background p-4">
            {first?.cell(row)}
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              {rest.map((c) => (
                <div key={c.header} className="min-w-0">
                  <dt className="text-muted-foreground">{c.header}</dt>
                  <dd className="break-words">{c.cell(row)}</dd>
                </div>
              ))}
            </dl>
            {actions && <div className="mt-4 flex flex-wrap gap-2 empty:hidden">{actions(row)}</div>}
          </Row>
        ))}
      </ul>
      <TablePagination page={page} pages={pages} total={total} onPage={onPage} />
    </div>
  );
}

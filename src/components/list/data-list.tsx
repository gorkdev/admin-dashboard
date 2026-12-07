"use client";

import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import type { useInfiniteList } from "./use-infinite-list";

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
  align?: "right";
  hideBelow?: "lg" | "xl";
};

export type ListLabels = { empty: string; emptyHint: string; clear: string; retry: string; failed: string };

/**
 * Paged list: a table from md up, cards below. Rows open their record.
 * The next page loads by itself near the end; skeleton rows match real rows.
 */
export type ListState<T> = ReturnType<typeof useInfiniteList<T>>;

export function DataList<T>({
  list,
  columns,
  card,
  rowKey,
  rowLabel,
  rowHref,
  onOpen,
  labels,
  onClear,
}: {
  list: ListState<T>;
  columns: Column<T>[];
  card: (row: T) => ReactNode;
  rowKey: (row: T) => string;
  rowLabel: (row: T) => string;
  rowHref?: (row: T) => string;
  onOpen?: (row: T) => void;
  labels: ListLabels;
  onClear?: () => void;
}) {
  const { items, nextPage, failed, loadMore, sentinel } = list;
  const hide = (c: Column<T>) => (c.hideBelow === "lg" ? "hidden lg:table-cell" : c.hideBelow === "xl" ? "hidden xl:table-cell" : "");
  const open = (e: React.MouseEvent, row: T) => {
    if (!onOpen || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onOpen(row);
  };

  if (items.length === 0) {
    return (
      <div className="grid place-items-center py-20 text-center">
        <Inbox aria-hidden size={24} strokeWidth={1.5} className="text-muted" />
        <p className="mt-3 font-medium">{labels.empty}</p>
        <p className="mt-1 text-muted">{labels.emptyHint}</p>
        {onClear && (
          <button type="button" onClick={onClear} className="btn btn-secondary mt-5">
            {labels.clear}
          </button>
        )}
      </div>
    );
  }

  const skeletons = nextPage !== null ? 3 : 0;

  return (
    <>
      <ul className="md:hidden">
        {items.map((row) => (
          <li key={rowKey(row)} className="border-b">
            {rowHref ? (
              <a href={rowHref(row)} onClick={(e) => open(e, row)} aria-label={rowLabel(row)} className="block py-3">
                {card(row)}
              </a>
            ) : (
              <div className="py-3">{card(row)}</div>
            )}
          </li>
        ))}
        {Array.from({ length: skeletons }, (_, i) => (
          <li key={`s${i}`} aria-hidden className="grid h-[92px] content-center gap-2 border-b">
            <span className="h-4 w-1/3 animate-pulse rounded bg-selected" />
            <span className="h-4 w-2/3 animate-pulse rounded bg-selected" />
            <span className="h-4 w-1/2 animate-pulse rounded bg-selected" />
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-separate border-spacing-0 text-left">
          <thead>
            <tr className="text-xs leading-4 text-muted">
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  className={`border-b py-2.5 pr-6 font-medium last:pr-0 ${c.align === "right" ? "text-right" : ""} ${hide(c)}`}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onOpen ? (e) => !(e.target as HTMLElement).closest("a,button") && onOpen(row) : undefined}
                className={onOpen ? "cursor-pointer hover:bg-hover" : "hover:bg-hover"}
              >
                {columns.map((c, i) => (
                  <td
                    key={c.key}
                    className={`h-[52px] border-b py-2 pr-6 last:pr-0 ${c.align === "right" ? "text-right" : ""} ${hide(c)} ${c.className ?? ""}`}
                  >
                    {i === 0 && rowHref ? (
                      <a href={rowHref(row)} onClick={(e) => open(e, row)} className="rounded-sm hover:underline">
                        {c.cell(row)}
                      </a>
                    ) : (
                      c.cell(row)
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {Array.from({ length: skeletons }, (_, i) => (
              <tr key={`s${i}`} aria-hidden>
                {columns.map((c) => (
                  <td key={c.key} className={`h-[52px] border-b py-2 pr-6 last:pr-0 ${hide(c)}`}>
                    <span className="block h-4 w-3/4 animate-pulse rounded bg-selected" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div ref={sentinel} aria-hidden className="h-px" />
      {failed && (
        <div className="flex items-center justify-center gap-3 py-4 text-muted">
          {labels.failed}
          <button type="button" onClick={loadMore} className="btn btn-secondary h-8">
            {labels.retry}
          </button>
        </div>
      )}
    </>
  );
}

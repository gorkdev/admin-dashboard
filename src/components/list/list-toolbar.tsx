"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LoaderCircle, Search } from "lucide-react";
import { queryString, type ListParam, type ListQuery } from "@/lib/lists";
import { Select } from "@/components/ui/field";

export type Tab = { value: string; label: string; count?: number };
export type Filter = { param: ListParam; label: string; all: string; options: { value: string; label: string }[] };

/**
 * Search, filters and status tabs. Every choice is written to the address,
 * so the server renders the first page and the view can be shared.
 * While the new page loads, the control that changed shows a spinner and
 * tab counts keep their last value.
 */
export function ListToolbar({
  query,
  searchLabel,
  filters = [],
  tabs,
  tabParam = "durum",
  clearLabel,
  tabsLabel,
  numberLocale,
}: {
  query: ListQuery;
  searchLabel: string;
  filters?: Filter[];
  tabs?: Tab[];
  tabParam?: ListParam;
  clearLabel: string;
  tabsLabel: string;
  numberLocale: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [changing, setChanging] = useState<string | null>(null);
  const [text, setText] = useState(query.ara ?? "");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function apply(next: ListQuery, what: string) {
    const qs = queryString(next);
    setChanging(what);
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }

  function onText(v: string) {
    setText(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => apply({ ...query, ara: v.trim() || undefined }, "ara"), 300);
  }
  useEffect(() => () => clearTimeout(timer.current), []);

  const filtered = Boolean(query.ara || filters.some((f) => query[f.param]));
  const busy = (what: string) => isPending && changing === what;

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">{searchLabel}</span>
          <Search aria-hidden size={16} strokeWidth={1.75} className="pointer-events-none absolute top-2.5 left-2.5 text-muted" />
          <input
            type="search"
            value={text}
            onChange={(e) => onText(e.target.value)}
            placeholder={searchLabel}
            autoComplete="off"
            className="h-9 w-full rounded-lg border bg-bg pr-9 pl-[34px] outline-none placeholder:text-muted hover:border-control focus-visible:border-brand focus-visible:outline-none"
          />
          {busy("ara") && (
            <LoaderCircle aria-hidden size={16} strokeWidth={2} className="spin absolute top-2.5 right-2.5 text-muted" />
          )}
        </label>
        {filters.map((f) => (
          <label key={f.param} className="grid w-full gap-1 sm:w-52">
            <span className="text-caption font-medium text-muted">{f.label}</span>
            <Select
              compact
              value={query[f.param] ?? ""}
              disabled={isPending}
              pending={busy(f.param)}
              onChange={(e) => apply({ ...query, [f.param]: e.target.value || undefined }, f.param)}
            >
              <option value="">{f.all}</option>
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </label>
        ))}
        {filtered && (
          <button
            type="button"
            onClick={() => {
              setText("");
              apply(tabs ? { [tabParam]: query[tabParam] } : {}, "temizle");
            }}
            className="btn btn-secondary"
          >
            {clearLabel}
          </button>
        )}
      </div>
      {tabs && (
        <div role="tablist" aria-label={tabsLabel} className="-mx-1 flex gap-1 overflow-x-auto px-1">
          {tabs.map((t) => {
            const selected = (query[tabParam] ?? "") === t.value;
            const loading = busy(`tab:${t.value}`);
            return (
              <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={selected}
                disabled={isPending}
                onClick={() => !selected && apply({ ...query, [tabParam]: t.value || undefined }, `tab:${t.value}`)}
                className={`relative inline-flex h-8 shrink-0 items-center gap-2 rounded-lg px-3 text-small font-medium whitespace-nowrap transition-colors ${
                  selected ? "bg-selected text-fg" : "text-muted enabled:hover:bg-hover enabled:hover:text-fg"
                }`}
              >
                <span className={loading ? "invisible" : ""}>{t.label}</span>
                {t.count !== undefined && (
                  <span className={`num text-caption ${loading ? "invisible" : "text-muted"}`}>
                    {new Intl.NumberFormat(numberLocale).format(t.count)}
                  </span>
                )}
                {loading && (
                  <span className="absolute inset-0 grid place-items-center">
                    <LoaderCircle aria-hidden size={14} strokeWidth={2} className="spin" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

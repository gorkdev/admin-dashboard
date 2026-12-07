"use client";

import { useState } from "react";
import Link from "next/link";
import type { Activity, Invoice, Org, Payment } from "@/lib/demo/store";
import type { ListPage, ListQuery } from "@/lib/lists";
import type { Locale } from "@/lib/prefs-shared";
import type { Screens } from "@/lib/i18n-screens";
import { dateTime, money } from "@/lib/format";
import { useInfiniteList } from "@/components/list/use-infinite-list";
import { useRecordParam } from "@/components/list/use-record-param";
import { DataList, type Column } from "@/components/list/data-list";
import { ListToolbar } from "@/components/list/list-toolbar";
import { Fields, Sheet } from "@/components/ui/sheet";
import { Tag } from "@/components/ui/tag";
import { CopyCode } from "@/components/copy-code";
import { Notice } from "@/components/ui/field";

const nf = (l: Locale) => (l === "tr" ? "tr-TR" : "en-GB");
const day = (iso: string, l: Locale) => dateTime(new Date(iso), l).slice(0, 10);

/** Keeps the last record on screen while the sheet slides out. */
function useShown<T>(value: T | null) {
  const [shown, setShown] = useState(value);
  if (value && value !== shown) setShown(value);
  return value ?? shown;
}

function useRecord<T extends { code: string }>(items: T[], direct: T | null) {
  const rec = useRecordParam();
  const current = rec.open ? (items.find((x) => x.code === rec.open) ?? (direct?.code === rec.open ? direct : null)) : null;
  return { rec, current, shown: useShown(current) };
}

/* ---------- Organisations ---------- */

export function OrgsScreen({
  initial,
  query,
  record,
  s,
  locale,
}: {
  initial: ListPage<Org>;
  query: ListQuery;
  record: Org | null;
  s: Pick<Screens, "orgs" | "list">;
  locale: Locale;
}) {
  const o = s.orgs;
  const list = useInfiniteList<Org>("kurumlar", query, initial);
  const { rec, current, shown } = useRecord(list.items, record);
  const columns: Column<Org>[] = [
    { key: "name", header: o.name, cell: (r) => <span className="font-medium">{r.name}</span> },
    { key: "city", header: o.city, cell: (r) => r.city, hideBelow: "lg" },
    { key: "plan", header: o.plan, cell: (r) => o.plans[r.plan] },
    { key: "users", header: o.users, align: "right", cell: (r) => <span className="num">{new Intl.NumberFormat(nf(locale)).format(r.users)}</span> },
    { key: "status", header: s.list.status, cell: (r) => <Tag status={r.status}>{o.statuses[r.status]}</Tag> },
    { key: "end", header: o.contractEnd, align: "right", cell: (r) => <span className="mono text-muted">{day(r.contractEnd, locale)}</span> },
  ];
  const tabs = [
    ["", "all"],
    ["etkin", "active"],
    ["sozlesmesi-bitiyor", "ending"],
    ["askida", "suspended"],
  ] as const;
  const enc = (name: string) => encodeURIComponent(name);
  return (
    <>
      <div className="pt-6">
        <ListToolbar
          query={query}
          searchLabel={o.search}
          clearLabel={s.list.clear}
          tabsLabel={s.list.status}
          numberLocale={nf(locale)}
          tabs={tabs.map(([v, k]) => ({ value: v, label: k === "all" ? s.list.all : o.statuses[k], count: list.counts[k] ?? 0 }))}
        />
      </div>
      <div className="mt-4">
        <DataList
          list={list}
          columns={columns}
          rowKey={(r) => r.code}
          rowLabel={(r) => r.name}
          rowHref={(r) => rec.href(r.code)}
          onOpen={(r) => rec.show(r.code)}
          labels={s.list}
          card={(r) => (
            <span className="grid gap-1">
              <span className="flex items-center justify-between gap-2">
                <span className="truncate font-medium">{r.name}</span>
                <Tag status={r.status}>{o.statuses[r.status]}</Tag>
              </span>
              <span className="text-small text-muted">
                {o.plans[r.plan]} · {r.city} · {r.users} {o.users.toLocaleLowerCase(nf(locale))}
              </span>
            </span>
          )}
        />
      </div>
      {shown && (
        <Sheet
          open={Boolean(current)}
          onClose={rec.hide}
          title={shown.name}
          subtitle={<Tag status={shown.status}>{o.statuses[shown.status]}</Tag>}
          closeLabel={s.list.close}
        >
          <Fields
            rows={[
              { label: o.code, value: <CopyCode code={shown.code} label={s.list.copy} done={s.list.copied} /> },
              { label: o.city, value: shown.city },
              { label: o.plan, value: o.plans[shown.plan] },
              { label: o.users, value: <span className="num">{shown.users}</span> },
              { label: o.contractEnd, value: <span className="mono">{day(shown.contractEnd, locale)}</span> },
              { label: o.createdAt, value: <span className="mono">{day(shown.createdAt, locale)}</span> },
            ]}
          />
          <div className="mt-5 grid gap-1">
            <Link href={`/kullanicilar?kurum=${enc(shown.name)}`} className="font-medium text-brand-ink hover:underline">
              {o.showUsers}
            </Link>
            <Link href={`/tahsilatlar?kurum=${enc(shown.name)}`} className="font-medium text-brand-ink hover:underline">
              {o.showPayments}
            </Link>
            <Link href={`/faturalar?kurum=${enc(shown.name)}`} className="font-medium text-brand-ink hover:underline">
              {o.showInvoices}
            </Link>
          </div>
        </Sheet>
      )}
    </>
  );
}

/* ---------- Payments ---------- */

export function PaymentsScreen({
  initial,
  query,
  record,
  orgs,
  s,
  locale,
}: {
  initial: ListPage<Payment>;
  query: ListQuery;
  record: Payment | null;
  orgs: string[];
  s: Pick<Screens, "payments" | "list">;
  locale: Locale;
}) {
  const p = s.payments;
  const list = useInfiniteList<Payment>("tahsilatlar", query, initial);
  const { rec, current, shown } = useRecord(list.items, record);
  const columns: Column<Payment>[] = [
    { key: "amount", header: p.amount, align: "right", cell: (r) => <span className="mono font-medium">{money(r.amount, locale)}</span> },
    { key: "status", header: s.list.status, cell: (r) => <Tag status={r.status}>{p.statuses[r.status]}</Tag> },
    { key: "org", header: p.organisation, cell: (r) => r.org },
    { key: "desc", header: p.description, cell: (r) => <span className="text-muted">{r.description[locale]}</span>, hideBelow: "xl" },
    { key: "code", header: p.code, cell: (r) => <CopyCode code={r.code} label={s.list.copy} done={s.list.copied} /> },
    { key: "date", header: p.date, align: "right", cell: (r) => <span className="mono whitespace-nowrap text-muted">{dateTime(new Date(r.at), locale)}</span> },
  ];
  const tabs = [
    ["", "all"],
    ["odendi", "paid"],
    ["bekliyor", "pending"],
    ["basarisiz", "failed"],
    ["iade-edildi", "refunded"],
  ] as const;
  return (
    <>
      <div className="pt-6">
        <ListToolbar
          query={query}
          searchLabel={p.search}
          clearLabel={s.list.clear}
          tabsLabel={s.list.status}
          numberLocale={nf(locale)}
          filters={[{ param: "kurum", label: p.organisation, all: p.allOrgs, options: orgs.map((x) => ({ value: x, label: x })) }]}
          tabs={tabs.map(([v, k]) => ({ value: v, label: k === "all" ? s.list.all : p.statuses[k], count: list.counts[k] ?? 0 }))}
        />
      </div>
      <div className="mt-4">
        <DataList
          list={list}
          columns={columns}
          rowKey={(r) => r.code}
          rowLabel={(r) => `${r.code} ${r.org}`}
          rowHref={(r) => rec.href(r.code)}
          onOpen={(r) => rec.show(r.code)}
          labels={s.list}
          card={(r) => (
            <span className="grid gap-1">
              <span className="flex items-center justify-between gap-2">
                <span className="mono font-medium">{money(r.amount, locale)}</span>
                <Tag status={r.status}>{p.statuses[r.status]}</Tag>
              </span>
              <span className="truncate">{r.org}</span>
              <span className="flex justify-between gap-2 text-muted">
                <span className="mono">{r.code}</span>
                <span className="mono">{dateTime(new Date(r.at), locale)}</span>
              </span>
            </span>
          )}
        />
      </div>
      {shown && (
        <Sheet
          open={Boolean(current)}
          onClose={rec.hide}
          title={money(shown.amount, locale)}
          subtitle={<Tag status={shown.status}>{p.statuses[shown.status]}</Tag>}
          closeLabel={s.list.close}
        >
          <Fields
            rows={[
              { label: p.code, value: <CopyCode code={shown.code} label={s.list.copy} done={s.list.copied} /> },
              { label: p.organisation, value: shown.org },
              { label: p.description, value: shown.description[locale] },
              { label: p.method, value: p.methods[shown.method] },
              { label: p.date, value: <span className="mono">{dateTime(new Date(shown.at), locale)}</span> },
            ]}
          />
          {shown.method === "transfer" && shown.status === "pending" && (
            <div className="mt-4">
              <Notice tone="info">
                {p.transferNote} <strong className="mono font-semibold">{shown.code}</strong>
              </Notice>
            </div>
          )}
        </Sheet>
      )}
    </>
  );
}

/* ---------- Invoices ---------- */

export function InvoicesScreen({
  initial,
  query,
  record,
  orgs,
  s,
  locale,
}: {
  initial: ListPage<Invoice>;
  query: ListQuery;
  record: Invoice | null;
  orgs: string[];
  s: Pick<Screens, "invoices" | "list">;
  locale: Locale;
}) {
  const v = s.invoices;
  const list = useInfiniteList<Invoice>("faturalar", query, initial);
  const { rec, current, shown } = useRecord(list.items, record);
  const columns: Column<Invoice>[] = [
    { key: "number", header: v.number, cell: (r) => <span className="mono font-medium">{r.number}</span> },
    { key: "org", header: v.organisation, cell: (r) => r.org },
    { key: "total", header: v.total, align: "right", cell: (r) => <span className="mono">{money(r.net + r.vat, locale)}</span> },
    { key: "status", header: s.list.status, cell: (r) => <Tag status={r.status}>{v.statuses[r.status]}</Tag> },
    { key: "issued", header: v.issuedAt, align: "right", cell: (r) => <span className="mono text-muted">{day(r.issuedAt, locale)}</span>, hideBelow: "lg" },
    { key: "due", header: v.dueAt, align: "right", cell: (r) => <span className="mono text-muted">{day(r.dueAt, locale)}</span> },
  ];
  const tabs = [
    ["", "all"],
    ["odendi", "paid"],
    ["odenmedi", "unpaid"],
    ["vadesi-gecti", "overdue"],
  ] as const;
  return (
    <>
      <div className="pt-6">
        <ListToolbar
          query={query}
          searchLabel={v.search}
          clearLabel={s.list.clear}
          tabsLabel={s.list.status}
          numberLocale={nf(locale)}
          filters={[{ param: "kurum", label: v.organisation, all: v.allOrgs, options: orgs.map((x) => ({ value: x, label: x })) }]}
          tabs={tabs.map(([val, k]) => ({ value: val, label: k === "all" ? s.list.all : v.statuses[k], count: list.counts[k] ?? 0 }))}
        />
      </div>
      <div className="mt-4">
        <DataList
          list={list}
          columns={columns}
          rowKey={(r) => r.code}
          rowLabel={(r) => `${r.number} ${r.org}`}
          rowHref={(r) => rec.href(r.code)}
          onOpen={(r) => rec.show(r.code)}
          labels={s.list}
          card={(r) => (
            <span className="grid gap-1">
              <span className="flex items-center justify-between gap-2">
                <span className="mono font-medium">{money(r.net + r.vat, locale)}</span>
                <Tag status={r.status}>{v.statuses[r.status]}</Tag>
              </span>
              <span className="truncate">{r.org}</span>
              <span className="flex justify-between gap-2 text-muted">
                <span className="mono truncate">{r.number}</span>
                <span className="mono">{day(r.dueAt, locale)}</span>
              </span>
            </span>
          )}
        />
      </div>
      {shown && (
        <Sheet
          open={Boolean(current)}
          onClose={rec.hide}
          title={shown.number}
          subtitle={<Tag status={shown.status}>{v.statuses[shown.status]}</Tag>}
          closeLabel={s.list.close}
        >
          <Fields
            rows={[
              { label: v.number, value: <strong className="mono font-semibold">{shown.number}</strong> },
              { label: v.organisation, value: shown.org },
              { label: v.net, value: <span className="mono">{money(shown.net, locale)}</span> },
              { label: v.vat, value: <span className="mono">{money(shown.vat, locale)}</span> },
              { label: v.total, value: <span className="mono font-semibold">{money(shown.net + shown.vat, locale)}</span> },
              { label: v.issuedAt, value: <span className="mono">{day(shown.issuedAt, locale)}</span> },
              { label: v.dueAt, value: <span className="mono">{day(shown.dueAt, locale)}</span> },
              { label: v.code, value: <CopyCode code={shown.code} label={s.list.copy} done={s.list.copied} /> },
            ]}
          />
        </Sheet>
      )}
    </>
  );
}

/* ---------- Activity log ---------- */

export function ActivityScreen({
  initial,
  query,
  s,
  locale,
}: {
  initial: ListPage<Activity>;
  query: ListQuery;
  s: Pick<Screens, "activity" | "list" | "users">;
  locale: Locale;
}) {
  const a = s.activity;
  const list = useInfiniteList<Activity>("islem-kaydi", query, initial);
  const role = (r: Activity["role"]) => (r === "operator" ? a.operator : s.users.roles[r]);
  const columns: Column<Activity>[] = [
    { key: "when", header: a.when, cell: (r) => <span className="mono whitespace-nowrap text-muted">{dateTime(new Date(r.at), locale)}</span> },
    {
      key: "who",
      header: a.who,
      cell: (r) => (
        <span className="min-w-0">
          <span className="block font-medium">{r.actor}</span>
          <span className="block text-small text-muted">{role(r.role)}</span>
        </span>
      ),
    },
    {
      key: "what",
      header: a.what,
      cell: (r) => <span className={r.kind === "signInFailed" ? "text-danger" : ""}>{a.kinds[r.kind]}</span>,
    },
    { key: "target", header: a.target, cell: (r) => <span className="mono text-muted">{r.target || "-"}</span>, hideBelow: "lg" },
    { key: "ip", header: a.ip, align: "right", cell: (r) => <span className="mono text-muted">{r.ip}</span> },
  ];
  const types = ["giris", "kullanici", "odeme", "ayar"] as const;
  return (
    <>
      <div className="pt-6">
        <ListToolbar
          query={query}
          searchLabel={a.search}
          clearLabel={s.list.clear}
          tabsLabel={a.type}
          numberLocale={nf(locale)}
          filters={[{ param: "tur", label: a.type, all: a.allTypes, options: types.map((t) => ({ value: t, label: a.types[t] })) }]}
        />
      </div>
      <div className="mt-4">
        <DataList
          list={list}
          columns={columns}
          rowKey={(r) => r.id}
          rowLabel={(r) => `${r.actor} ${a.kinds[r.kind]}`}
          labels={s.list}
          card={(r) => (
            <span className="grid gap-1">
              <span className="flex items-center justify-between gap-2">
                <span className="truncate font-medium">{r.actor}</span>
                <span className="mono shrink-0 text-muted">{dateTime(new Date(r.at), locale)}</span>
              </span>
              <span className={r.kind === "signInFailed" ? "text-danger" : ""}>
                {a.kinds[r.kind]} {r.target && <span className="mono text-muted">{r.target}</span>}
              </span>
              <span className="mono text-muted">{r.ip}</span>
            </span>
          )}
        />
      </div>
    </>
  );
}

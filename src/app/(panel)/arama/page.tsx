import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getPrefs } from "@/lib/prefs";
import { getDict } from "@/lib/i18n";
import { getScreens } from "@/lib/i18n-screens";
import { count, money } from "@/lib/format";
import { queryList } from "@/lib/demo/queries";
import type { Org, Payment, User } from "@/lib/demo/store";
import type { ListKind } from "@/lib/lists";
import { Tag } from "@/components/ui/tag";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getPrefs();
  return { title: getDict(locale).search.title };
}

const SHOWN = 5;

function Group({
  title,
  total,
  allHref,
  allLabel,
  totalLabel,
  children,
}: {
  title: string;
  total: number;
  allHref: string;
  allLabel: string;
  totalLabel: string;
  children: React.ReactNode;
}) {
  if (!total) return null;
  return (
    <section className="pt-6">
      <h2 className="font-semibold">
        {title} <span className="num font-normal text-muted">{totalLabel}</span>
      </h2>
      <ul className="mt-2">{children}</ul>
      {total > SHOWN && (
        <Link href={allHref} className="mt-3 inline-block font-medium text-brand-ink hover:underline">
          {allLabel}
        </Link>
      )}
    </section>
  );
}

export default async function SearchPage({ searchParams }: PageProps<"/arama">) {
  const { locale } = await getPrefs();
  const t = getDict(locale);
  const s = getScreens(locale);
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 100) ?? "";
  const find = (kind: ListKind) => queryList(kind, { ara: q });
  const users = q ? find("kullanicilar") : null;
  const orgs = q ? find("kurumlar") : null;
  const pays = q ? find("tahsilatlar") : null;
  const empty = q && !users?.total && !orgs?.total && !pays?.total;
  const open = (path: string, code: string) => `/${path}?kayit=${code.toLowerCase()}`;
  const all = (path: string) => `/${path}?ara=${encodeURIComponent(q)}`;

  const row = "flex min-h-12 items-center gap-4 border-b py-2.5 hover:bg-hover";

  return (
    <>
      <div className="border-b pb-5">
        <h1 className="text-page font-medium tracking-[-0.01em]">{t.search.title}</h1>
        <form action="/arama" role="search" className="relative mt-4 max-w-xl">
          <Search aria-hidden size={16} strokeWidth={1.75} className="pointer-events-none absolute top-3 left-3 text-muted" />
          <input
            name="q"
            type="search"
            defaultValue={q}
            aria-label={t.search.label}
            placeholder={t.search.placeholder}
            className="h-10 w-full rounded-lg border bg-bg pr-3 pl-9 outline-none placeholder:text-muted hover:border-control focus-visible:border-brand focus-visible:outline-none"
          />
        </form>
      </div>
      {empty && (
        <div className="py-16 text-center">
          <p className="font-medium">{t.search.empty}</p>
          <p className="mt-1 text-muted">{t.search.emptyHint}</p>
        </div>
      )}
      {users && (
        <Group title={t.search.users} total={users.total} allHref={all("kullanicilar")} totalLabel={count(users.total, locale)} allLabel={t.search.showAll.replace("{n}", count(users.total, locale))}>
          {(users.items as User[]).slice(0, SHOWN).map((u) => (
            <li key={u.code}>
              <Link href={open("kullanicilar", u.code)} className={row}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{u.name}</span>
                  <span className="block truncate text-small text-muted">{u.email}</span>
                </span>
                <Tag status={u.status}>{s.users.statuses[u.status]}</Tag>
              </Link>
            </li>
          ))}
        </Group>
      )}
      {orgs && (
        <Group title={t.search.organisations} total={orgs.total} allHref={all("kurumlar")} totalLabel={count(orgs.total, locale)} allLabel={t.search.showAll.replace("{n}", count(orgs.total, locale))}>
          {(orgs.items as Org[]).slice(0, SHOWN).map((o) => (
            <li key={o.code}>
              <Link href={open("kurumlar", o.code)} className={row}>
                <span className="min-w-0 flex-1 truncate font-medium">{o.name}</span>
                <span className="text-muted">{o.city}</span>
              </Link>
            </li>
          ))}
        </Group>
      )}
      {pays && (
        <Group title={t.search.payments} total={pays.total} allHref={all("tahsilatlar")} totalLabel={count(pays.total, locale)} allLabel={t.search.showAll.replace("{n}", count(pays.total, locale))}>
          {(pays.items as Payment[]).slice(0, SHOWN).map((p) => (
            <li key={p.code}>
              <Link href={open("tahsilatlar", p.code)} className={row}>
                <span className="mono font-medium">{p.code}</span>
                <span className="min-w-0 flex-1 truncate">{p.org}</span>
                <span className="mono text-muted">{money(p.amount, locale)}</span>
              </Link>
            </li>
          ))}
        </Group>
      )}
    </>
  );
}

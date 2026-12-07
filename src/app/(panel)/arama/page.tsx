import type { Metadata } from "next";
import { getPrefs } from "@/lib/prefs";
import { getDict } from "@/lib/i18n";
import { money } from "@/lib/format";
import { search } from "@/lib/demo-data";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getPrefs();
  return { title: getDict(locale).search.title };
}

export default async function SearchPage({ searchParams }: PageProps<"/arama">) {
  const { locale } = await getPrefs();
  const t = getDict(locale);
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.slice(0, 100) ?? "";
  const r = search(q);
  const empty = r.organisations.length === 0 && r.payments.length === 0;

  return (
    <>
      <div className="border-b pb-5">
        <h1 className="text-[28px] leading-9 font-medium tracking-[-0.01em]">{t.search.title}</h1>
        <form action="/arama" className="mt-4 max-w-xl">
          <input
            name="q"
            type="search"
            defaultValue={q}
            aria-label={t.search.label}
            placeholder={t.search.placeholder}
            className="h-10 w-full rounded-lg border bg-bg px-3 outline-none placeholder:text-muted hover:border-control focus-visible:border-brand focus-visible:outline-none"
          />
        </form>
      </div>
      {q && empty && (
        <div className="py-16 text-center">
          <p className="font-medium">{t.search.empty}</p>
          <p className="mt-1 text-muted">{t.search.emptyHint}</p>
        </div>
      )}
      {r.organisations.length > 0 && (
        <section className="pt-6">
          <h2 className="font-semibold">{t.search.organisations}</h2>
          <ul className="mt-2">
            {r.organisations.map((o) => (
              <li key={o} className="border-b py-3">{o}</li>
            ))}
          </ul>
        </section>
      )}
      {r.payments.length > 0 && (
        <section className="pt-6">
          <h2 className="font-semibold">{t.search.payments}</h2>
          <ul className="mt-2">
            {r.payments.map((p) => (
              <li key={p.code} className="flex items-center gap-4 border-b py-3">
                <span className="mono font-medium">{p.code}</span>
                <span className="min-w-0 flex-1 truncate">{p.org}</span>
                <span className="mono text-muted">{money(p.amount, locale)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

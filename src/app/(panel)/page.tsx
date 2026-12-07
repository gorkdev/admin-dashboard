import Link from "next/link";
import { ChevronRight, Download, Plus } from "lucide-react";
import { getPrefs } from "@/lib/prefs";
import { getDict } from "@/lib/i18n";
import { count, dateTime, longDate, money, percent, time } from "@/lib/format";
import {
  NOW,
  periods,
  statsByPeriod,
  today,
  todayByHour,
  yesterdayByHour,
  type Period,
} from "@/lib/demo-data";
import { TakingsChart } from "@/components/takings-chart";
import { PeriodSwitch } from "@/components/period-switch";
import { CopyCode } from "@/components/copy-code";
import { pendingWork } from "@/lib/demo/queries";
import { payments } from "@/lib/demo/store";
import { Tag } from "@/components/ui/tag";

export default async function TodayPage({ searchParams }: PageProps<"/">) {
  const { locale } = await getPrefs();
  const t = getDict(locale);
  const d = t.dashboard;
  const pending = pendingWork();
  const recentPayments = payments.slice(0, 6);
  const open = (code: string) => `/tahsilatlar?kayit=${code.toLowerCase()}`;
  const donem = (await searchParams).donem;
  const period: Period = periods.includes(donem as Period) ? (donem as Period) : "30-gun";
  const s = statsByPeriod[period];

  const nowHour = NOW.getUTCHours() + 3 + NOW.getUTCMinutes() / 60;
  const changeText = (v: number) => `${percent(v, locale)} ${v >= 0 ? d.increase : d.decrease}`;

  const stats = [
    {
      label: d.takings,
      value: money(s.takings, locale, 0),
      change: changeText(s.takingsChange),
      tone: s.takingsChange >= 0 ? "text-success" : "text-danger",
      rest: d.vsPrevious[period],
    },
    {
      label: d.activeUsers,
      value: count(s.activeUsers, locale),
      change:
        s.activeUsersDelta >= 0
          ? d.more(count(s.activeUsersDelta, locale))
          : d.fewer(count(-s.activeUsersDelta, locale)),
      tone: s.activeUsersDelta >= 0 ? "text-success" : "text-danger",
      rest: d.vsPrevious[period],
    },
    {
      label: d.newOrgs,
      value: count(s.newOrgs, locale),
      change: "",
      tone: "",
      rest: `${d.previousWas[period]} ${count(s.newOrgsBefore, locale)}`,
    },
    {
      // More refunds is bad news, so an increase is red.
      label: d.refunds,
      value: money(s.refunds, locale, 0),
      change: changeText(s.refundsChange),
      tone: s.refundsChange > 0 ? "text-danger" : "text-success",
      rest: d.vsPrevious[period],
    },
  ];

  return (
    <>
      <div className="flex items-end justify-between gap-4 border-b pb-5">
        <div className="min-w-0">
          <h1 className="text-[28px] leading-9 font-medium tracking-[-0.01em]">{d.title}</h1>
          <p className="text-muted first-letter:uppercase">{longDate(NOW, locale)}</p>
        </div>
        <Link href="/kullanicilar?davet=1" className="btn btn-primary">
          <Plus aria-hidden size={16} strokeWidth={2} />
          {d.newUser}
        </Link>
      </div>

      <section className="grid gap-10 border-b pt-6 pb-8 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:gap-12">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-x-12 gap-y-4">
            <div>
              <h2 className="font-medium text-muted">{d.takings}</h2>
              <p className="num mt-1 text-[28px] leading-9 font-medium tracking-[-0.01em]">
                {money(today.takings, locale)}
              </p>
              <p className="mt-0.5 text-[13px] leading-[18px] text-muted">{d.asOf(time(NOW, locale))}</p>
            </div>
            <div>
              <h2 className="font-medium text-muted">{d.yesterday}</h2>
              <p className="num mt-1 text-[28px] leading-9 font-medium tracking-[-0.01em] text-muted">
                {money(today.yesterdayTotal, locale)}
              </p>
              <p className="mt-0.5 text-[13px] leading-[18px] text-muted">
                {d.sameTime} <span className="num">{money(today.yesterdaySameTime, locale)}</span>
              </p>
            </div>
          </div>
          <TakingsChart
            today={todayByHour}
            yesterday={yesterdayByHour}
            nowHour={nowHour}
            nowValue={today.takings / 1000}
            label={d.chartLabel(money(today.takings, locale), money(today.yesterdaySameTime, locale))}
            topLabel={money(20000, locale, 0)}
            legend={{ today: d.legendToday, yesterday: d.legendYesterday }}
          />
        </div>

        <div className="min-w-0">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">{d.pendingTitle}</h2>
            <span className="text-[13px] text-muted">{d.pendingCount(pending.length)}</span>
          </div>
          <ul className="mt-3">
            {pending.map((p) => {
              const copy = d.pending[p.kind];
              const sub =
                p.kind === "approvals"
                  ? d.pending.approvals.sub(p.days ?? 0)
                  : p.kind === "overdue"
                    ? d.pending.overdue.sub(money(p.amount ?? 0, locale))
                    : d.pending[p.kind].sub();
              return (
                <li key={p.kind} className="border-b last:border-b-0">
                  <Link
                    href={p.href}
                    className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-hover"
                  >
                    <span className="num w-8 shrink-0 text-right text-base leading-6 font-medium">{p.count}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{copy.title}</span>
                      <span className="block truncate text-[13px] leading-[18px] text-muted">{sub}</span>
                    </span>
                    <ChevronRight aria-hidden size={16} strokeWidth={1.75} className="shrink-0 text-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base leading-6 font-semibold">{d.periodTitle[period]}</h2>
          <PeriodSwitch
            label={d.periodGroup}
            value={period}
            options={periods.map((p) => ({ value: p, label: d.periodShort[p] }))}
          />
        </div>
        <dl className="mt-4 grid overflow-hidden rounded-xl border sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((st, i) => (
            <div
              key={st.label}
              className={`p-5 ${i > 0 ? "border-t" : ""} sm:border-t-0 ${i % 2 === 1 ? "sm:border-l" : ""} ${
                i >= 2 ? "sm:border-t xl:border-t-0" : ""
              } ${i > 0 ? "xl:border-l" : ""}`}
            >
              <dt className="text-muted">{st.label}</dt>
              <dd className="num mt-1.5 text-xl leading-7 font-medium">{st.value}</dd>
              <dd className="mt-1.5 text-[13px] leading-[18px] text-muted">
                {st.change && <span className={`${st.tone} font-medium`}>{st.change}</span>} {st.rest}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="pt-10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base leading-6 font-semibold">{d.recent}</h2>
          <a href="/tahsilatlar/disa-aktar" download className="btn btn-secondary">
            <Download aria-hidden size={16} strokeWidth={1.75} />
            {d.csv}
          </a>
        </div>
        <ul className="mt-3 md:hidden">
          {recentPayments.map((p) => (
            <li key={p.code} className="border-b">
              <Link href={open(p.code)} className="grid gap-1 py-3">
              <div className="flex items-center justify-between gap-3">
                <span className="mono font-medium">{money(p.amount, locale)}</span>
                <Tag status={p.status}>{t.status[p.status]}</Tag>
              </div>
              <div className="truncate">{p.org}</div>
              <div className="flex items-center justify-between gap-3 text-muted">
                <span className="mono">{p.code}</span>
                <span className="mono whitespace-nowrap">{dateTime(new Date(p.at), locale)}</span>
              </div>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[680px] border-separate border-spacing-0 text-left">
            <thead>
              <tr className="text-xs leading-4 font-medium text-muted">
                <th scope="col" className="border-b py-2.5 pr-6 text-right font-medium">{t.table.amount}</th>
                <th scope="col" className="border-b py-2.5 pr-6 font-medium">{t.table.status}</th>
                <th scope="col" className="border-b py-2.5 pr-6 font-medium">{t.table.organisation}</th>
                <th scope="col" className="hidden border-b py-2.5 pr-6 font-medium lg:table-cell">
                  {t.table.description}
                </th>
                <th scope="col" className="border-b py-2.5 pr-6 font-medium">{t.table.code}</th>
                <th scope="col" className="border-b py-2.5 text-right font-medium">{t.table.date}</th>
              </tr>
            </thead>
            <tbody>
              {recentPayments.map((p) => (
                <tr key={p.code} className="relative hover:bg-hover">
                  <td className="mono border-b py-3 pr-6 text-right font-medium">{money(p.amount, locale)}</td>
                  <td className="border-b py-3 pr-6">
                    <Tag status={p.status}>{t.status[p.status]}</Tag>
                  </td>
                  <td className="border-b py-3 pr-6">
                    <Link href={open(p.code)} className="after:absolute after:inset-0 focus-visible:outline-none">
                      {p.org}
                    </Link>
                  </td>
                  <td className="hidden border-b py-3 pr-6 text-muted lg:table-cell">{p.description[locale]}</td>
                  <td className="relative z-10 border-b py-3 pr-6">
                    <CopyCode code={p.code} label={t.table.copy} done={t.table.copied} />
                  </td>
                  <td className="mono border-b py-3 text-right whitespace-nowrap text-muted">
                    {dateTime(new Date(p.at), locale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Link
          href="/tahsilatlar"
          className="mt-4 inline-flex items-center gap-1 font-medium text-brand-ink hover:underline"
        >
          {d.allPayments}
          <ChevronRight aria-hidden size={16} strokeWidth={1.75} />
        </Link>
      </section>
    </>
  );
}

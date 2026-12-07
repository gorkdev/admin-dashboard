import { recentPayments } from "@/lib/demo-data";
import { getPrefs } from "@/lib/prefs";
import { getDict } from "@/lib/i18n";
import { dateTime } from "@/lib/format";

/** CSV export of recent payments. Semicolons, so Excel in Turkish opens it in columns. */
export async function GET() {
  const { locale } = await getPrefs();
  const t = getDict(locale);
  const cell = (v: string) => `"${v.replaceAll('"', '""')}"`;
  const header = [t.table.code, t.table.amount, t.table.status, t.table.organisation, t.table.description, t.table.date];
  const rows = recentPayments.map((p) => [
    p.code,
    p.amount.toFixed(2).replace(".", locale === "tr" ? "," : "."),
    t.status[p.status],
    p.org,
    p.description[locale],
    dateTime(p.at, locale),
  ]);
  const body = "﻿" + [header, ...rows].map((r) => r.map(cell).join(";")).join("\r\n");
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tahsilatlar.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

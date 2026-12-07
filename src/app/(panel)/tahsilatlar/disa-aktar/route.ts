import { getPrefs } from "@/lib/prefs";
import { getScreens } from "@/lib/i18n-screens";
import { dateTime } from "@/lib/format";
import { getSession } from "@/lib/session";
import { queryList } from "@/lib/demo/queries";
import { readQuery } from "@/lib/lists";
import type { Payment } from "@/lib/demo/store";

/**
 * CSV export of payments with the same filters as the list.
 * Semicolons, so Excel in Turkish opens it in columns.
 */
export async function GET(req: Request) {
  if (!(await getSession())) return new Response("Unauthorised", { status: 401 });
  const { locale } = await getPrefs();
  const p = getScreens(locale).payments;
  const q = readQuery(Object.fromEntries(new URL(req.url).searchParams));
  const rows = queryList("tahsilatlar", q, 0).items as Payment[];
  // Cells that start with = + - @ are prefixed so spreadsheets do not run them as formulas.
  const cell = (v: string) => `"${(/^[=+\-@]/.test(v) ? `'${v}` : v).replaceAll('"', '""')}"`;
  const header = [p.code, p.amount, getScreens(locale).list.status, p.organisation, p.description, p.method, p.date];
  const body = rows.map((r) => [
    r.code,
    r.amount.toFixed(2).replace(".", locale === "tr" ? "," : "."),
    p.statuses[r.status],
    r.org,
    r.description[locale],
    p.methods[r.method],
    dateTime(new Date(r.at), locale),
  ]);
  const csv = "﻿" + [header, ...body].map((r) => r.map(cell).join(";")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tahsilatlar.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

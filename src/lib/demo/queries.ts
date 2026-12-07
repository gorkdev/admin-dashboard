import "server-only";
import { PAGE_SIZE, type ListKind, type ListPage, type ListQuery } from "../lists";
import { activity, invoices, orgs, payments, users } from "./store";
import { NOW, type PendingKind } from "../demo-data";

const fold = (s: string) => s.toLocaleLowerCase("tr-TR");
const has = (q: string | undefined, ...fields: string[]) => !q || fields.some((f) => fold(f).includes(fold(q)));

/** Page 0 returns every matching row (exports). */
function paginate<T>(rows: T[], page: number, counts: Record<string, number>): ListPage<T> {
  if (page === 0) return { items: rows, total: rows.length, counts, nextPage: null };
  const start = (page - 1) * PAGE_SIZE;
  return {
    items: rows.slice(start, start + PAGE_SIZE),
    total: rows.length,
    counts,
    nextPage: start + PAGE_SIZE < rows.length ? page + 1 : null,
  };
}

/** Count rows per status, on rows that match every filter except status. */
function countBy<T>(rows: T[], key: (r: T) => string) {
  const c: Record<string, number> = { all: rows.length };
  for (const r of rows) c[key(r)] = (c[key(r)] ?? 0) + 1;
  return c;
}

/* URL values are Turkish, record values are English. */
export const STATUS_PARAM = {
  kullanicilar: { etkin: "active", davetli: "invited", "onay-bekliyor": "pending", askida: "suspended" },
  kurumlar: { etkin: "active", "sozlesmesi-bitiyor": "ending", askida: "suspended" },
  tahsilatlar: { odendi: "paid", bekliyor: "pending", basarisiz: "failed", "iade-edildi": "refunded" },
  faturalar: { odendi: "paid", odenmedi: "unpaid", "vadesi-gecti": "overdue" },
  "islem-kaydi": {},
} as const;
export const ROLE_PARAM = { yonetici: "admin", "kurum-yoneticisi": "manager", personel: "staff" } as const;
export const ACTIVITY_PARAM = {
  giris: ["signIn", "signInFailed"],
  kullanici: ["userCreated", "userSuspended", "userActivated", "testModeStarted", "testModeEnded"],
  odeme: ["refundStarted", "invoiceIssued", "exported"],
  ayar: ["settingsSaved"],
} as const;

const statusOf = (kind: ListKind, q: ListQuery) =>
  (STATUS_PARAM[kind] as Record<string, string>)[q.durum ?? ""] as string | undefined;

export function queryList(kind: ListKind, q: ListQuery, page = 1): ListPage<unknown> {
  const status = statusOf(kind, q);
  switch (kind) {
    case "kullanicilar": {
      const role = (ROLE_PARAM as Record<string, string>)[q.rol ?? ""];
      const base = users.filter(
        (u) => has(q.ara, u.name, u.email, u.code, u.org) && (!role || u.role === role) && (!q.kurum || u.org === q.kurum),
      );
      return paginate(status ? base.filter((u) => u.status === status) : base, page, countBy(base, (u) => u.status));
    }
    case "kurumlar": {
      const base = orgs.filter((o) => has(q.ara, o.name, o.code, o.city));
      return paginate(status ? base.filter((o) => o.status === status) : base, page, countBy(base, (o) => o.status));
    }
    case "tahsilatlar": {
      const base = payments.filter((p) => has(q.ara, p.code, p.org, p.description.tr, p.description.en) && (!q.kurum || p.org === q.kurum));
      return paginate(status ? base.filter((p) => p.status === status) : base, page, countBy(base, (p) => p.status));
    }
    case "faturalar": {
      const base = invoices.filter((i) => has(q.ara, i.number, i.org, i.code) && (!q.kurum || i.org === q.kurum));
      return paginate(status ? base.filter((i) => i.status === status) : base, page, countBy(base, (i) => i.status));
    }
    case "islem-kaydi": {
      const kinds = (ACTIVITY_PARAM as Record<string, readonly string[]>)[q.tur ?? ""];
      const rows = activity.filter((a) => has(q.ara, a.actor, a.target, a.ip) && (!kinds || kinds.includes(a.kind)));
      return paginate(rows, page, { all: rows.length });
    }
  }
}

export function findRecord(kind: ListKind, code: string) {
  const c = code.toUpperCase();
  switch (kind) {
    case "kullanicilar":
      return users.find((u) => u.code === c) ?? null;
    case "kurumlar":
      return orgs.find((o) => o.code === c) ?? null;
    case "tahsilatlar":
      return payments.find((p) => p.code === c) ?? null;
    case "faturalar":
      return invoices.find((i) => i.code === c) ?? null;
    default:
      return null;
  }
}

export const orgNames = () => orgs.map((o) => o.name).sort((a, b) => a.localeCompare(b, "tr"));

/** Jobs waiting for someone on the Today screen, counted from the records. */
export function pendingWork(): { kind: PendingKind; count: number; href: string; amount?: number; days?: number }[] {
  const waiting = users.filter((u) => u.status === "pending");
  const oldest = Math.min(...waiting.map((u) => new Date(u.createdAt).getTime()));
  const overdue = invoices.filter((i) => i.status === "overdue");
  return [
    { kind: "approvals", count: waiting.length, href: "/kullanicilar?durum=onay-bekliyor", days: Math.floor((NOW.getTime() - oldest) / 86400000) },
    { kind: "overdue", count: overdue.length, href: "/faturalar?durum=vadesi-gecti", amount: overdue.reduce((t, i) => t + i.net + i.vat, 0) },
    { kind: "failedPayments", count: payments.filter((p) => p.status === "failed").length, href: "/tahsilatlar?durum=basarisiz" },
    { kind: "contracts", count: orgs.filter((o) => o.status === "ending").length, href: "/kurumlar?durum=sozlesmesi-bitiyor" },
  ].filter((p) => p.count > 0) as ReturnType<typeof pendingWork>;
}

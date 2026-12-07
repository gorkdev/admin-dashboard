/**
 * Demo data for the template. Replace these functions with real queries;
 * the screens only depend on the shapes below.
 */

/** The template shows a fixed moment so screenshots stay the same. */
export const NOW = new Date("2026-12-07T14:20:00+03:00");

/** Cumulative takings per hour, in thousands of TL. Index 0 = 00:00. */
export const yesterdayByHour = [
  0, 0, 0, 0, 0, 0, 0.2, 0.9, 2.1, 3.8, 5.6, 7.4, 9.1, 10.6, 12.3, 13.4, 14.3, 15.0, 15.6, 16.1,
  16.4, 16.7, 16.85, 16.9, 16.905,
];
export const todayByHour = [0, 0, 0, 0, 0, 0, 0.3, 1.2, 2.7, 4.8, 7.2, 9.8, 12.5, 15.1, 17.6];

export const today = {
  takings: 18420.5,
  yesterdayTotal: 16905,
  yesterdaySameTime: 12310,
};

export type PendingKind = "approvals" | "refunds" | "failedPayments" | "contracts";

export const pending: { kind: PendingKind; count: number; href: string; amount?: number; days?: number }[] = [
  { kind: "approvals", count: 14, href: "/kullanicilar?durum=onay-bekliyor", days: 3 },
  { kind: "refunds", count: 3, href: "/tahsilatlar?durum=iade-talebi", amount: 4250 },
  { kind: "failedPayments", count: 2, href: "/tahsilatlar?durum=basarisiz" },
  { kind: "contracts", count: 2, href: "/kurumlar?sozlesme=bitiyor" },
];

export type Period = "7-gun" | "30-gun" | "12-ay";
export const periods: Period[] = ["7-gun", "30-gun", "12-ay"];

export type PeriodStats = {
  takings: number;
  takingsChange: number;
  activeUsers: number;
  activeUsersDelta: number;
  newOrgs: number;
  newOrgsBefore: number;
  refunds: number;
  refundsChange: number;
};

export const statsByPeriod: Record<Period, PeriodStats> = {
  "7-gun": {
    takings: 118240,
    takingsChange: 6.4,
    activeUsers: 1102,
    activeUsersDelta: 18,
    newOrgs: 2,
    newOrgsBefore: 1,
    refunds: 2150,
    refundsChange: -12.0,
  },
  "30-gun": {
    takings: 482350,
    takingsChange: 12.8,
    activeUsers: 1284,
    activeUsersDelta: 52,
    newOrgs: 6,
    newOrgsBefore: 4,
    refunds: 12480,
    refundsChange: 3.1,
  },
  "12-ay": {
    takings: 5124800,
    takingsChange: 31.5,
    activeUsers: 1284,
    activeUsersDelta: 412,
    newOrgs: 36,
    newOrgsBefore: 22,
    refunds: 98320,
    refundsChange: 8.7,
  },
};

export type PaymentStatus = "paid" | "refunded" | "failed" | "pending";

export type Payment = {
  code: string;
  amount: number;
  status: PaymentStatus;
  org: string;
  description: { tr: string; en: string };
  at: Date;
};

export const recentPayments: Payment[] = [
  {
    code: "TAH-7K2M9Q",
    amount: 2450,
    status: "paid",
    org: "Marmara Eğitim Kurumları",
    description: { tr: "Aralık aboneliği, 35 kullanıcı", en: "December subscription, 35 users" },
    at: new Date("2026-12-07T14:12:00+03:00"),
  },
  {
    code: "TAH-3XQ8PL",
    amount: 980,
    status: "paid",
    org: "Kuzey Lojistik",
    description: { tr: "Ek kullanıcı, 4 kişi", en: "Extra seats, 4 people" },
    at: new Date("2026-12-07T13:47:00+03:00"),
  },
  {
    code: "TAH-9MD2RA",
    amount: 1250,
    status: "refunded",
    org: "Toros Gıda",
    description: { tr: "Kasım aboneliği, mükerrer ödeme", en: "November subscription, duplicate payment" },
    at: new Date("2026-12-07T12:05:00+03:00"),
  },
  {
    code: "TAH-5VB7NE",
    amount: 4900,
    status: "failed",
    org: "Ege Tekstil A.Ş.",
    description: { tr: "Aralık aboneliği, 70 kullanıcı", en: "December subscription, 70 users" },
    at: new Date("2026-12-07T11:30:00+03:00"),
  },
  {
    code: "TAH-2HC4TW",
    amount: 3150,
    status: "pending",
    org: "Anadolu Sağlık Grubu",
    description: { tr: "Havale bekleniyor, ekstre E-2026-1184", en: "Awaiting transfer, statement E-2026-1184" },
    at: new Date("2026-12-07T10:58:00+03:00"),
  },
  {
    code: "TAH-8JN6YS",
    amount: 1750,
    status: "paid",
    org: "Boğaziçi Yazılım",
    description: { tr: "Aralık aboneliği, 25 kullanıcı", en: "December subscription, 25 users" },
    at: new Date("2026-12-07T09:41:00+03:00"),
  },
];

export const organisations = [
  "Marmara Eğitim Kurumları",
  "Kuzey Lojistik",
  "Toros Gıda",
  "Ege Tekstil A.Ş.",
  "Anadolu Sağlık Grubu",
  "Boğaziçi Yazılım",
];

/** Case and Turkish-letter insensitive search over the demo records. */
export function search(query: string) {
  const fold = (s: string) => s.toLocaleLowerCase("tr-TR");
  const q = fold(query.trim());
  if (!q) return { organisations: [], payments: [] };
  return {
    organisations: organisations.filter((o) => fold(o).includes(q)),
    payments: recentPayments.filter(
      (p) => fold(p.code).includes(q) || fold(p.org).includes(q) || fold(p.description.tr).includes(q),
    ),
  };
}

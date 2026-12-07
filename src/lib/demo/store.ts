import "server-only";
import { NOW } from "../demo-data";

/**
 * Generated demo records. The same seed gives the same records on every
 * start, so screenshots and tests stay stable. Changes made in the panel
 * (suspending a user, saving settings) live in memory until the server restarts.
 * Replace this module with your database.
 */

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(20261207);
const pick = <T,>(a: readonly T[]) => a[Math.floor(rand() * a.length)];
const CODE_CHARS = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
const code = (prefix: string) =>
  `${prefix}-${Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(rand() * CODE_CHARS.length)]).join("")}`;
const ago = (maxDays: number) => new Date(NOW.getTime() - Math.floor(rand() * maxDays * 86400000));

const firstNames = [
  "Ayşe", "Burak", "Tolga", "Mehmet", "Deniz", "Şule", "Zeynep", "Ece", "Barış", "Emre", "Kerem",
  "Gizem", "Can", "Elif", "Oğuz", "Selin", "Hakan", "İrem", "Murat", "Pınar", "Serkan", "Ebru",
  "Onur", "Derya", "Kaan", "Melis", "Umut", "Gül", "Cem", "Nazlı",
];
const lastNames = [
  "Şahin", "Güneş", "Arslan", "Polat", "Kılıç", "Korkmaz", "Öztürk", "Yılmaz", "Kurt", "Demir",
  "Erdoğan", "Çelik", "Aydın", "Koç", "Yıldız", "Özdemir", "Doğan", "Kaya", "Aksoy", "Tekin",
];
const ascii = (s: string) =>
  s.toLocaleLowerCase("tr-TR").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u")
    .replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* ---------- Organisations ---------- */

export type OrgStatus = "active" | "ending" | "suspended";
export type Plan = "basic" | "team" | "enterprise";
export type Org = {
  code: string;
  name: string;
  city: string;
  plan: Plan;
  users: number;
  contractEnd: string;
  status: OrgStatus;
  createdAt: string;
};

const orgNames = [
  "Marmara Eğitim Kurumları", "Kuzey Lojistik", "Toros Gıda", "Ege Tekstil A.Ş.", "Anadolu Sağlık Grubu",
  "Boğaziçi Yazılım", "Karadeniz Yapı", "Trakya Tarım Kooperatifi", "Akdeniz Otelcilik", "Kapadokya Turizm",
  "İstanbul Danışmanlık", "Uludağ Enerji", "Fırat Makine", "Çukurova Kimya", "Başkent Hukuk Bürosu",
  "Bursa Otomotiv Yan Sanayi", "Konya Un Fabrikası", "Gediz Seramik", "Sakarya Mobilya", "Van Gölü Balıkçılık",
  "Dicle Eğitim Vakfı", "Meriç Lojistik", "Aras Kargo Hizmetleri", "Sapanca Gıda", "Kızılırmak İnşaat",
  "Antalya Sağlık Merkezi", "Eskişehir Teknoloji", "Mersin Liman İşletmeleri", "Kayseri Tekstil", "İzmir Yazılım Evi",
  "Ankara Yayıncılık", "Trabzon Fındık", "Gaziantep Baharat", "Muğla Turizm", "Edirne Peynircilik", "Rize Çay İşletmesi",
];
const cities = ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Konya", "Kayseri", "Trabzon", "Mersin", "Eskişehir"];

export const orgs: Org[] = orgNames.map((name, i) => {
  const end = new Date(NOW.getTime() + (i % 9 === 3 ? 4 : 20 + Math.floor(rand() * 340)) * 86400000);
  const status: OrgStatus = i % 9 === 3 ? "ending" : i % 13 === 7 ? "suspended" : "active";
  return {
    code: code("KUR"),
    name,
    city: cities[i % cities.length],
    plan: (["basic", "team", "enterprise"] as const)[i % 3],
    users: 0,
    contractEnd: end.toISOString(),
    status,
    createdAt: ago(900).toISOString(),
  };
});

/* ---------- Users ---------- */

export type Role = "admin" | "manager" | "staff";
export type UserStatus = "active" | "invited" | "pending" | "suspended";
export type User = {
  code: string;
  name: string;
  email: string;
  role: Role;
  org: string;
  status: UserStatus;
  lastSignIn: string | null;
  createdAt: string;
  spend: number;
  twoFactor: boolean;
};

export const users: User[] = Array.from({ length: 248 }, (_, i) => {
  const first = firstNames[i % firstNames.length];
  const last = lastNames[Math.floor(i / firstNames.length + i) % lastNames.length];
  const org = orgs[Math.floor(rand() * orgs.length)];
  org.users += 1;
  const status: UserStatus = i < 14 ? "pending" : i % 7 === 3 ? "invited" : i % 7 === 5 ? "suspended" : "active";
  const role: Role = i % 11 === 0 ? "admin" : i % 4 === 0 ? "manager" : "staff";
  const created = ago(700);
  return {
    code: code("KUL"),
    name: `${first} ${last}`,
    email: `${ascii(first)}.${ascii(last)}${i > 59 ? i : ""}@example.com`,
    role,
    org: org.name,
    status,
    lastSignIn: status === "invited" || status === "pending" ? null : new Date(NOW.getTime() - i * 3600000 * 7).toISOString(),
    createdAt: (i < 14 ? new Date(NOW.getTime() - (14 - i) * 5 * 3600000) : created).toISOString(),
    spend: status === "active" ? Math.round(rand() * 480000) / 100 : 0,
    twoFactor: rand() > 0.35,
  };
});

/* ---------- Payments ---------- */

export type PaymentStatus = "paid" | "refunded" | "failed" | "pending";
export type PaymentMethod = "card" | "transfer";
export type Payment = {
  code: string;
  amount: number;
  status: PaymentStatus;
  method: PaymentMethod;
  org: string;
  description: { tr: string; en: string };
  at: string;
};

const months = [
  ["Aralık", "December"], ["Kasım", "November"], ["Ekim", "October"], ["Eylül", "September"],
] as const;

export const payments: Payment[] = Array.from({ length: 320 }, (_, i) => {
  const org = pick(orgs);
  const seats = 5 + Math.floor(rand() * 70);
  const m = months[Math.min(3, Math.floor(i / 80))];
  const r = rand();
  const status: PaymentStatus = r < 0.8 ? "paid" : r < 0.87 ? "pending" : r < 0.94 ? "failed" : "refunded";
  return {
    code: code("TAH"),
    amount: seats * 70,
    status,
    method: rand() < 0.75 ? "card" : "transfer",
    org: org.name,
    description: { tr: `${m[0]} aboneliği, ${seats} kullanıcı`, en: `${m[1]} subscription, ${seats} users` },
    at: new Date(NOW.getTime() - i * 3.4 * 3600000 - Math.floor(rand() * 3000000)).toISOString(),
  };
});

/* ---------- Invoices ---------- */

export type InvoiceStatus = "paid" | "unpaid" | "overdue";
export type Invoice = {
  code: string;
  number: string;
  org: string;
  net: number;
  vat: number;
  issuedAt: string;
  dueAt: string;
  status: InvoiceStatus;
};

export const invoices: Invoice[] = Array.from({ length: 180 }, (_, i) => {
  const net = (5 + Math.floor(rand() * 70)) * 70;
  const issued = new Date(NOW.getTime() - i * 4 * 86400000 - 3600000 * 5);
  const due = new Date(issued.getTime() + 15 * 86400000);
  const status: InvoiceStatus = due > NOW ? (i % 3 === 0 ? "paid" : "unpaid") : i % 17 === 4 ? "overdue" : "paid";
  return {
    code: code("FTR"),
    number: `YNT2026${String(180 - i).padStart(9, "0")}`,
    org: pick(orgs).name,
    net,
    vat: Math.round(net * 0.2 * 100) / 100,
    issuedAt: issued.toISOString(),
    dueAt: due.toISOString(),
    status,
  };
});

/* ---------- Activity log ---------- */

export type ActivityKind =
  | "signIn" | "signInFailed" | "userCreated" | "userSuspended" | "userActivated"
  | "settingsSaved" | "refundStarted" | "invoiceIssued" | "testModeStarted" | "testModeEnded" | "exported";
export type Activity = {
  id: string;
  at: string;
  actor: string;
  role: Role | "operator";
  kind: ActivityKind;
  target: string;
  ip: string;
};

const ips = ["192.0.2.14", "198.51.100.23", "203.0.113.87", "2001:db8:4a1::17", "192.0.2.201", "2001:db8:ff0::3"];
const kinds: ActivityKind[] = ["signIn", "signIn", "signIn", "signInFailed", "userCreated", "settingsSaved", "refundStarted", "invoiceIssued", "exported", "userSuspended", "userActivated"];

export const activity: Activity[] = Array.from({ length: 260 }, (_, i) => {
  const u = pick(users);
  const kind = pick(kinds);
  const target =
    kind === "refundStarted" ? pick(payments).code
    : kind === "invoiceIssued" ? pick(invoices).number
    : kind === "userCreated" || kind === "userSuspended" || kind === "userActivated" ? pick(users).code
    : kind === "exported" ? "tahsilatlar.csv"
    : "";
  return {
    id: `A${String(260 - i).padStart(6, "0")}`,
    at: new Date(NOW.getTime() - i * 1.9 * 3600000 - Math.floor(rand() * 2400000)).toISOString(),
    actor: i % 5 === 0 ? "Ayşe Yılmaz" : u.name,
    role: i % 5 === 0 ? "operator" : u.role,
    kind,
    target,
    ip: pick(ips),
  };
});

let nextActivity = 261;
export function logActivity(entry: Omit<Activity, "id" | "at">) {
  activity.unshift({ ...entry, id: `A${String(nextActivity++).padStart(6, "0")}`, at: new Date().toISOString() });
}

/* ---------- Settings ---------- */

export const settings = {
  profile: { name: "Ayşe Yılmaz", email: "ayse.yilmaz@example.com" },
  notifications: { failedPayments: true, newOrganisations: true, weeklySummary: false, securityAlerts: true },
  security: { twoFactor: true },
};

export const sessions = [
  { id: "s1", device: "Chrome, Windows", ip: "192.0.2.14", lastSeen: NOW.toISOString(), current: true },
  { id: "s2", device: "Safari, iPhone", ip: "2001:db8:4a1::17", lastSeen: new Date(NOW.getTime() - 5 * 3600000).toISOString(), current: false },
  { id: "s3", device: "Firefox, macOS", ip: "198.51.100.23", lastSeen: new Date(NOW.getTime() - 3 * 86400000).toISOString(), current: false },
];

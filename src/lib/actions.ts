"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSession, operator, SESSION_COOKIE, TEST_COOKIE } from "./session";
import { checkLogin, EMAIL, hasErrors, type LoginFields } from "./validate";
import { logActivity, orgs, sessions, settings, users, type User, type UserStatus } from "./demo/store";

async function ip() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "127.0.0.1";
}

async function guard() {
  const s = await getSession();
  if (!s) throw new Error("unauthorised");
  // Test mode writes nothing: every write is refused while it is on.
  if ((await cookies()).get(TEST_COOKIE)) throw new Error("test-mode");
  return s;
}

/* ---------- Sign in and out ---------- */

export type LoginState = { fields?: LoginFields; error?: "invalid"; email?: string; at?: number };

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const fields = checkLogin(email, password);
  if (hasErrors(fields)) return { fields, email, at: Date.now() };
  // Demo: any address with a password of 8 or more characters signs in.
  if (password.length < 8) return { error: "invalid", email, at: Date.now() };
  const store = await cookies();
  store.set(SESSION_COOKIE, "demo", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 8 });
  logActivity({ actor: operator.name, role: "operator", kind: "signIn", target: "", ip: await ip() });
  redirect("/");
}

export async function logout() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(TEST_COOKIE);
  redirect("/giris");
}

/* ---------- Users ---------- */

export async function setUserStatus(code: string, status: Extract<UserStatus, "active" | "suspended">): Promise<User> {
  const s = await guard();
  const u = users.find((x) => x.code === code);
  if (!u) throw new Error("not-found");
  u.status = status;
  logActivity({ actor: s.name, role: "operator", kind: status === "suspended" ? "userSuspended" : "userActivated", target: u.code, ip: await ip() });
  return { ...u };
}

export type InviteState = { error?: "name" | "email" | "taken" | "org" | "test-mode"; user?: User; at?: number };

export async function inviteUser(_: InviteState, form: FormData): Promise<InviteState> {
  let s;
  try {
    s = await guard();
  } catch {
    return { error: "test-mode" };
  }
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const role = String(form.get("role") ?? "staff");
  const org = String(form.get("org") ?? "");
  if (name.length < 2) return { error: "name" };
  if (!EMAIL.test(email)) return { error: "email" };
  if (users.some((u) => u.email === email)) return { error: "taken" };
  if (!orgs.some((o) => o.name === org)) return { error: "org" };
  const chars = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
  const code = `KUL-${Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("")}`;
  const user: User = {
    code,
    name,
    email,
    role: role === "manager" || role === "admin" ? role : "staff",
    org,
    status: "invited",
    lastSignIn: null,
    createdAt: new Date().toISOString(),
    spend: 0,
    twoFactor: false,
  };
  users.unshift(user);
  logActivity({ actor: s.name, role: "operator", kind: "userCreated", target: code, ip: await ip() });
  return { user, at: Date.now() };
}

export async function startTestMode(code: string) {
  const s = await guard();
  const u = users.find((x) => x.code === code);
  if (!u || u.role === "admin") throw new Error("not-allowed");
  (await cookies()).set(TEST_COOKIE, u.code, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
  logActivity({ actor: s.name, role: "operator", kind: "testModeStarted", target: u.code, ip: await ip() });
  redirect("/");
}

export async function endTestMode() {
  const s = await getSession();
  if (!s) redirect("/giris");
  const store = await cookies();
  const code = store.get(TEST_COOKIE)?.value ?? "";
  store.delete(TEST_COOKIE);
  logActivity({ actor: s.name, role: "operator", kind: "testModeEnded", target: code, ip: await ip() });
  redirect(code ? `/kullanicilar?kayit=${code.toLowerCase()}` : "/kullanicilar");
}

/* ---------- Settings ---------- */

export type SaveState = { ok?: boolean; error?: "name" | "email" | "test-mode"; at?: number };

export async function saveProfile(_: SaveState, form: FormData): Promise<SaveState> {
  let s;
  try {
    s = await guard();
  } catch {
    return { error: "test-mode" };
  }
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  if (name.length < 2) return { error: "name" };
  if (!EMAIL.test(email)) return { error: "email" };
  settings.profile = { name, email };
  logActivity({ actor: s.name, role: "operator", kind: "settingsSaved", target: "profil", ip: await ip() });
  return { ok: true, at: Date.now() };
}

export async function saveNotifications(_: SaveState, form: FormData): Promise<SaveState> {
  let s;
  try {
    s = await guard();
  } catch {
    return { error: "test-mode" };
  }
  settings.notifications = {
    failedPayments: form.get("failedPayments") === "on",
    newOrganisations: form.get("newOrganisations") === "on",
    weeklySummary: form.get("weeklySummary") === "on",
    securityAlerts: form.get("securityAlerts") === "on",
  };
  logActivity({ actor: s.name, role: "operator", kind: "settingsSaved", target: "bildirimler", ip: await ip() });
  return { ok: true, at: Date.now() };
}

export async function setTwoFactor(on: boolean) {
  const s = await guard();
  settings.security.twoFactor = on;
  logActivity({ actor: s.name, role: "operator", kind: "settingsSaved", target: "iki-adimli-dogrulama", ip: await ip() });
  return on;
}

export async function endSession(id: string) {
  const s = await guard();
  const i = sessions.findIndex((x) => x.id === id && !x.current);
  if (i >= 0) sessions.splice(i, 1);
  logActivity({ actor: s.name, role: "operator", kind: "settingsSaved", target: "oturum-kapatildi", ip: await ip() });
  return sessions.map((x) => x.id);
}

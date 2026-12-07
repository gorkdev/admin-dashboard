import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { users } from "./demo/store";

/**
 * DEMO SIGN-IN. The template only checks that a session cookie exists.
 * Replace this module with real authentication (hashed passwords,
 * signed or server-side sessions, rate limiting) before any real use.
 */
export const SESSION_COOKIE = "oturum";
export const TEST_COOKIE = "test_kipi";

export const operator = { name: "Ayşe Yılmaz", initials: "AY", email: "ayse.yilmaz@example.com" };

export async function getSession() {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value === "demo" ? operator : null;
}

export async function requireSession() {
  const s = await getSession();
  if (!s) redirect("/giris");
  return s;
}

/** The user the operator is testing as, if test mode is on. */
export async function getTestUser() {
  const code = (await cookies()).get(TEST_COOKIE)?.value;
  return code ? (users.find((u) => u.code === code) ?? null) : null;
}

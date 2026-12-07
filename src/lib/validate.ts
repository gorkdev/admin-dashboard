/** Field checks shared by the browser (before sending) and the server (the real check). */

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type LoginFields = { email?: "required" | "format"; password?: "required" };

export function checkLogin(email: string, password: string): LoginFields {
  const f: LoginFields = {};
  if (!email.trim()) f.email = "required";
  else if (!EMAIL.test(email.trim())) f.email = "format";
  if (!password) f.password = "required";
  return f;
}

export const hasErrors = (f: object) => Object.keys(f).length > 0;

export type PersonFields = { name?: "short"; email?: "format"; org?: "required" };

/** Name and email, plus organisation when the form asks for one. */
export function checkPerson(name: string, email: string, org?: string | null): PersonFields {
  const f: PersonFields = {};
  if (name.trim().length < 2) f.name = "short";
  if (!EMAIL.test(email.trim())) f.email = "format";
  if (org !== undefined && !org) f.org = "required";
  return f;
}

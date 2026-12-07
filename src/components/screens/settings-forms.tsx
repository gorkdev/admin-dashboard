"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { endSession, saveNotifications, saveProfile, setTwoFactor, type SaveState } from "@/lib/actions";
import { applyPref, setPrefCookie } from "@/lib/cookie";
import { dateTime } from "@/lib/format";
import { PREF_COOKIES, type Locale, type Theme } from "@/lib/prefs-shared";
import type { Screens } from "@/lib/i18n-screens";
import type { Dict } from "@/lib/i18n";
import { PendingButton } from "@/components/ui/submit-button";
import { toast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, TextInput } from "@/components/ui/field";
import { checkPerson, hasErrors, type PersonFields } from "@/lib/validate";

type S = Screens["settings"];


function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="border-b pb-8 last:border-b-0">
      <h2 className="text-title font-semibold">{title}</h2>
      {hint && <p className="mt-1 text-muted">{hint}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function useSavedToast(state: SaveState, s: S) {
  useEffect(() => {
    if (state.ok) toast(s.saved);
    if (state.error === "test-mode") toast(s.testModeError, "error");
  }, [state, s]);
}

export function ProfileForm({ s, profile }: { s: S; profile: { name: string; email: string } }) {
  const [state, action, pending] = useActionState(saveProfile, {});
  const [fields, setFields] = useState<PersonFields>({});
  const [seen, setSeen] = useState(0);
  if (state.at && state.at !== seen) {
    setSeen(state.at);
    setFields(state.error === "name" ? { name: "short" } : state.error === "email" ? { email: "format" } : {});
  }
  useSavedToast(state, s);
  return (
    <form
      action={action}
      noValidate
      onSubmit={(e) => {
        const d = new FormData(e.currentTarget);
        const found = checkPerson(String(d.get("name") ?? ""), String(d.get("email") ?? ""));
        setFields(found);
        if (hasErrors(found)) e.preventDefault();
      }}
      className="grid gap-4"
    >
      <Field id="profile-name" label={s.name} error={fields.name ? s.nameError : null}>
        <TextInput id="profile-name" name="name" defaultValue={profile.name} autoComplete="name" invalid={Boolean(fields.name)} />
      </Field>
      <Field id="profile-email" label={s.email} error={fields.email ? s.emailError : null}>
        <TextInput id="profile-email" name="email" type="email" inputMode="email" defaultValue={profile.email} autoComplete="email" invalid={Boolean(fields.email)} />
      </Field>
      <div className="mt-2">
        <PendingButton pending={pending}>{s.save}</PendingButton>
      </div>
    </form>
  );
}

/** Switch for settings that apply at once. Spinner inside while saving. */
function Switch({ checked, pending, onChange, label }: { checked: boolean; pending: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-busy={pending}
      disabled={pending}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full border transition-colors ${
        checked ? "border-brand bg-brand" : "border-control bg-selected"
      } disabled:opacity-60`}
    >
      <span
        className={`grid size-[18px] place-items-center rounded-full bg-bg shadow-sm transition-transform ${checked ? "translate-x-[18px]" : "translate-x-[2px]"}`}
      >
        {pending && <LoaderCircle aria-hidden size={12} strokeWidth={2.5} className="spin text-muted" />}
      </span>
    </button>
  );
}

export function SecurityPanel({
  s,
  twoFactor,
  sessions,
  locale,
}: {
  s: S;
  twoFactor: boolean;
  sessions: { id: string; device: string; ip: string; lastSeen: string; current: boolean }[];
  locale: Locale;
}) {
  const [on, setOn] = useState(twoFactor);
  const [list, setList] = useState(sessions);
  const [pending2fa, start2fa] = useTransition();
  const [ending, setEnding] = useState<string | null>(null);
  const [asking, setAsk] = useState<(typeof sessions)[number] | null>(null);
  const [endPending, startEnd] = useTransition();
  function end(id: string) {
    setEnding(id);
    startEnd(async () => {
      try {
        const left = await endSession(id);
        setList((l) => l.filter((y) => left.includes(y.id)));
        toast(s.sessionEnded);
      } catch {
        toast(s.testModeError, "error");
      }
      setEnding(null);
      setAsk(null);
    });
  }

  return (
    <div className="grid gap-8">
      <Section title={s.twoFactor} hint={s.twoFactorHint}>
        <div className="flex items-center gap-3">
          <Switch
            checked={on}
            pending={pending2fa}
            label={s.twoFactor}
            onChange={(v) =>
              start2fa(async () => {
                try {
                  setOn(await setTwoFactor(v));
                  toast(v ? s.twoFactorOn : s.twoFactorOff);
                } catch {
                  toast(s.testModeError, "error");
                }
              })
            }
          />
          <span className="font-medium">{s.twoFactor}</span>
        </div>
      </Section>
      <Section title={s.sessions}>
        <ul>
          {list.map((x) => (
            <li key={x.id} className="flex flex-wrap items-center justify-between gap-3 border-b py-3 last:border-b-0">
              <span className="min-w-0">
                <span className="block font-medium">
                  {x.device}
                  {x.current && <span className="tag tag-success ml-2 align-middle">{s.thisDevice}</span>}
                </span>
                <span className="mono block text-muted">
                  {x.ip} · {dateTime(new Date(x.lastSeen), locale)}
                </span>
              </span>
              {!x.current && (
                <PendingButton
                  type="button"
                  className="btn-secondary h-8"
                  pending={ending === x.id}
                  disabled={ending !== null}
                  onClick={() => setAsk(x)}
                >
                  {s.endSession}
                </PendingButton>
              )}
            </li>
          ))}
        </ul>
      </Section>
      <ConfirmDialog
        open={asking !== null}
        title={s.endSessionTitle.replace("{device}", asking?.device ?? "")}
        body={s.endSessionBody}
        confirm={s.endSession}
        cancel={s.cancel}
        pending={endPending}
        onConfirm={() => asking && end(asking.id)}
        onCancel={() => setAsk(null)}
      />
    </div>
  );
}

export function NotificationsForm({ s, values }: { s: S; values: Record<string, boolean> }) {
  const [state, action, pending] = useActionState(saveNotifications, {});
  useSavedToast(state, s);
  const items = [
    ["failedPayments", s.nFailed, s.nFailedHint],
    ["newOrganisations", s.nOrgs, s.nOrgsHint],
    ["weeklySummary", s.nWeekly, s.nWeeklyHint],
    ["securityAlerts", s.nSecurity, s.nSecurityHint],
  ] as const;
  return (
    <form action={action}>
      <Section title={s.notifications}>
        <div className="grid gap-4">
          {items.map(([name, label, hint]) => (
            <label key={name} className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                name={name}
                defaultChecked={values[name]}
                className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-control accent-(--brand)"
              />
              <span>
                <span className="block font-medium">{label}</span>
                <span className="block text-muted">{hint}</span>
              </span>
            </label>
          ))}
        </div>
        <div className="mt-6">
          <PendingButton pending={pending}>{s.save}</PendingButton>
        </div>
      </Section>
    </form>
  );
}

export function AppearanceForm({ s, prefs, theme: initialTheme, locale }: { s: S; prefs: Dict["prefs"]; theme: Theme; locale: Locale }) {
  const [theme, setTheme] = useState(initialTheme);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const radio = "size-4 shrink-0 cursor-pointer accent-(--brand)";
  return (
    <div className="grid gap-8">
      <Section title={s.theme} hint={s.appearanceHint}>
        <div className="grid gap-3">
          {(["light", "dark", "system"] as const).map((t) => (
            <label key={t} className="flex cursor-pointer items-center gap-3">
              <input
                type="radio"
                name="theme"
                checked={theme === t}
                onChange={() => {
                  setTheme(t);
                  applyPref("theme", PREF_COOKIES.theme, t);
                }}
                className={radio}
              />
              <span className="font-medium">{prefs[t]}</span>
            </label>
          ))}
        </div>
      </Section>
      <Section title={s.language}>
        <div className="grid gap-3">
          {(["tr", "en"] as const).map((l) => (
            <label key={l} className={`flex items-center gap-3 ${pending ? "text-muted" : "cursor-pointer"}`}>
              <input
                type="radio"
                name="lang"
                checked={locale === l}
                disabled={pending}
                onChange={() => {
                  setPrefCookie(PREF_COOKIES.locale, l);
                  startTransition(() => router.refresh());
                }}
                className={radio}
              />
              <span className="font-medium">{l === "tr" ? "Türkçe" : "English"}</span>
              {pending && locale !== l && <LoaderCircle aria-hidden size={14} strokeWidth={2} className="spin" />}
            </label>
          ))}
        </div>
      </Section>
    </div>
  );
}

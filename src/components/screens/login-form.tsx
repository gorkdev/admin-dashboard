"use client";

import { useActionState, useRef, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { login, type LoginState } from "@/lib/actions";
import { checkLogin, hasErrors, type LoginFields } from "@/lib/validate";
import type { Screens } from "@/lib/i18n-screens";
import { PendingButton } from "@/components/ui/submit-button";
import { Field, Notice, TextInput } from "@/components/ui/field";

/**
 * Fields are checked before sending; each error sits under its own field.
 * Wrong credentials show one notice above the fields. No field gets focus on load.
 */
export function LoginForm({ s }: { s: Screens["login"] }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const [fields, setFields] = useState<LoginFields>({});
  const [show, setShow] = useState(false);
  const [notice, setNotice] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  // A new server answer replaces what the browser found.
  const [seen, setSeen] = useState(0);
  if (state.at && state.at !== seen) {
    setSeen(state.at);
    setFields(state.fields ?? {});
    setNotice(state.error === "invalid");
  }

  const emailMsg = fields.email === "required" ? s.emailRequired : fields.email === "format" ? s.emailFormat : null;
  const passwordMsg = fields.password ? s.passwordRequired : null;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const data = new FormData(e.currentTarget);
    const found = checkLogin(String(data.get("email") ?? ""), String(data.get("password") ?? ""));
    setNotice(false);
    setFields(found);
    if (hasErrors(found)) {
      e.preventDefault();
      // Focus follows the user's action: the first field to fix.
      form.current?.querySelector<HTMLInputElement>(found.email ? "#login-email" : "#login-password")?.focus();
    }
  }

  // Fixing a field clears its error as soon as it is valid.
  function onInput(name: keyof LoginFields) {
    if (!fields[name] || !form.current) return;
    const data = new FormData(form.current);
    const now = checkLogin(String(data.get("email") ?? ""), String(data.get("password") ?? ""));
    if (!now[name]) setFields((f) => ({ ...f, [name]: undefined }));
  }

  return (
    <form ref={form} action={action} onSubmit={onSubmit} noValidate className="grid gap-4">
      {notice && <Notice tone="danger">{s.invalid}</Notice>}
      <Field id="login-email" label={s.email} error={emailMsg}>
        <TextInput
          id="login-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="username"
          defaultValue={state.email}
          invalid={Boolean(emailMsg)}
          onInput={() => onInput("email")}
        />
      </Field>
      <Field id="login-password" label={s.password} error={passwordMsg}>
        <TextInput
          id="login-password"
          name="password"
          type={show ? "text" : "password"}
          autoComplete="current-password"
          invalid={Boolean(passwordMsg)}
          onInput={() => onInput("password")}
          end={
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? s.hide : s.show}
              aria-pressed={show}
              className="icon-btn size-9"
            >
              {show ? <EyeOff aria-hidden size={16} strokeWidth={1.75} /> : <Eye aria-hidden size={16} strokeWidth={1.75} />}
            </button>
          }
        />
      </Field>
      <PendingButton pending={pending} className="btn-primary mt-2 w-full">
        {s.submit}
      </PendingButton>
    </form>
  );
}

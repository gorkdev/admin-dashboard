"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { login } from "@/lib/actions";
import type { Screens } from "@/lib/i18n-screens";
import { PendingButton } from "@/components/ui/submit-button";

const inputCls =
  "h-10 w-full rounded-lg border bg-bg px-3 outline-none hover:border-control focus-visible:border-brand focus-visible:outline-none aria-invalid:border-danger";

/** No field gets focus on load: focus moves only when the user acts. */
export function LoginForm({ s }: { s: Screens["login"] }) {
  const [state, action, pending] = useActionState(login, {});
  const [show, setShow] = useState(false);
  const error = state.error ? s[state.error] : null;
  return (
    <form action={action} noValidate className="mt-6 grid gap-5">
      <label className="grid gap-1.5">
        <span className="font-medium">{s.email}</span>
        <input
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          defaultValue={state.email}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "login-error" : undefined}
          className={inputCls}
        />
      </label>
      <label className="grid gap-1.5">
        <span className="font-medium">{s.password}</span>
        <span className="relative">
          <input
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "login-error" : undefined}
            className={`${inputCls} pr-11`}
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? s.hide : s.show}
            aria-pressed={show}
            className="icon-btn absolute top-0.5 right-0.5 size-9"
          >
            {show ? <EyeOff aria-hidden size={16} strokeWidth={1.75} /> : <Eye aria-hidden size={16} strokeWidth={1.75} />}
          </button>
        </span>
      </label>
      {error && (
        <p id="login-error" role="alert" className="text-[13px] leading-[18px] text-danger">
          {error}
        </p>
      )}
      <PendingButton pending={pending} className="btn-primary w-full">
        {s.submit}
      </PendingButton>
    </form>
  );
}

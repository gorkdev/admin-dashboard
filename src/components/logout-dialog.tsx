"use client";

import { useState, useTransition } from "react";
import { logout } from "@/lib/actions";
import type { Screens } from "@/lib/i18n-screens";
import { ConfirmDialog } from "./ui/confirm-dialog";

/** Signing out asks first. Returns the opener and the dialog to render. */
export function useLogout(s: Screens["me"]) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const dialog = (
    <ConfirmDialog
      open={open}
      title={s.logoutTitle}
      body={s.logoutBody}
      confirm={s.logout}
      cancel={s.cancel}
      pending={pending}
      onConfirm={() => start(() => logout())}
      onCancel={() => setOpen(false)}
    />
  );
  return { ask: () => setOpen(true), dialog };
}

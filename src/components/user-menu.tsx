"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { ChevronsUpDown, LoaderCircle, LogOut, Settings } from "lucide-react";
import { logout } from "@/lib/actions";
import type { Screens } from "@/lib/i18n-screens";

function LogoutItem({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" role="menuitem" disabled={pending} className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left enabled:hover:bg-hover disabled:text-muted">
      {pending ? <LoaderCircle aria-hidden size={16} strokeWidth={2} className="spin text-muted" /> : <LogOut aria-hidden size={16} strokeWidth={1.75} className="text-muted" />}
      {label}
    </button>
  );
}

/** Operator block at the foot of the sidebar, with settings and sign-out. */
export function UserMenu({ name, initials, role, s }: { name: string; initials: string; role: string; s: Screens["me"] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      {open && (
        <div role="menu" aria-label={s.menu} className="popover absolute bottom-[calc(100%+8px)] left-0 z-40 w-56 rounded-xl bg-bg p-1.5 shadow-pop">
          <Link href="/ayarlar" role="menuitem" onClick={() => setOpen(false)} className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 hover:bg-hover">
            <Settings aria-hidden size={16} strokeWidth={1.75} className="text-muted" />
            {s.settings}
          </Link>
          <form action={logout}>
            <LogoutItem label={s.logout} />
          </form>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={s.menu}
        aria-expanded={open}
        aria-haspopup="menu"
        className="nav-item relative flex w-full items-center gap-2.5 rounded-lg px-1 py-1 text-left transition-colors hover:bg-hover"
      >
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border bg-bg text-[11px] font-semibold text-muted">
          {initials}
        </span>
        <span className="me-text min-w-0 flex-1">
          <span className="block truncate text-[13px] leading-[18px] font-medium">{name}</span>
          <span className="block truncate text-xs leading-4 text-muted">{role}</span>
        </span>
        <ChevronsUpDown aria-hidden size={16} strokeWidth={1.75} className="me-text shrink-0 text-muted" />
        <span className="nav-tip" aria-hidden>{name}</span>
      </button>
    </div>
  );
}

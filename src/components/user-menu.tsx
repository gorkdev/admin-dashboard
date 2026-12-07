"use client";

import { usePresence } from "./ui/use-presence";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronsUpDown, LogOut, Settings } from "lucide-react";
import { useLogout } from "./logout-dialog";
import type { Screens } from "@/lib/i18n-screens";

/** Operator block at the foot of the sidebar, with settings and sign-out. */
export function UserMenu({ name, initials, role, s }: { name: string; initials: string; role: string; s: Screens["me"] }) {
  const [open, setOpen] = useState(false);
  const menu = usePresence(open);
  const { ask, dialog } = useLogout(s);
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
      {menu.mounted && (
        <div role="menu" aria-label={s.menu} data-leaving={menu.leaving} className="popover absolute bottom-[calc(100%+8px)] left-0 z-40 w-56 rounded-xl bg-bg p-1.5 shadow-pop">
          <Link href="/ayarlar" role="menuitem" onClick={() => setOpen(false)} className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 hover:bg-hover">
            <Settings aria-hidden size={16} strokeWidth={1.75} className="text-muted" />
            {s.settings}
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              ask();
            }}
            className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left hover:bg-hover"
          >
            <LogOut aria-hidden size={16} strokeWidth={1.75} className="text-muted" />
            {s.logout}
          </button>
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
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border bg-bg text-micro font-semibold text-muted">
          {initials}
        </span>
        <span className="me-text min-w-0 flex-1">
          <span className="block truncate text-small font-medium">{name}</span>
          <span className="block truncate text-caption text-muted">{role}</span>
        </span>
        <ChevronsUpDown aria-hidden size={16} strokeWidth={1.75} className="me-text shrink-0 text-muted" />
        <span className="nav-tip" aria-hidden>{name}</span>
      </button>
      {dialog}
    </div>
  );
}

import Link from "next/link";
import { NavLinks } from "./nav-links";
import { Logo } from "./logo";
import type { Dict } from "@/lib/i18n";

export function Sidebar({ dict, user }: { dict: Dict; user: { name: string; initials: string } }) {
  return (
    <aside className="sidebar fixed inset-y-0 left-0 z-30 hidden flex-col overflow-hidden border-r bg-sunken lg:flex">
      <div className="flex h-(--topbar-h) shrink-0 items-center border-b px-[18px]">
        <Link href="/" aria-label={dict.product} className="min-w-0 rounded-md">
          <Logo name={dict.product} />
        </Link>
      </div>
      <div className="sidebar-scroll flex-1 overflow-x-hidden overflow-y-auto px-3 py-2">
        <NavLinks labels={dict.nav} collapsible />
      </div>
      <div className="shrink-0 border-t p-3">
        <div className="flex items-center gap-2.5 px-1 py-1">
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-full border bg-bg text-[11px] font-semibold text-muted"
          >
            {user.initials}
          </span>
          <span className="me-text min-w-0">
            <span className="block truncate text-[13px] leading-[18px] font-medium">{user.name}</span>
            <span className="block truncate text-xs leading-4 text-muted">{dict.role}</span>
          </span>
        </div>
      </div>
    </aside>
  );
}

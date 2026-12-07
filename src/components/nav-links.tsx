"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  FileText,
  History,
  House,
  ReceiptText,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import { isActive, navGroups, type NavKey } from "@/lib/nav";
import type { Dict } from "@/lib/i18n";

const icons: Record<NavKey, LucideIcon> = {
  today: House,
  users: Users,
  organisations: Building2,
  payments: ReceiptText,
  invoices: FileText,
  activity: History,
  settings: Settings,
};

/**
 * Navigation rows. `collapsible` rows hide their text when the sidebar
 * is collapsed and show a name tip instead.
 */
export function NavLinks({
  labels,
  collapsible = false,
  onNavigate,
}: {
  labels: Dict["nav"];
  collapsible?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={labels.general} className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
      {navGroups.map((group, i) => (
        <div key={group.label} className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
          <div className={`relative h-7 ${i === 0 ? "" : "mt-4"}`}>
            <span className="nav-label absolute inset-x-0 bottom-1 px-2.5 text-xs leading-4 font-medium text-muted">
              {labels[group.label]}
            </span>
            {collapsible && i > 0 && (
              <span aria-hidden className="nav-divider absolute inset-x-2 bottom-3 h-px bg-line" />
            )}
          </div>
          {group.items.map((item) => {
            const Icon = icons[item.key];
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                aria-label={collapsible ? labels[item.key] : undefined}
                className={`nav-item group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 font-medium transition-colors ${
                  active
                    ? "bg-bg text-fg shadow-[0_0_0_1px_var(--line)]"
                    : "text-muted hover:bg-hover hover:text-fg"
                }`}
              >
                <Icon
                  aria-hidden
                  size={18}
                  strokeWidth={1.75}
                  className={`shrink-0 ${active ? "text-brand" : ""}`}
                />
                <span className="nav-text truncate">{labels[item.key]}</span>
                {collapsible && <span className="nav-tip" aria-hidden>{labels[item.key]}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

import type { Dict } from "./i18n";

export type NavKey = Exclude<keyof Dict["nav"], "general" | "admin" | "collapse" | "expand" | "open" | "close">;

export const navGroups: { label: "general" | "admin"; items: { key: NavKey; href: string }[] }[] = [
  {
    label: "general",
    items: [
      { key: "today", href: "/" },
      { key: "users", href: "/kullanicilar" },
      { key: "organisations", href: "/kurumlar" },
      { key: "payments", href: "/tahsilatlar" },
      { key: "invoices", href: "/faturalar" },
    ],
  },
  {
    label: "admin",
    items: [
      { key: "activity", href: "/islem-kaydi" },
      { key: "settings", href: "/ayarlar" },
    ],
  },
];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

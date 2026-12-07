"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LogOut, Menu, PanelLeft, Search, X } from "lucide-react";
import { useLogout } from "./logout-dialog";
import type { Screens } from "@/lib/i18n-screens";
import { useRouter } from "next/navigation";
import { NavLinks } from "./nav-links";
import { Logo } from "./logo";
import { PrefsMenu } from "./prefs-menu";
import { applyPref } from "@/lib/cookie";
import { PREF_COOKIES, type Locale, type SidebarState, type Theme } from "@/lib/prefs-shared";
import type { Dict } from "@/lib/i18n";

type Labels = Pick<Dict, "product" | "nav" | "search" | "prefs">;

export function Topbar({
  labels,
  me,
  sidebar,
  theme,
  locale,
}: {
  labels: Labels;
  me: Screens["me"];
  sidebar: SidebarState;
  theme: Theme;
  locale: Locale;
}) {
  const [collapsed, setCollapsed] = useState(sidebar === "collapsed");
  const [drawer, setDrawer] = useState(false);
  const { ask, dialog } = useLogout(me);
  const searchRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  function toggleSidebar() {
    const next = !collapsed;
    setCollapsed(next);
    applyPref("sidebar", PREF_COOKIES.sidebar, next ? "collapsed" : "expanded");
  }

  // "/" focuses search, unless the user is typing somewhere.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return;
      e.preventDefault();
      searchRef.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Mobile menu: Escape closes it and the page does not scroll behind it.
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [drawer]);

  function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q")?.toString().trim() ?? "";
    router.push(q ? `/arama?q=${encodeURIComponent(q)}` : "/arama");
  }

  return (
    <header className="sticky top-(--strip-h,0px) z-20 flex h-(--topbar-h) items-center gap-3 border-b bg-bg px-4 lg:px-8">
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label={collapsed ? labels.nav.expand : labels.nav.collapse}
        aria-expanded={!collapsed}
        className="icon-btn -ml-2 hidden lg:grid"
      >
        <PanelLeft aria-hidden size={18} strokeWidth={1.75} />
      </button>

      <Link href="/" className="rounded-md lg:hidden" aria-label={labels.product}>
        <Logo name={labels.product} />
      </Link>

      <form role="search" onSubmit={onSearch} className="relative hidden w-80 md:block">
        <Search
          aria-hidden
          size={16}
          strokeWidth={1.75}
          className="pointer-events-none absolute top-2.5 left-2.5 text-muted"
        />
        <input
          ref={searchRef}
          name="q"
          type="search"
          autoComplete="off"
          aria-label={labels.search.label}
          placeholder={labels.search.placeholder}
          className="h-9 w-full rounded-lg border bg-sunken pr-10 pl-[34px] outline-none placeholder:text-muted hover:border-control focus-visible:border-brand focus-visible:outline-none"
        />
        <kbd
          aria-hidden
          className="pointer-events-none absolute top-2 right-2 grid h-5 min-w-5 place-items-center rounded border border-b-2 bg-bg px-1 font-mono text-micro text-muted"
        >
          /
        </kbd>
      </form>

      <div className="ml-auto flex items-center gap-1">
        <Link href="/arama" aria-label={labels.search.label} className="icon-btn md:hidden">
          <Search aria-hidden size={18} strokeWidth={1.75} />
        </Link>
        <PrefsMenu labels={labels.prefs} theme={theme} locale={locale} />
        <button
          type="button"
          onClick={() => setDrawer(true)}
          aria-label={labels.nav.open}
          aria-expanded={drawer}
          aria-controls="mobile-menu"
          className="icon-btn -mr-2 lg:hidden"
        >
          <Menu aria-hidden size={20} strokeWidth={1.75} />
        </button>
      </div>

      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={labels.nav.general}
        data-open={drawer}
        inert={!drawer}
        className="drawer fixed inset-0 z-50 flex flex-col bg-bg lg:hidden"
      >
        <div className="flex h-(--topbar-h) shrink-0 items-center justify-between border-b px-4">
          <Logo name={labels.product} />
          <button
            type="button"
            onClick={() => setDrawer(false)}
            aria-label={labels.nav.close}
            className="icon-btn -mr-2"
          >
            <X aria-hidden size={20} strokeWidth={1.75} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <NavLinks labels={labels.nav} onNavigate={() => setDrawer(false)} />
        </div>
        <div className="shrink-0 border-t p-4">
          <button
            type="button"
            onClick={() => {
              setDrawer(false);
              ask();
            }}
            className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 font-medium text-muted hover:bg-hover hover:text-fg">
            <LogOut aria-hidden size={18} strokeWidth={1.75} />
            {me.logout}
          </button>
        </div>
      </div>
      {dialog}
    </header>
  );
}

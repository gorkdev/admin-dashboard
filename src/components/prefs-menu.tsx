"use client";

import { usePresence } from "./ui/use-presence";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle, Monitor, Moon, Sun } from "lucide-react";
import { applyPref, setPrefCookie } from "@/lib/cookie";
import { PREF_COOKIES, type Locale, type Theme } from "@/lib/prefs-shared";
import type { Dict } from "@/lib/i18n";

const themeIcons = { light: Sun, dark: Moon, system: Monitor } as const;
const languages: { value: Locale; label: string }[] = [
  { value: "tr", label: "Türkçe" },
  { value: "en", label: "English" },
];

export function PrefsMenu({
  labels,
  theme: initialTheme,
  locale,
}: {
  labels: Dict["prefs"];
  theme: Theme;
  locale: Locale;
}) {
  const [open, setOpen] = useState(false);
  const menu = usePresence(open);
  const [theme, setTheme] = useState(initialTheme);
  const [pendingLocale, setPendingLocale] = useState<Locale | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function chooseTheme(next: Theme) {
    setTheme(next);
    applyPref("theme", PREF_COOKIES.theme, next);
  }

  // The language comes from the server, so the page reloads its data.
  // The row keeps its size and shows a spinner until the new text arrives.
  function chooseLocale(next: Locale) {
    if (next === locale || isPending) return;
    setPrefCookie(PREF_COOKIES.locale, next);
    setPendingLocale(next);
    startTransition(() => router.refresh());
  }

  const ThemeIcon = themeIcons[theme];

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={labels.button}
        aria-expanded={open}
        aria-haspopup="menu"
        className="icon-btn"
      >
        <ThemeIcon aria-hidden size={18} strokeWidth={1.75} />
      </button>
      {menu.mounted && (
        <div role="menu" aria-label={labels.button} data-leaving={menu.leaving} className="popover absolute top-11 right-0 z-40 w-56 rounded-xl bg-bg p-1.5 shadow-pop">
          <p className="px-2.5 pt-1.5 pb-1 text-caption font-medium text-muted">{labels.theme}</p>
          {(["light", "dark", "system"] as const).map((t) => {
            const Icon = themeIcons[t];
            return (
              <button
                key={t}
                type="button"
                role="menuitemradio"
                aria-checked={theme === t}
                onClick={() => chooseTheme(t)}
                className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left hover:bg-hover"
              >
                <Icon aria-hidden size={16} strokeWidth={1.75} className="text-muted" />
                <span className="flex-1">{labels[t]}</span>
                {theme === t && <Check aria-hidden size={16} strokeWidth={2} className="text-brand" />}
              </button>
            );
          })}
          <div className="my-1.5 h-px bg-line" />
          <p className="px-2.5 pt-1 pb-1 text-caption font-medium text-muted">{labels.language}</p>
          {languages.map((l) => {
            const loading = isPending && pendingLocale === l.value;
            return (
              <button
                key={l.value}
                type="button"
                role="menuitemradio"
                aria-checked={locale === l.value}
                aria-busy={loading}
                disabled={isPending}
                onClick={() => chooseLocale(l.value)}
                className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left enabled:hover:bg-hover disabled:text-muted"
              >
                <span className="flex-1">{l.label}</span>
                {loading ? (
                  <LoaderCircle aria-hidden size={16} strokeWidth={2} className="spin text-muted" />
                ) : (
                  locale === l.value && <Check aria-hidden size={16} strokeWidth={2} className="text-brand" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

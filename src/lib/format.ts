import type { Locale } from "./prefs-shared";

const intlLocale: Record<Locale, string> = { tr: "tr-TR", en: "en-GB" };

/** 18.420,50 TL (tr) or 18,420.50 TL (en). Whole amounts drop the kuruş: 1.500 TL. */
export function money(value: number, locale: Locale, fractionDigits?: number) {
  if (fractionDigits === undefined) fractionDigits = Math.round(value * 100) % 100 === 0 ? 0 : 2;
  const n = new Intl.NumberFormat(intlLocale[locale], {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
  return `${n} TL`;
}

export function count(value: number, locale: Locale) {
  return new Intl.NumberFormat(intlLocale[locale]).format(value);
}

export function percent(value: number, locale: Locale) {
  const n = new Intl.NumberFormat(intlLocale[locale], {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(Math.abs(value));
  return locale === "tr" ? `%${n}` : `${n}%`;
}

export function longDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Istanbul",
  }).format(date);
}

/** 07.12.2026 14:12 (tr) or 07/12/2026 14:12 (en). */
export function dateTime(date: Date, locale: Locale) {
  const parts = new Intl.DateTimeFormat(intlLocale[locale], {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Istanbul",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const sep = locale === "tr" ? "." : "/";
  return `${get("day")}${sep}${get("month")}${sep}${get("year")} ${get("hour")}:${get("minute")}`;
}

export function time(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Istanbul",
  }).format(date);
}

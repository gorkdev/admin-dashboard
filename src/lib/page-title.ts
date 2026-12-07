import type { Metadata } from "next";
import { getPrefs } from "./prefs";
import { getDict } from "./i18n";
import type { NavKey } from "./nav";

export function pageTitle(page: NavKey) {
  return async (): Promise<Metadata> => {
    const { locale } = await getPrefs();
    return { title: getDict(locale).nav[page] };
  };
}

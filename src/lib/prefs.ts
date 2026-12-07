import { cookies } from "next/headers";

import { PREF_COOKIES, type Locale, type SidebarState, type Theme } from "./prefs-shared";

export { PREF_COOKIES, type Locale, type SidebarState, type Theme };

export async function getPrefs(): Promise<{ theme: Theme; locale: Locale; sidebar: SidebarState }> {
  const store = await cookies();
  const theme = store.get(PREF_COOKIES.theme)?.value;
  const locale = store.get(PREF_COOKIES.locale)?.value;
  const sidebar = store.get(PREF_COOKIES.sidebar)?.value;
  return {
    theme: theme === "light" || theme === "dark" ? theme : "system",
    locale: locale === "en" ? "en" : "tr",
    sidebar: sidebar === "collapsed" ? "collapsed" : "expanded",
  };
}

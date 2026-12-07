export type Theme = "light" | "dark" | "system";
export type Locale = "tr" | "en";
export type SidebarState = "expanded" | "collapsed";

export const PREF_COOKIES = {
  theme: "theme",
  locale: "lang",
  sidebar: "sidebar",
} as const;

/** Client side: store a preference for one year. */
export function setPrefCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; SameSite=Lax`;
}

/** Client side: apply a preference to <html> and remember it. */
export function applyPref(attribute: "theme" | "sidebar", cookie: string, value: string) {
  document.documentElement.dataset[attribute] = value;
  setPrefCookie(cookie, value);
}

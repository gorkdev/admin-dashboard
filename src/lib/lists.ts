/** Shared list contract between server pages, the list API and client lists. */
export const PAGE_SIZE = 20;

export type ListKind = "kullanicilar" | "kurumlar" | "tahsilatlar" | "faturalar" | "islem-kaydi";

/** URL parameter names, in Turkish like the paths. */
export const LIST_PARAMS = ["ara", "durum", "rol", "kurum", "tur"] as const;
export type ListParam = (typeof LIST_PARAMS)[number];
export type ListQuery = Partial<Record<ListParam, string>>;

export type ListPage<T> = {
  items: T[];
  total: number;
  counts: Record<string, number>;
  nextPage: number | null;
};

export function readQuery(sp: Record<string, string | string[] | undefined>): ListQuery {
  const q: ListQuery = {};
  for (const k of LIST_PARAMS) {
    const v = sp[k];
    const s = (Array.isArray(v) ? v[0] : v)?.slice(0, 100);
    if (s) q[k] = s;
  }
  return q;
}

export function queryString(q: ListQuery) {
  const p = new URLSearchParams();
  for (const k of LIST_PARAMS) if (q[k]) p.set(k, q[k]!);
  return p.toString();
}

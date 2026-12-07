"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { queryString, type ListKind, type ListPage, type ListQuery } from "@/lib/lists";

type Entry<T> = { key: string; items: T[]; total: number; counts: Record<string, number>; nextPage: number | null; scrollY: number; at: number };

/**
 * Short-lived client cache, so coming back to a list does not query it
 * again and opens at the same scroll position.
 */
const cache = new Map<string, Entry<unknown>>();
const TTL = 2 * 60 * 1000;

export function useInfiniteList<T>(kind: ListKind, query: ListQuery, initial: ListPage<T>) {
  const key = `${kind}?${queryString(query)}`;
  const init = (): Entry<T> => {
    const hit = cache.get(key) as Entry<T> | undefined;
    if (hit && Date.now() - hit.at < TTL) return hit;
    return { key, ...initial, scrollY: 0, at: Date.now() };
  };
  const [state, setState] = useState<Entry<T>>(init);
  // A new filter brings a new first page from the server: start over.
  if (state.key !== key) setState(init());
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [sentinelEl, sentinel] = useState<HTMLDivElement | null>(null);
  const busy = useRef(false);
  const stateRef = useRef(state);

  // Keep the cache in step with what is on screen.
  useEffect(() => {
    stateRef.current = state;
    cache.set(key, state as Entry<unknown>);
  }, [key, state]);

  // Restore the scroll position once, then keep recording it.
  useEffect(() => {
    if (state.scrollY > 0) requestAnimationFrame(() => window.scrollTo(0, state.scrollY));
    let t = 0;
    const onScroll = () => {
      cancelAnimationFrame(t);
      t = requestAnimationFrame(() => {
        const s = cache.get(key);
        if (s) s.scrollY = window.scrollY;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
    // Only on mount for this key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const loadMore = useCallback(async () => {
    const current = stateRef.current;
    if (busy.current || current.nextPage === null) return;
    busy.current = true;
    setLoading(true);
    setFailed(false);
    try {
      const qs = queryString(query);
      const res = await fetch(`/api/liste/${kind}?sayfa=${current.nextPage}${qs ? `&${qs}` : ""}`, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const page = (await res.json()) as ListPage<T>;
      setState((s) => ({ ...s, items: [...s.items, ...page.items], nextPage: page.nextPage, total: page.total, counts: page.counts, at: Date.now() }));
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [kind, query]);

  // Load the next page when the end of the list scrolls into view.
  useEffect(() => {
    const el = sentinelEl;
    if (!el) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && !failed && loadMore(), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore, failed, sentinelEl]);

  const updateItem = useCallback((match: (t: T) => boolean, next: T) => {
    setState((s) => ({ ...s, items: s.items.map((t) => (match(t) ? next : t)) }));
  }, []);

  const prepend = useCallback((item: T) => {
    setState((s) => ({ ...s, items: [item, ...s.items], total: s.total + 1 }));
  }, []);

  return { ...state, loading, failed, sentinel, loadMore, updateItem, prepend };
}

"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useRef } from "react";

/**
 * The open record lives in the address as ?kayit=<code in lower case>,
 * so a record can be linked. Opening and closing do not reload the list.
 */
export function useRecordParam() {
  const params = useSearchParams();
  const pushed = useRef(false);
  const open = params.get("kayit")?.toUpperCase() ?? null;

  const show = useCallback((code: string) => {
    const p = new URLSearchParams(window.location.search);
    p.set("kayit", code.toLowerCase());
    window.history.pushState(null, "", `?${p.toString()}`);
    pushed.current = true;
  }, []);

  const hide = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
      return;
    }
    const p = new URLSearchParams(window.location.search);
    p.delete("kayit");
    const qs = p.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, []);

  const href = (code: string) => {
    const p = new URLSearchParams(params.toString());
    p.set("kayit", code.toLowerCase());
    return `?${p.toString()}`;
  };

  return { open, show, hide, href };
}

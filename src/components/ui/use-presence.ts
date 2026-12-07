"use client";

import { useEffect, useState } from "react";

/** Keeps an element mounted while its closing animation plays. */
export function usePresence(open: boolean, ms = 120) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  useEffect(() => {
    if (open || !mounted) return;
    const t = setTimeout(() => setMounted(false), ms);
    return () => clearTimeout(t);
  }, [open, mounted, ms]);
  return { mounted, leaving: mounted && !open };
}

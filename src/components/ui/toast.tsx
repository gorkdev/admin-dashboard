"use client";

import { useEffect, useState } from "react";
import { CircleCheck, TriangleAlert } from "lucide-react";

type Toast = { id: number; text: string; tone: "success" | "error"; leaving?: boolean };
const EVENT = "app:toast";

/** Show a short message at the bottom of the screen. */
export function toast(text: string, tone: Toast["tone"] = "success") {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { text, tone } }));
}

export function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(() => {
    let id = 0;
    const on = (e: Event) => {
      const t = { id: ++id, ...(e as CustomEvent).detail } as Toast;
      setItems((s) => [...s, t]);
      setTimeout(() => setItems((s) => s.map((x) => (x.id === t.id ? { ...x, leaving: true } : x))), 3500);
      setTimeout(() => setItems((s) => s.filter((x) => x.id !== t.id)), 3620);
    };
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-4 left-1/2 z-[60] grid -translate-x-1/2 gap-2">
      {items.map((t) => (
        <div key={t.id} role="status" data-leaving={t.leaving ?? false} className="popover flex items-center gap-2.5 rounded-xl bg-bg px-4 py-2.5 font-medium shadow-pop">
          {t.tone === "success" ? (
            <CircleCheck aria-hidden size={16} strokeWidth={2} className="text-success" />
          ) : (
            <TriangleAlert aria-hidden size={16} strokeWidth={2} className="text-danger" />
          )}
          {t.text}
        </div>
      ))}
    </div>
  );
}

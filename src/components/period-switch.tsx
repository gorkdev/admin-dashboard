"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";

/**
 * Segmented period control. The period lives in the address (?donem=30-gun)
 * so the view can be shared. While the new figures load, the chosen segment
 * keeps its size and shows a spinner.
 */
export function PeriodSwitch<P extends string>({
  options,
  value,
  label,
}: {
  options: { value: P; label: string }[];
  value: P;
  label: string;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [target, setTarget] = useState<P | null>(null);

  function choose(next: P) {
    if (next === value || isPending) return;
    const q = new URLSearchParams(params.toString());
    q.set("donem", next);
    setTarget(next);
    startTransition(() => router.replace(`?${q.toString()}`, { scroll: false }));
  }

  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg border bg-sunken p-0.5">
      {options.map((o) => {
        const selected = o.value === value;
        const loading = isPending && target === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={selected}
            aria-busy={loading}
            disabled={isPending}
            onClick={() => choose(o.value)}
            className={`relative h-8 rounded-md px-3 text-[13px] font-medium whitespace-nowrap transition-colors ${
              selected ? "bg-bg text-fg shadow-[0_0_0_1px_var(--line)]" : "text-muted enabled:hover:text-fg"
            } ${loading ? "text-muted" : ""}`}
          >
            <span className={loading ? "invisible" : ""}>{o.label}</span>
            {loading && (
              <span className="absolute inset-0 grid place-items-center">
                <LoaderCircle aria-hidden size={14} strokeWidth={2} className="spin" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

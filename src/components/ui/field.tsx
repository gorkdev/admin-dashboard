"use client";

import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { ChevronDown, CircleAlert, CircleCheck, Info, LoaderCircle, TriangleAlert } from "lucide-react";

/**
 * The one form field set: every text input and select in the app comes from here,
 * so height, border, radius, focus and error look the same on every form.
 * Search boxes in the top bar and list toolbar are the only exception (compact, with an icon).
 */

const control =
  "w-full rounded-lg border bg-bg text-body outline-none transition-colors placeholder:text-muted hover:border-control focus-visible:border-brand focus-visible:outline-none aria-invalid:border-danger disabled:cursor-not-allowed disabled:text-muted";

/** Error under a field: icon on the first line, polite wording. */
export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="flex gap-1.5 text-small text-danger">
      <CircleAlert aria-hidden size={14} strokeWidth={2} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

/** Label, control and error, stacked on a fixed rhythm (label 6 px above, error 6 px below). */
export function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="w-fit font-medium">
        {label}
      </label>
      {children}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

type InputProps = Omit<ComponentProps<"input">, "className"> & { invalid?: boolean; end?: ReactNode };

/** Text input. `end` holds a trailing button (show password) inside the box. */
export function TextInput({ id, invalid, end, ...rest }: InputProps) {
  const input = (
    <input
      id={id}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${id}-error` : undefined}
      className={`${control} h-10 px-3 ${end ? "pr-11" : ""}`}
      {...rest}
    />
  );
  if (!end) return input;
  return (
    <div className="relative">
      {input}
      <div className="absolute inset-y-0 right-0.5 flex items-center">{end}</div>
    </div>
  );
}

type SelectProps = Omit<ComponentProps<"select">, "className"> & {
  invalid?: boolean;
  /** Compact height for filter rows. */
  compact?: boolean;
  pending?: boolean;
};

/** Native select with the shared chevron, and a spinner in its place while a change loads. */
export function Select({ id, invalid, compact, pending, children, ...rest }: SelectProps) {
  return (
    <div className="relative">
      <select
        id={id}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid && id ? `${id}-error` : undefined}
        className={`${control} appearance-none pr-9 pl-3 ${compact ? "h-9" : "h-10"}`}
        {...rest}
      >
        {children}
      </select>
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted">
        {pending ? (
          <LoaderCircle aria-hidden size={16} strokeWidth={2} className="spin" />
        ) : (
          <ChevronDown aria-hidden size={16} strokeWidth={1.75} />
        )}
      </span>
    </div>
  );
}

const tones = {
  danger: { bg: "bg-danger-soft", fg: "text-danger", Icon: TriangleAlert },
  warning: { bg: "bg-warning-soft", fg: "text-warning", Icon: TriangleAlert },
  info: { bg: "bg-info-soft", fg: "text-info", Icon: Info },
  success: { bg: "bg-success-soft", fg: "text-success", Icon: CircleCheck },
} as const;

/**
 * The one notice box for form and panel messages. No border, no outer margin.
 * The icon shows for one or two lines and drops at three or more, measured on screen.
 */
export function Notice({ tone = "info", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  const { bg, fg, Icon } = tones[tone];
  const text = useRef<HTMLDivElement>(null);
  const [long, setLong] = useState(false);
  useLayoutEffect(() => {
    const el = text.current;
    if (!el) return;
    const measure = () => {
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 18;
      // Count lines as if the icon (16 px + 10 px gap) were shown, so hiding it cannot flip the result back.
      const iconShown = el.previousElementSibling !== null;
      const w = el.clientWidth;
      const lines = (el.scrollHeight / lh) * (iconShown ? 1 : w / Math.max(1, w - 26));
      setLong(Math.ceil(lines - 0.05) > 2);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-small ${bg}`}>
      {!long && <Icon aria-hidden size={16} strokeWidth={2} className={`shrink-0 ${fg}`} />}
      <div ref={text} className="min-w-0 flex-1">
        {children}
      </div>
    </div>
  );
}

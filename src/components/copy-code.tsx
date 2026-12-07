"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** A record code people copy into other tools. */
export function CopyCode({ code, label, done }: { code: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`${label}: ${code}`}
      className="group/copy inline-flex items-center gap-1.5 rounded-md font-mono text-[13px] font-medium text-fg"
    >
      {code}
      <span aria-live="polite" className="sr-only">
        {copied ? done : ""}
      </span>
      {copied ? (
        <Check aria-hidden size={14} strokeWidth={2} className="text-success" />
      ) : (
        <Copy
          aria-hidden
          size={14}
          strokeWidth={1.75}
          className="text-muted opacity-0 transition-opacity group-hover/copy:opacity-100 group-focus-visible/copy:opacity-100"
        />
      )}
    </button>
  );
}

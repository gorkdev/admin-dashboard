"use client";

import type { ReactNode } from "react";
import { LoaderCircle } from "lucide-react";

/** Button that keeps its size and shows a spinner while its request runs. */
export function PendingButton({
  pending,
  children,
  className = "btn-primary",
  type = "submit",
  onClick,
  disabled,
  form,
}: {
  pending: boolean;
  children: ReactNode;
  className?: string;
  type?: "submit" | "button";
  onClick?: () => void;
  disabled?: boolean;
  form?: string;
}) {
  return (
    <button type={type} form={form} onClick={onClick} disabled={pending || disabled} aria-busy={pending} className={`btn relative ${className}`}>
      <span className={`inline-flex items-center gap-2 ${pending ? "invisible" : ""}`}>{children}</span>
      {pending && (
        <span className="absolute inset-0 grid place-items-center">
          <LoaderCircle aria-hidden size={16} strokeWidth={2} className="spin" />
        </span>
      )}
    </button>
  );
}

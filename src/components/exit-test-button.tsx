"use client";

import { useFormStatus } from "react-dom";
import { PendingButton } from "./ui/submit-button";

export function ExitTestButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <PendingButton pending={pending} className="btn-secondary h-7 shrink-0 px-2.5 text-[13px]">
      {label}
    </PendingButton>
  );
}

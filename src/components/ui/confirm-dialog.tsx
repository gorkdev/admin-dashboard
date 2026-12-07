"use client";

import { useEffect, useRef } from "react";
import { LoaderCircle } from "lucide-react";

/** Native modal dialog for actions that need a second look. */
export function ConfirmDialog({
  open,
  title,
  body,
  confirm,
  cancel,
  danger,
  pending,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirm: string;
  cancel: string;
  danger?: boolean;
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      // Focus the dialog itself, so no button shows a ring before the user acts.
      d.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) onCancel();
      }}
      className="m-auto w-[min(420px,calc(100%-32px))] rounded-xl bg-bg p-0 outline-none text-fg shadow-pop backdrop:bg-overlay"
    >
      <div className="p-6">
        <h2 className="text-title font-semibold">{title}</h2>
        <p className="mt-2 text-muted">{body}</p>
      </div>
      <div className="flex justify-end gap-2 border-t px-6 py-4">
        <button type="button" onClick={onCancel} disabled={pending} className="btn btn-secondary">
          {cancel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={pending}
          aria-busy={pending}
          className={`btn relative ${danger ? "btn-danger" : "btn-primary"}`}
        >
          <span className={pending ? "invisible" : ""}>{confirm}</span>
          {pending && (
            <span className="absolute inset-0 grid place-items-center">
              <LoaderCircle aria-hidden size={16} strokeWidth={2} className="spin" />
            </span>
          )}
        </button>
      </div>
    </dialog>
  );
}

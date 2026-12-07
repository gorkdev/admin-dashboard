"use client";

export function RetryButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => location.reload()} className="btn btn-primary">
      {label}
    </button>
  );
}

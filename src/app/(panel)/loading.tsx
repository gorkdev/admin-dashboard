/** Shown while a screen's first page loads on the server. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="border-b pb-5">
        <div className="h-9 w-48 animate-pulse rounded-lg bg-selected" />
      </div>
      <div className="mt-6 h-9 w-full max-w-xl animate-pulse rounded-lg bg-selected" />
      <div className="mt-6 grid gap-2">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-[52px] animate-pulse rounded-lg bg-selected" />
        ))}
      </div>
    </div>
  );
}

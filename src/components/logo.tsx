/** Product mark: the only place besides the brand colour that changes per product. */
export function Logo({ name, showName = true }: { name: string; showName?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden
        className="grid size-7 shrink-0 place-items-center rounded-[7px] bg-brand text-[13px] font-semibold text-on-brand"
      >
        {name.charAt(0)}
      </span>
      {showName && (
        <span className="nav-text truncate text-[15px] font-semibold tracking-[-0.01em]">{name}</span>
      )}
    </span>
  );
}

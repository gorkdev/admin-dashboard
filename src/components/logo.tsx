/**
 * Product mark: the only place besides the brand colour that changes per product.
 * Placeholder mark: a panel drawn as a sidebar and a top bar, with one point of focus.
 */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 256 256" className="shrink-0">
      <rect width="256" height="256" rx="60" fill="var(--brand)" />
      <path
        fill="var(--on-brand)"
        d="M78 56H178A22 22 0 0 1 178 100H110A10 10 0 0 0 100 110V178A22 22 0 0 1 56 178V78A22 22 0 0 1 78 56Z"
      />
      <circle cx="162" cy="162" r="30" fill="var(--on-brand)" />
    </svg>
  );
}

export function Logo({ name, showName = true }: { name: string; showName?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <LogoMark />
      {showName && (
        <span className="nav-text truncate text-[15px] font-semibold tracking-[-0.01em]">{name}</span>
      )}
    </span>
  );
}

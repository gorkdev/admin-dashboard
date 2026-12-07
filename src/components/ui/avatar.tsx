export function initials(name: string) {
  return name.split(/\s+/).map((p) => p.charAt(0)).slice(0, 2).join("").toLocaleUpperCase("tr-TR");
}

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className="grid shrink-0 place-items-center rounded-full border bg-sunken text-[11px] font-semibold text-muted"
    >
      {initials(name)}
    </span>
  );
}

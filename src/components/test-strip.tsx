import { endTestMode } from "@/lib/actions";
import type { Screens } from "@/lib/i18n-screens";
import { ExitTestButton } from "./exit-test-button";

/** One line at the very top while the operator is testing as someone else. */
export function TestStrip({ name, s }: { name: string; s: Screens["test"] }) {
  const [before, after] = s.strip.split("{name}");
  return (
    <div role="status" className="sticky top-0 z-40 flex h-10 items-center justify-center gap-3 border-b bg-warning-soft px-4 text-[13px] leading-[18px]">
      <span className="min-w-0 truncate">
        {before}
        <strong className="font-semibold">{name}</strong>
        {after}
      </span>
      <form action={endTestMode}>
        <ExitTestButton label={s.exit} />
      </form>
    </div>
  );
}

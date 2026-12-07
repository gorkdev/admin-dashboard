import Link from "next/link";
import { NavLinks } from "./nav-links";
import { Logo } from "./logo";
import { UserMenu } from "./user-menu";
import type { Screens } from "@/lib/i18n-screens";
import type { Dict } from "@/lib/i18n";

export function Sidebar({ dict, me, user }: { dict: Dict; me: Screens["me"]; user: { name: string; initials: string } }) {
  return (
    <aside className="sidebar fixed bottom-0 left-0 top-(--strip-h,0px) z-30 hidden flex-col overflow-hidden border-r bg-sunken lg:flex">
      <div className="flex h-(--topbar-h) shrink-0 items-center border-b px-[18px]">
        <Link href="/" aria-label={dict.product} className="min-w-0 rounded-md">
          <Logo name={dict.product} />
        </Link>
      </div>
      <div className="sidebar-scroll flex-1 overflow-x-hidden overflow-y-auto px-3 py-2">
        <NavLinks labels={dict.nav} collapsible />
      </div>
      <div className="shrink-0 border-t p-3">
        <UserMenu name={user.name} initials={user.initials} role={dict.role} s={me} />
      </div>
    </aside>
  );
}

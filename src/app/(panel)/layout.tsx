import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { TestStrip } from "@/components/test-strip";
import { Toaster } from "@/components/ui/toast";
import { getPrefs } from "@/lib/prefs";
import { getDict } from "@/lib/i18n";
import { getScreens } from "@/lib/i18n-screens";
import { getTestUser, requireSession } from "@/lib/session";

export default async function PanelLayout({ children }: LayoutProps<"/">) {
  const user = await requireSession();
  const testUser = await getTestUser();
  const { theme, locale, sidebar } = await getPrefs();
  const dict = getDict(locale);
  const s = getScreens(locale);
  return (
    <div style={testUser ? ({ "--strip-h": "40px" } as React.CSSProperties) : undefined}>
      {testUser && <TestStrip name={testUser.name} s={s.test} />}
      <Sidebar dict={dict} me={s.me} user={user} />
      <div className="shell-main">
        <Topbar
          labels={{ product: dict.product, nav: dict.nav, search: dict.search, prefs: dict.prefs }}
          logoutLabel={s.me.logout}
          sidebar={sidebar}
          theme={theme}
          locale={locale}
        />
        <main className="mx-auto w-full max-w-[1440px] px-4 pt-6 pb-16 lg:px-8 lg:pt-8">{children}</main>
      </div>
      <Toaster />
    </div>
  );
}

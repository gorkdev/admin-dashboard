import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { getPrefs } from "@/lib/prefs";
import { getDict } from "@/lib/i18n";

/** Demo operator. Replace with the signed-in user from your auth. */
const user = { name: "Ayşe Yılmaz", initials: "AY" };

export default async function PanelLayout({ children }: LayoutProps<"/">) {
  const { theme, locale, sidebar } = await getPrefs();
  const dict = getDict(locale);
  return (
    <>
      <Sidebar dict={dict} user={user} />
      <div className="shell-main">
        <Topbar
          labels={{ product: dict.product, nav: dict.nav, search: dict.search, prefs: dict.prefs }}
          sidebar={sidebar}
          theme={theme}
          locale={locale}
        />
        <main className="mx-auto w-full max-w-[1440px] px-4 pt-6 pb-16 lg:px-8 lg:pt-8">{children}</main>
      </div>
    </>
  );
}

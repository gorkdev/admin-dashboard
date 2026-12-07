import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { AppearanceForm, NotificationsForm, ProfileForm, SecurityPanel } from "@/components/screens/settings-forms";
import { sessions, settings } from "@/lib/demo/store";
import { getScreens } from "@/lib/i18n-screens";
import { getDict } from "@/lib/i18n";
import { pageTitle } from "@/lib/page-title";
import { getPrefs } from "@/lib/prefs";

export const generateMetadata = pageTitle("settings");

const TABS = ["profil", "guvenlik", "bildirimler", "gorunum"] as const;
type TabKey = (typeof TABS)[number];

export default async function SettingsPage({ searchParams }: PageProps<"/ayarlar">) {
  const { locale, theme } = await getPrefs();
  const s = getScreens(locale);
  const t = getDict(locale);
  const raw = (await searchParams).sekme;
  const tab: TabKey = TABS.includes(raw as TabKey) ? (raw as TabKey) : "profil";

  return (
    <>
      <PageHeader title={s.settings.title} />
      <div className="grid gap-8 pt-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12">
        <nav aria-label={s.settings.tabsLabel} className="-mx-1 flex gap-1 overflow-x-auto px-1 lg:mx-0 lg:flex-col lg:px-0">
          {TABS.map((k) => (
            <Link
              key={k}
              href={k === "profil" ? "/ayarlar" : `/ayarlar?sekme=${k}`}
              aria-current={tab === k ? "page" : undefined}
              className={`flex h-9 shrink-0 items-center rounded-lg px-3 font-medium whitespace-nowrap transition-colors ${
                tab === k ? "bg-selected text-fg" : "text-muted hover:bg-hover hover:text-fg"
              }`}
            >
              {s.settings.tabs[k]}
            </Link>
          ))}
        </nav>
        <div className="max-w-2xl min-w-0">
          {tab === "profil" && <ProfileForm s={s.settings} profile={settings.profile} />}
          {tab === "guvenlik" && (
            <SecurityPanel s={s.settings} twoFactor={settings.security.twoFactor} sessions={sessions} locale={locale} />
          )}
          {tab === "bildirimler" && <NotificationsForm s={s.settings} values={settings.notifications} />}
          {tab === "gorunum" && <AppearanceForm s={s.settings} prefs={t.prefs} theme={theme} locale={locale} />}
        </div>
      </div>
    </>
  );
}

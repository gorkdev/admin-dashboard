import { PageHeader } from "@/components/page-header";
import { OrgsScreen } from "@/components/screens/records-screens";
import { findRecord, queryList } from "@/lib/demo/queries";
import type { Org } from "@/lib/demo/store";
import { getDict } from "@/lib/i18n";
import { getScreens } from "@/lib/i18n-screens";
import { readQuery, type ListPage } from "@/lib/lists";
import { pageTitle } from "@/lib/page-title";
import { getPrefs } from "@/lib/prefs";

export const generateMetadata = pageTitle("organisations");

export default async function OrgsPage({ searchParams }: PageProps<"/kurumlar">) {
  const { locale } = await getPrefs();
  const sp = await searchParams;
  const query = readQuery(sp);
  const kayit = typeof sp.kayit === "string" ? sp.kayit : "";
  const s = getScreens(locale);
  return (
    <>
      <PageHeader title={getDict(locale).nav.organisations} />
      <OrgsScreen
        initial={queryList("kurumlar", query) as ListPage<Org>}
        query={query}
        record={kayit ? (findRecord("kurumlar", kayit) as Org | null) : null}
        s={{ orgs: s.orgs, list: s.list }}
        locale={locale}
      />
    </>
  );
}

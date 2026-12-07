import { PageHeader } from "@/components/page-header";
import { ActivityScreen } from "@/components/screens/records-screens";
import { queryList } from "@/lib/demo/queries";
import type { Activity } from "@/lib/demo/store";
import { getDict } from "@/lib/i18n";
import { getScreens } from "@/lib/i18n-screens";
import { readQuery, type ListPage } from "@/lib/lists";
import { pageTitle } from "@/lib/page-title";
import { getPrefs } from "@/lib/prefs";

export const generateMetadata = pageTitle("activity");

export default async function ActivityPage({ searchParams }: PageProps<"/islem-kaydi">) {
  const { locale } = await getPrefs();
  const query = readQuery(await searchParams);
  const s = getScreens(locale);
  return (
    <>
      <PageHeader title={getDict(locale).nav.activity} />
      <ActivityScreen
        initial={queryList("islem-kaydi", query) as ListPage<Activity>}
        query={query}
        s={{ activity: s.activity, list: s.list, users: s.users }}
        locale={locale}
      />
    </>
  );
}

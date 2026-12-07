import { PageHeader } from "@/components/page-header";
import { InvoicesScreen } from "@/components/screens/records-screens";
import { findRecord, orgNames, queryList } from "@/lib/demo/queries";
import type { Invoice } from "@/lib/demo/store";
import { getDict } from "@/lib/i18n";
import { getScreens } from "@/lib/i18n-screens";
import { readQuery, type ListPage } from "@/lib/lists";
import { pageTitle } from "@/lib/page-title";
import { getPrefs } from "@/lib/prefs";

export const generateMetadata = pageTitle("invoices");

export default async function InvoicesPage({ searchParams }: PageProps<"/faturalar">) {
  const { locale } = await getPrefs();
  const sp = await searchParams;
  const query = readQuery(sp);
  const kayit = typeof sp.kayit === "string" ? sp.kayit : "";
  const s = getScreens(locale);
  return (
    <>
      <PageHeader title={getDict(locale).nav.invoices} />
      <InvoicesScreen
        initial={queryList("faturalar", query) as ListPage<Invoice>}
        query={query}
        record={kayit ? (findRecord("faturalar", kayit) as Invoice | null) : null}
        orgs={orgNames()}
        s={{ invoices: s.invoices, list: s.list }}
        locale={locale}
      />
    </>
  );
}

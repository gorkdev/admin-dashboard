import { Download } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { PaymentsScreen } from "@/components/screens/records-screens";
import { findRecord, orgNames, queryList } from "@/lib/demo/queries";
import type { Payment } from "@/lib/demo/store";
import { getDict } from "@/lib/i18n";
import { getScreens } from "@/lib/i18n-screens";
import { queryString, readQuery, type ListPage } from "@/lib/lists";
import { pageTitle } from "@/lib/page-title";
import { getPrefs } from "@/lib/prefs";

export const generateMetadata = pageTitle("payments");

export default async function PaymentsPage({ searchParams }: PageProps<"/tahsilatlar">) {
  const { locale } = await getPrefs();
  const sp = await searchParams;
  const query = readQuery(sp);
  const kayit = typeof sp.kayit === "string" ? sp.kayit : "";
  const s = getScreens(locale);
  const qs = queryString(query);
  return (
    <>
      <PageHeader
        title={getDict(locale).nav.payments}
        actions={
          <a href={`/tahsilatlar/disa-aktar${qs ? `?${qs}` : ""}`} download className="btn btn-secondary">
            <Download aria-hidden size={16} strokeWidth={1.75} />
            {s.payments.csv}
          </a>
        }
      />
      <PaymentsScreen
        initial={queryList("tahsilatlar", query) as ListPage<Payment>}
        query={query}
        record={kayit ? (findRecord("tahsilatlar", kayit) as Payment | null) : null}
        orgs={orgNames()}
        s={{ payments: s.payments, list: s.list }}
        locale={locale}
      />
    </>
  );
}

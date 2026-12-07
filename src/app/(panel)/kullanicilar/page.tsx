import { PageHeader } from "@/components/page-header";
import { InviteButton, UsersScreen } from "@/components/screens/users-screen";
import { findRecord, orgNames, queryList } from "@/lib/demo/queries";
import type { User } from "@/lib/demo/store";
import { getDict } from "@/lib/i18n";
import { getScreens } from "@/lib/i18n-screens";
import { readQuery, type ListPage } from "@/lib/lists";
import { pageTitle } from "@/lib/page-title";
import { getPrefs } from "@/lib/prefs";
import { getTestUser } from "@/lib/session";

export const generateMetadata = pageTitle("users");

export default async function UsersPage({ searchParams }: PageProps<"/kullanicilar">) {
  const { locale } = await getPrefs();
  const sp = await searchParams;
  const query = readQuery(sp);
  const kayit = typeof sp.kayit === "string" ? sp.kayit : "";
  const s = getScreens(locale);
  const testUser = await getTestUser();
  return (
    <>
      <PageHeader title={getDict(locale).nav.users} actions={testUser ? undefined : <InviteButton label={s.users.invite} />} />
      <UsersScreen
        initial={queryList("kullanicilar", query) as ListPage<User>}
        query={query}
        record={kayit ? (findRecord("kullanicilar", kayit) as User | null) : null}
        orgs={orgNames()}
        s={{ users: s.users, list: s.list, activity: s.activity }}
        locale={locale}
        readOnly={Boolean(testUser)}
      />
    </>
  );
}

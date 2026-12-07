import type { Metadata } from "next";
import { getPrefs } from "@/lib/prefs";
import { getDict } from "@/lib/i18n";
import { StatusPage } from "@/components/status-page";
import { RetryButton } from "@/components/retry-button";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getPrefs();
  return { title: getDict(locale).offline.title };
}

/** Shown by the service worker when a page cannot load without a connection. */
export default async function Offline() {
  const { locale } = await getPrefs();
  const t = getDict(locale);
  return (
    <StatusPage
      product={t.product}
      title={t.offline.title}
      body={t.offline.body}
      action={<RetryButton label={t.offline.retry} />}
    />
  );
}

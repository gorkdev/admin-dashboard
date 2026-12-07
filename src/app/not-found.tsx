import type { Metadata } from "next";
import Link from "next/link";
import { getPrefs } from "@/lib/prefs";
import { getDict } from "@/lib/i18n";
import { StatusPage } from "@/components/status-page";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getPrefs();
  return { title: getDict(locale).notFound.title };
}

export default async function NotFound() {
  const { locale } = await getPrefs();
  const t = getDict(locale);
  return (
    <StatusPage
      product={t.product}
      code="404"
      title={t.notFound.title}
      body={t.notFound.body}
      action={
        <Link href="/" className="btn btn-primary">
          {t.backToToday}
        </Link>
      }
    />
  );
}

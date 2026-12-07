import Link from "next/link";
import { getPrefs } from "@/lib/prefs";
import { getDict } from "@/lib/i18n";
import type { NavKey } from "@/lib/nav";

/** Placeholder for screens the template has not built yet. */
export async function Unbuilt({ page }: { page: NavKey }) {
  const { locale } = await getPrefs();
  const t = getDict(locale);
  return (
    <>
      <div className="border-b pb-5">
        <h1 className="text-[28px] leading-9 font-medium tracking-[-0.01em]">{t.nav[page]}</h1>
      </div>
      <div className="py-16 text-center">
        <p className="text-muted">{t.unbuilt}</p>
        <Link href="/" className="mt-4 inline-block font-medium text-brand-ink hover:underline">
          {t.backToToday}
        </Link>
      </div>
    </>
  );
}

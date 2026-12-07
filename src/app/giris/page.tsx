import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPrefs } from "@/lib/prefs";
import { getDict } from "@/lib/i18n";
import { getScreens } from "@/lib/i18n-screens";
import { getSession } from "@/lib/session";
import { LogoMark } from "@/components/logo";
import { LoginForm } from "@/components/screens/login-form";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getPrefs();
  return { title: getScreens(locale).login.title };
}

export default async function LoginPage() {
  if (await getSession()) redirect("/");
  const { locale } = await getPrefs();
  const s = getScreens(locale).login;
  const product = getDict(locale).product;
  return (
    <main className="grid min-h-dvh place-items-center bg-sunken px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2.5">
          <LogoMark size={32} />
          <span className="text-title font-semibold tracking-[-0.01em]">{product}</span>
        </div>
        <div className="mt-6 rounded-xl border bg-bg p-6 sm:p-8">
          <h1 className="mb-6 text-heading font-medium tracking-[-0.01em]">{s.title}</h1>
          <LoginForm s={s} />
        </div>
      </div>
    </main>
  );
}

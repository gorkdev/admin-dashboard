import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { getPrefs } from "@/lib/prefs";
import { getDict } from "@/lib/i18n";
import { ServiceWorker } from "@/components/service-worker";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin", "latin-ext"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin", "latin-ext"] });

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getPrefs();
  const dict = getDict(locale);
  return {
    title: { default: dict.product, template: `%s · ${dict.product}` },
    robots: { index: false, follow: false },
    appleWebApp: { capable: true, title: dict.product, statusBarStyle: "default" },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#16171a" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { theme, locale, sidebar } = await getPrefs();
  const dict = getDict(locale);
  return (
    <html
      lang={locale}
      data-theme={theme}
      data-sidebar={sidebar}
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh">
        {children}
        <ServiceWorker labels={dict.update} />
      </body>
    </html>
  );
}

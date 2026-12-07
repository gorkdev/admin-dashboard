"use client";

import { useEffect, useState } from "react";
import { getDict } from "@/lib/i18n";
import { StatusPage } from "@/components/status-page";

/** Server or render error inside the app, in the page's language. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [locale] = useState<"tr" | "en">(() =>
    typeof document !== "undefined" && document.documentElement.lang === "en" ? "en" : "tr",
  );
  const t = getDict(locale);
  useEffect(() => {
    document.title = t.error.title;
  }, [t]);
  return (
    <StatusPage
      product={t.product}
      code={error.digest}
      title={t.error.title}
      body={t.error.body}
      action={
        <button type="button" onClick={reset} className="btn btn-primary">
          {t.error.retry}
        </button>
      }
    />
  );
}

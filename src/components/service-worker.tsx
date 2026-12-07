"use client";

import { useEffect, useState } from "react";
import type { Dict } from "@/lib/i18n";

/**
 * Registers the service worker in production and offers a reload
 * when a new version has been installed.
 */
export function ServiceWorker({ labels }: { labels: Dict["update"] }) {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let reloading = false;
    const onChange = () => {
      if (reloading) return;
      reloading = true;
      location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onChange);
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const sw = reg.installing;
        sw?.addEventListener("statechange", () => {
          if (sw.state === "installed" && navigator.serviceWorker.controller) setWaiting(sw);
        });
      });
    });
    return () => navigator.serviceWorker.removeEventListener("controllerchange", onChange);
  }, []);

  if (!waiting) return null;
  return (
    <div
      role="status"
      className="popover fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-xl bg-bg py-2 pr-2 pl-4 shadow-pop"
    >
      <span className="font-medium">{labels.ready}</span>
      <button type="button" onClick={() => waiting.postMessage("skip-waiting")} className="btn btn-primary h-8">
        {labels.reload}
      </button>
    </div>
  );
}

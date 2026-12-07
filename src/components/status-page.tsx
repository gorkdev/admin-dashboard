import Link from "next/link";
import { Logo } from "./logo";

/** Full-page message used by the 404 and offline screens. */
export function StatusPage({
  product,
  code,
  title,
  body,
  action,
}: {
  product: string;
  code?: string;
  title: string;
  body: string;
  action: React.ReactNode;
}) {
  return (
    <main className="grid min-h-dvh place-items-center bg-sunken px-6">
      <div className="w-full max-w-sm">
        <Link href="/" aria-label={product} className="inline-block rounded-md">
          <Logo name={product} />
        </Link>
        {code && <p className="mono mt-10 text-muted">{code}</p>}
        <h1 className={`${code ? "mt-2" : "mt-10"} text-2xl leading-8 font-medium tracking-[-0.01em]`}>{title}</h1>
        <p className="mt-2 text-muted">{body}</p>
        <div className="mt-6">{action}</div>
      </div>
    </main>
  );
}

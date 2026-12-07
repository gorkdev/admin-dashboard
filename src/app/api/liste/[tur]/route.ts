import { getSession } from "@/lib/session";
import { queryList } from "@/lib/demo/queries";
import { readQuery, type ListKind } from "@/lib/lists";

const kinds: ListKind[] = ["kullanicilar", "kurumlar", "tahsilatlar", "faturalar", "islem-kaydi"];

/** Next pages for client lists. Personal data: never cached. */
export async function GET(req: Request, ctx: { params: Promise<{ tur: string }> }) {
  if (!(await getSession())) return Response.json({ error: "unauthorised" }, { status: 401 });
  const { tur } = await ctx.params;
  if (!kinds.includes(tur as ListKind)) return Response.json({ error: "not-found" }, { status: 404 });
  const url = new URL(req.url);
  const page = Math.max(1, Math.min(1000, Number(url.searchParams.get("sayfa")) || 1));
  const q = readQuery(Object.fromEntries(url.searchParams));
  return Response.json(queryList(tur as ListKind, q, page), { headers: { "Cache-Control": "no-store" } });
}

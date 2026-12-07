import { Unbuilt } from "@/components/unbuilt";
import { pageTitle } from "@/lib/page-title";

export const generateMetadata = pageTitle("activity");

export default function Page() {
  return <Unbuilt page="activity" />;
}

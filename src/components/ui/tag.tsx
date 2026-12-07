import { CircleX } from "lucide-react";

const tones = {
  active: "tag-success", paid: "tag-success",
  invited: "tag-info", refunded: "tag-info",
  pending: "tag-warning", unpaid: "tag-warning", ending: "tag-warning",
  suspended: "tag-danger", failed: "tag-danger", overdue: "tag-danger",
} as const;

export type TagStatus = keyof typeof tones;

/**
 * Status tag. The colour follows the status everywhere: green done, amber waiting,
 * blue invited or refunded, red failed or suspended. Red tags carry an icon, not a dot.
 */
export function Tag({ status, children }: { status: TagStatus; children: React.ReactNode }) {
  const tone = tones[status];
  if (tone === "tag-danger")
    return (
      <span className="tag tag-danger tag-icon">
        <CircleX aria-hidden size={12} strokeWidth={2.25} />
        {children}
      </span>
    );
  return <span className={`tag ${tone}`}>{children}</span>;
}

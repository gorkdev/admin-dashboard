const tones = {
  active: "tag-success", paid: "tag-success",
  invited: "tag-info",
  pending: "tag-warning", unpaid: "tag-warning", ending: "tag-warning",
  suspended: "tag-danger", failed: "tag-danger", overdue: "tag-danger",
  refunded: "tag-neutral",
} as const;

export type TagStatus = keyof typeof tones;

/** Status tag with a coloured dot. The colour follows the status everywhere. */
export function Tag({ status, children }: { status: TagStatus; children: React.ReactNode }) {
  return <span className={`tag ${tones[status]}`}>{children}</span>;
}

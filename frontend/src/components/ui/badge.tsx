import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const tone: Record<string, string> = {
  DRAFT: "bg-[var(--card-muted)] text-[var(--muted-foreground)]",
  GENERATED: "bg-[var(--card-muted)] text-[var(--primary)]",
  PENDING_APPROVAL: "bg-[var(--card-muted)] text-[var(--warning)]",
  APPROVED: "bg-[var(--card-muted)] text-[var(--success)]",
  SCHEDULED: "bg-[var(--card-muted)] text-[var(--signal)]",
  POSTED: "bg-[var(--card-muted)] text-[var(--success)]",
  FAILED: "bg-[var(--card-muted)] text-[var(--accent)]"
};

const labelByStatus: Record<string, string> = {
  DRAFT: "Draft",
  GENERATED: "Generated",
  PENDING_APPROVAL: "Pending Approval",
  APPROVED: "Approved",
  SCHEDULED: "Scheduled",
  POSTED: "Posted",
  FAILED: "Failed"
};

export function Badge({ className, children, ...props }: HTMLAttributes<HTMLSpanElement>) {
  const key = String(children ?? "");
  const label = labelByStatus[key] ?? key;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[8px] px-2.5 py-1.5 text-xs font-black uppercase",
        tone[key] ?? "bg-[var(--muted)] text-[var(--foreground)]",
        className
      )}
      {...props}
    >
      {label}
    </span>
  );
}

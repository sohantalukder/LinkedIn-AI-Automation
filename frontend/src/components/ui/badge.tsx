import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const tone: Record<string, string> = {
  DRAFT: "bg-[var(--surface-muted)] text-[var(--text-muted)]",
  GENERATED: "bg-[var(--primary-soft)] text-[var(--primary)]",
  PENDING_APPROVAL: "bg-[var(--warning-surface)] text-[var(--warning)]",
  APPROVED: "bg-[var(--success-surface)] text-[var(--success)]",
  SCHEDULED: "bg-[var(--signal-surface)] text-[var(--signal)]",
  POSTED: "bg-[var(--success-surface)] text-[var(--success)]",
  FAILED: "bg-[var(--danger-surface)] text-[var(--accent)]"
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
        "inline-flex items-center rounded-[8px] border border-transparent px-2.5 py-1.5 text-xs font-black uppercase tracking-normal",
        tone[key] ?? "bg-[var(--surface-muted)] text-[var(--text-body)]",
        className
      )}
      {...props}
    >
      {label}
    </span>
  );
}

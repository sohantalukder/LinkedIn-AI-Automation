import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const tone: Record<string, string> = {
  DRAFT: "bg-[var(--muted)] text-[var(--foreground)]",
  GENERATED: "bg-[#e3f3ef] text-[#006452]",
  PENDING_APPROVAL: "bg-[#fff5cf] text-[#735600]",
  APPROVED: "bg-[#dff5e8] text-[#16623f]",
  SCHEDULED: "bg-[#e7f0ff] text-[#1f4f8f]",
  POSTED: "bg-[#dff5e8] text-[#16623f]",
  FAILED: "bg-[#ffe6e1] text-[#9d2b1d]"
};

export function Badge({ className, children, ...props }: HTMLAttributes<HTMLSpanElement>) {
  const key = String(children ?? "");
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[8px] px-2 py-1 text-xs font-semibold",
        tone[key] ?? "bg-[var(--muted)] text-[var(--foreground)]",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}


import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-[8px] border border-[var(--border)] bg-white px-3 text-sm outline-none focus:border-[var(--primary)]",
        className
      )}
      {...props}
    />
  );
}


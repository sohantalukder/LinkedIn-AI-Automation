import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "focus-ring min-h-36 w-full resize-y rounded-[8px] border border-[var(--border)] bg-white px-3 py-3 text-sm leading-6 outline-none transition placeholder:text-[#8b9791] focus:border-[var(--primary)]",
        className
      )}
      {...props}
    />
  );
}

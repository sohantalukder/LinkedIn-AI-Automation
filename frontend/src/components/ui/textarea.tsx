import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "focus-ring min-h-36 w-full resize-y rounded-[8px] border border-[var(--border-default)] bg-[var(--field-background)] px-3 py-3 text-sm leading-6 text-[var(--text-body)] outline-none transition-[background-color,border-color,color,box-shadow] duration-[var(--motion-fast)] placeholder:text-[var(--field-placeholder)] focus:border-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
      {...props}
    />
  );
}

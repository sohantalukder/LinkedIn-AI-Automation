import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "focus-ring h-11 w-full rounded-[8px] border border-[var(--border-default)] bg-[var(--field-background)] px-3 text-sm text-[var(--text-body)] outline-none transition-[background-color,border-color,color,box-shadow] duration-[var(--motion-fast)] placeholder:text-[var(--field-placeholder)] focus:border-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
      {...props}
    />
  );
}

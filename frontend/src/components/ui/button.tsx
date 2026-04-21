import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
};

const variants = {
  primary:
    "border border-transparent bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-sm)] hover:-translate-y-px hover:brightness-[1.03] active:translate-y-0",
  secondary:
    "border border-[var(--border-default)] bg-[var(--surface-muted)] text-[var(--text-body)] hover:-translate-y-px hover:bg-[var(--surface-raised)] active:translate-y-0",
  outline:
    "border border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--text-body)] shadow-[var(--shadow-sm)] hover:-translate-y-px hover:bg-[var(--surface-raised)] hover:border-[var(--border-strong)] active:translate-y-0",
  ghost:
    "border border-transparent text-[var(--text-body)] hover:bg-[var(--surface-muted)] active:bg-[var(--surface-raised)]",
  danger:
    "border border-transparent bg-[var(--accent)] text-[var(--accent-foreground)] shadow-[var(--shadow-sm)] hover:-translate-y-px hover:brightness-[1.03] active:translate-y-0"
};

export function Button({ className, variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-[8px] px-4 py-2 text-sm font-bold transition-[transform,background-color,color,border-color,box-shadow,opacity,filter] duration-[var(--motion-fast)] disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

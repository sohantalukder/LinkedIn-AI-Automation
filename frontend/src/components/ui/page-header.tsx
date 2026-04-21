import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
  className?: string;
};

export function PageHeader({ eyebrow, title, description, actions, className }: PageHeaderProps) {
  return (
    <section className={cn("rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-sm)] md:p-7", className)}>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-3xl">
          {eyebrow ? <p className="text-xs font-black uppercase text-[var(--primary)]">{eyebrow}</p> : null}
          <h2 className="mt-2 text-3xl font-black leading-tight text-balance md:text-4xl">{title}</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)] md:text-base">{description}</p>
        </div>
        {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
      </div>
    </section>
  );
}

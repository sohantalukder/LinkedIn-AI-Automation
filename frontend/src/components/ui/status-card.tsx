import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

type StatusCardProps = {
  label: string;
  value: string | number;
  helper: string;
  icon: LucideIcon;
  tone: string;
};

export function StatusCard({ label, value, helper, icon: Icon, tone }: StatusCardProps) {
  return (
    <Card className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-1 bg-[var(--primary)]" />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[var(--text-muted)]">{label}</p>
          <div className="mt-2 text-4xl font-black text-[var(--text-strong)]">{value}</div>
          <p className="mt-2 text-xs font-semibold uppercase text-[var(--text-subtle)]">{helper}</p>
        </div>
        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-[8px] border border-transparent ${tone}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </Card>
  );
}

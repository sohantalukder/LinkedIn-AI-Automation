import { CheckCircle2, Layers3, ShieldCheck, Sparkles, TimerReset, Workflow } from "lucide-react";
import { PublicShell } from "@/components/marketing/public-shell";
import { featureMatrix } from "@/lib/marketing-content";

const iconMap = [Sparkles, ShieldCheck, TimerReset, Workflow, Layers3, CheckCircle2];

export default function FeaturesPage() {
  return (
    <PublicShell
      eyebrow="Features"
      title="Focused capabilities for teams that publish every week."
      description="LinkedFlow combines generation, approval controls, scheduling, and publish tracking in one operator-friendly workflow."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {featureMatrix.map((item, index) => {
          const Icon = iconMap[index % iconMap.length];
          return (
            <article key={item.title} className="hover-lift rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-6 shadow-[var(--shadow-sm)]">
              <Icon className="h-5 w-5 text-[var(--primary)]" />
              <h2 className="mt-4 text-2xl font-black leading-tight text-[var(--text-strong)]">{item.title}</h2>
              <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">{item.description}</p>
            </article>
          );
        })}
      </div>
    </PublicShell>
  );
}

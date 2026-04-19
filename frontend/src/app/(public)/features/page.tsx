import { CheckCircle2, Layers3, ShieldCheck, Sparkles, TimerReset, Workflow } from "lucide-react";
import { PublicShell } from "@/components/marketing/public-shell";
import { featureMatrix } from "@/lib/marketing-content";

const iconMap = [Sparkles, ShieldCheck, TimerReset, Workflow, Layers3, CheckCircle2];

export default function FeaturesPage() {
  return (
    <PublicShell
      eyebrow="Features"
      title="A focused feature set for teams who need both speed and control."
      description="LinkedFlow combines generation, approval, scheduling, and publish tracking in one operational workflow built for daily use."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {featureMatrix.map((item, index) => {
          const Icon = iconMap[index % iconMap.length];
          return (
            <article key={item.title} className="rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]">
              <Icon className="h-5 w-5 text-[var(--primary)]" />
              <h2 className="mt-4 text-2xl font-black leading-tight">{item.title}</h2>
              <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)]">{item.description}</p>
            </article>
          );
        })}
      </div>
    </PublicShell>
  );
}


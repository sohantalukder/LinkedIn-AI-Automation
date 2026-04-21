import { ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/marketing/public-shell";
import { workflowTimeline } from "@/lib/marketing-content";

export default function WorkflowPage() {
  return (
    <PublicShell
      eyebrow="Workflow"
      title="A clear operating path from brief to published post."
      description="Each stage is designed to keep execution fast while preserving approval controls and operational safety."
    >
      <div className="space-y-4">
        {workflowTimeline.map((step, index) => (
          <article key={step.step} className="hover-lift rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-6 shadow-[var(--shadow-sm)]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-[8px] bg-[var(--primary-soft)] px-3 py-1 text-xs font-black text-[var(--primary)]">
                Step {step.step}
              </span>
              <h2 className="text-2xl font-black leading-tight text-[var(--text-strong)]">{step.title}</h2>
            </div>
            <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">{step.description}</p>
            {index < workflowTimeline.length - 1 ? (
              <div className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase text-[var(--text-subtle)]">
                Continue
                <ArrowRight className="h-4 w-4" />
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </PublicShell>
  );
}

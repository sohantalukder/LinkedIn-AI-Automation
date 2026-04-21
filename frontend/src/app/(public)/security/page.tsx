import { LockKeyhole, ShieldCheck, Workflow } from "lucide-react";
import { PublicShell } from "@/components/marketing/public-shell";

const controls = [
  {
    icon: ShieldCheck,
    title: "Approval-gated publishing",
    detail: "Only approved drafts can be published or scheduled. Non-approved requests are rejected server-side."
  },
  {
    icon: LockKeyhole,
    title: "Token protection",
    detail: "LinkedIn tokens are encrypted at rest and accessed only for authenticated publishing flows."
  },
  {
    icon: Workflow,
    title: "Traceable actions",
    detail: "Generation and publish operations are logged for auditability, retries, and incident review."
  }
];

export default function SecurityPage() {
  return (
    <PublicShell
      eyebrow="Security"
      title="Security and control are core parts of the workflow."
      description="LinkedFlow includes practical safeguards that keep your publishing process accountable from generation through delivery."
    >
      <div className="grid gap-4 md:grid-cols-3">
        {controls.map((item) => (
          <article key={item.title} className="hover-lift rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-6 shadow-[var(--shadow-sm)]">
            <item.icon className="h-5 w-5 text-[var(--primary)]" />
            <h2 className="mt-3 text-2xl font-black leading-tight text-[var(--text-strong)]">{item.title}</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">{item.detail}</p>
          </article>
        ))}
      </div>
    </PublicShell>
  );
}

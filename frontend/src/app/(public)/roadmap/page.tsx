import { PublicShell } from "@/components/marketing/public-shell";
import { roadmapColumns } from "@/lib/marketing-content";

export default function RoadmapPage() {
  return (
    <PublicShell
      eyebrow="Roadmap"
      title="Roadmap aligned to execution quality and team scale."
      description="Priorities focus on workflow confidence, collaboration depth, and better post performance insight."
    >
      <div className="grid gap-4 md:grid-cols-3">
        {roadmapColumns.map((column) => (
          <article key={column.label} className="hover-lift rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-6 shadow-[var(--shadow-sm)]">
            <p className="text-xs font-black uppercase text-[var(--primary)]">{column.label}</p>
            <h2 className="mt-3 text-2xl font-black leading-tight text-[var(--text-strong)]">{column.title}</h2>
            <ul className="mt-4 space-y-2 text-sm leading-7 text-[var(--text-muted)]">
              {column.points.map((point) => (
                <li key={point}>• {point}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </PublicShell>
  );
}

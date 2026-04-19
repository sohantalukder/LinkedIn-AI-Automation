import { PublicShell } from "@/components/marketing/public-shell";

const principles = [
  {
    title: "Human approval stays central",
    text: "Automation should accelerate review, not replace editorial accountability."
  },
  {
    title: "Operational clarity over guesswork",
    text: "Every publish event should be traceable so teams can ship confidently and debug quickly."
  },
  {
    title: "Useful AI, not generic output",
    text: "Prompts, structure, and workflow are tuned for practical LinkedIn publishing needs."
  }
];

export default function AboutPage() {
  return (
    <PublicShell
      eyebrow="About"
      title="We built LinkedFlow for teams who need reliable execution, not just quick drafts."
      description="LinkedFlow exists to help operators, founders, and content teams run a repeatable LinkedIn workflow with strong approval controls and production-friendly publishing tools."
    >
      <div className="space-y-4">
        {principles.map((principle) => (
          <article key={principle.title} className="rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]">
            <h2 className="text-2xl font-black leading-tight">{principle.title}</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)]">{principle.text}</p>
          </article>
        ))}
      </div>
    </PublicShell>
  );
}


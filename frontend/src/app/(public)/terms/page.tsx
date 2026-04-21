import { PublicShell } from "@/components/marketing/public-shell";

const sections = [
  {
    title: "Account responsibilities",
    text: "You are responsible for account credentials, generated content review, and the accuracy of content approved for publishing."
  },
  {
    title: "Acceptable use",
    text: "You agree not to use LinkedFlow for unlawful, deceptive, or platform-policy-violating content operations."
  },
  {
    title: "Publishing behavior",
    text: "LinkedFlow submits posts only after explicit draft approval and according to requested publish or schedule actions."
  },
  {
    title: "Service availability",
    text: "We aim for reliable operations, but third-party provider downtime may affect generation, scheduling, or posting."
  },
  {
    title: "Changes to terms",
    text: "Terms may be updated as the product evolves. Continued use after updates indicates acceptance of revised terms."
  }
];

export default function TermsPage() {
  return (
    <PublicShell
      eyebrow="Terms"
      title="Terms and conditions for using LinkedFlow."
      description="These terms define usage expectations for account security, content responsibility, and publishing behavior."
    >
      <div className="space-y-4">
        {sections.map((section) => (
          <article key={section.title} className="hover-lift rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-6 shadow-[var(--shadow-sm)]">
            <h2 className="text-2xl font-black leading-tight text-[var(--text-strong)]">{section.title}</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">{section.text}</p>
          </article>
        ))}
      </div>
    </PublicShell>
  );
}

import { PublicShell } from "@/components/marketing/public-shell";

const sections = [
  {
    title: "Information we process",
    text: "We process account details, draft content, scheduling metadata, and publish logs needed to operate the service."
  },
  {
    title: "How data is used",
    text: "Data is used to authenticate users, generate and store drafts, publish approved content, and maintain operational logs."
  },
  {
    title: "Retention and deletion",
    text: "Drafts and logs are retained to support history and retries. You can request deletion of your account data through support."
  },
  {
    title: "Third-party processors",
    text: "OpenAI, LinkedIn APIs, and S3-compatible storage providers are used to deliver generation and publishing workflows."
  }
];

export default function PrivacyPage() {
  return (
    <PublicShell
      eyebrow="Privacy"
      title="Privacy terms for operating LinkedFlow responsibly."
      description="This summary explains what information is processed to run the product and how it supports generation, approval, and publishing workflows."
    >
      <div className="space-y-4">
        {sections.map((section) => (
          <article key={section.title} className="rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]">
            <h2 className="text-2xl font-black leading-tight">{section.title}</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)]">{section.text}</p>
          </article>
        ))}
      </div>
    </PublicShell>
  );
}


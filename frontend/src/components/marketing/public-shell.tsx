import { PublicFooter } from "@/components/marketing/public-footer";
import { PublicHeader } from "@/components/marketing/public-header";

type PublicShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
};

export function PublicShell({ eyebrow, title, description, children }: PublicShellProps) {
  return (
    <main className="bg-[var(--background)] text-[var(--foreground)]">
      <PublicHeader />
      <section className="border-b border-[var(--border-default)] bg-[var(--section-background)] py-14 md:py-18">
        <div className="section-wrap max-w-5xl">
          <p className="text-xs font-black uppercase text-[var(--primary)]">{eyebrow}</p>
          <h1 className="mt-3 text-4xl font-black leading-tight text-balance text-[var(--text-strong)] md:text-6xl">{title}</h1>
          <p className="mt-4 max-w-4xl text-base leading-8 text-[var(--text-muted)]">{description}</p>
        </div>
      </section>
      <section className="py-12 md:py-16">
        <div className="section-wrap max-w-5xl">{children}</div>
      </section>
      <PublicFooter />
    </main>
  );
}

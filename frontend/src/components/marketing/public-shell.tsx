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
      <section className="border-b border-[var(--border)] bg-[var(--section-background)] px-6 py-14 md:py-18">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-black uppercase text-[var(--primary)]">{eyebrow}</p>
          <h1 className="mt-3 text-4xl font-black leading-tight text-balance md:text-6xl">{title}</h1>
          <p className="mt-4 max-w-4xl text-base leading-8 text-[var(--muted-foreground)]">{description}</p>
        </div>
      </section>
      <section className="px-6 py-12 md:py-16">
        <div className="mx-auto max-w-5xl">{children}</div>
      </section>
      <PublicFooter />
    </main>
  );
}


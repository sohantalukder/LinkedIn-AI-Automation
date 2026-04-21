import Link from "next/link";
import { Linkedin, ShieldCheck, Sparkles } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ui/theme-toggle";

type AuthShellProps = {
  modeLabel: string;
  heroTitle: string;
  heroDescription: string;
  heroImageUrl: string;
  heroImageAlt: string;
  heroPoints: string[];
  formTitle: string;
  formDescription: string;
  children: React.ReactNode;
  footer: React.ReactNode;
};

export function AuthShell({
  modeLabel,
  heroTitle,
  heroDescription,
  heroImageUrl,
  heroImageAlt,
  heroPoints,
  formTitle,
  formDescription,
  children,
  footer
}: AuthShellProps) {
  return (
    <main className="grid min-h-screen bg-[var(--background)] text-[var(--text-body)] lg:grid-cols-[minmax(0,1fr)_560px]">
      <section className="relative hidden overflow-hidden bg-[var(--hero-bg)] text-[var(--hero-foreground)] lg:block">
        <img src={heroImageUrl} alt={heroImageAlt} className="absolute inset-0 h-full w-full object-cover opacity-42" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/24 to-black/70" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-12">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="inline-flex items-center gap-3 text-lg font-black">
              <span className="grid h-10 w-10 place-items-center rounded-[8px] bg-[var(--primary)] text-[var(--primary-foreground)]">
                <Linkedin className="h-5 w-5" />
              </span>
              LinkedFlow
            </Link>
            <span className="rounded-[8px] border border-white/18 bg-black/28 px-3 py-1 text-xs font-black uppercase text-[#99e8d5]">
              {modeLabel}
            </span>
          </div>

          <div className="max-w-xl">
            <p className="text-sm font-black uppercase text-[var(--primary)]">Approval-first workspace</p>
            <h1 className="mt-3 text-5xl font-black leading-tight text-balance">{heroTitle}</h1>
            <p className="mt-4 max-w-lg text-base leading-7 text-[var(--hero-muted)]">{heroDescription}</p>
            <div className="mt-6 space-y-2.5">
              {heroPoints.map((point) => (
                <p key={point} className="inline-flex items-center gap-2 text-sm text-[var(--hero-muted)]">
                  <span className="h-1.5 w-1.5 rounded-[8px] bg-[var(--primary)]" />
                  {point}
                </p>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[8px] border border-white/14 bg-white/[0.06] px-3 py-2.5">
              <p className="inline-flex items-center gap-2 text-xs font-black uppercase text-[#99e8d5]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Approval gate
              </p>
              <p className="mt-1 text-sm text-[var(--hero-muted)]">No post publishes before explicit approval.</p>
            </div>
            <div className="rounded-[8px] border border-white/14 bg-white/[0.06] px-3 py-2.5">
              <p className="inline-flex items-center gap-2 text-xs font-black uppercase text-[#99e8d5]">
                <Sparkles className="h-3.5 w-3.5" />
                Operator flow
              </p>
              <p className="mt-1 text-sm text-[var(--hero-muted)]">Draft, review, schedule, and publish with logs.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative flex min-h-screen flex-col px-4 py-6 sm:px-8">
        <div className="mx-auto flex w-full max-w-md items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-black text-[var(--text-strong)] lg:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-[var(--primary)] text-[var(--primary-foreground)]">
              <Linkedin className="h-4 w-4" />
            </span>
            LinkedFlow
          </Link>
          <ThemeToggle className="ml-auto" />
        </div>

        <div className="mx-auto mt-6 w-full max-w-md rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-raised)] p-4 lg:hidden">
          <p className="text-xs font-black uppercase text-[var(--primary)]">{modeLabel}</p>
          <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">{heroDescription}</p>
          <div className="mt-3 space-y-1.5">
            {heroPoints.map((point) => (
              <p key={point} className="inline-flex items-center gap-2 text-xs text-[var(--text-subtle)]">
                <span className="h-1.5 w-1.5 rounded-[8px] bg-[var(--primary)]" />
                {point}
              </p>
            ))}
          </div>
        </div>

        <div className="my-auto py-8">
          <Card className="mx-auto w-full max-w-md shadow-[var(--shadow)]">
            <CardHeader>
              <CardTitle>{formTitle}</CardTitle>
              <CardDescription>{formDescription}</CardDescription>
            </CardHeader>
            {children}
            <div className="mt-4 text-sm text-[var(--text-muted)]">{footer}</div>
          </Card>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--text-subtle)]">
          <Link href="/privacy" className="hover:text-[var(--text-strong)]">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-[var(--text-strong)]">
            Terms
          </Link>
          <Link href="/security" className="hover:text-[var(--text-strong)]">
            Security
          </Link>
        </div>
      </section>
    </main>
  );
}

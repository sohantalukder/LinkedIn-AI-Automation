import Link from "next/link";
import { ArrowRight, CheckCircle2, LockKeyhole, PlayCircle, ShieldCheck, Sparkles, Timer } from "lucide-react";
import { PublicFooter } from "@/components/marketing/public-footer";
import { PublicHeader } from "@/components/marketing/public-header";
import { Button } from "@/components/ui/button";
import { featureMatrix, roadmapColumns, workflowTimeline } from "@/lib/marketing-content";

const trustStrip = ["Official LinkedIn OAuth", "Approval-first workflow", "Queue-backed scheduling", "Publish logs and retries"];

const operatorStats = [
  { label: "Draft cycles", value: "3.2x faster", helper: "from brief to approved draft" },
  { label: "Approval confidence", value: "100%", helper: "publish actions gated by state" },
  { label: "Retry handling", value: "Built-in", helper: "failed publishes remain actionable" },
  { label: "Team visibility", value: "Full logs", helper: "generation + publish history" }
];

const testimonials = [
  {
    quote: "We stopped juggling docs, prompts, and manual checks. Review and publish now happens in one flow.",
    by: "Sadia Rahman",
    role: "GTM Lead, Operator Studio"
  },
  {
    quote: "Approval-first rules removed the fear of accidental publishing while keeping the team fast.",
    by: "Arman Hasan",
    role: "Founder, B2B Growth Lab"
  },
  {
    quote: "The generate panel keeps momentum up. Teams stay engaged instead of waiting on a blank spinner.",
    by: "Nafisa Karim",
    role: "Content Ops Manager, Elevate Agency"
  }
];

const faq = [
  {
    q: "Can a draft be published before approval?",
    a: "No. Publish and schedule endpoints are blocked until draft status is APPROVED."
  },
  {
    q: "What happens if image output is unavailable?",
    a: "The app keeps the text draft flow intact and surfaces a clear 'visual step skipped' message."
  },
  {
    q: "Can we use dark mode across all pages?",
    a: "Yes. Theme preference is shared across public, auth, and dashboard routes."
  },
  {
    q: "How do we audit published posts?",
    a: "Each publish attempt is recorded with status and log details in the history workflow."
  }
];

export default function HomePage() {
  return (
    <main className="bg-[var(--background)] text-[var(--text-body)]">
      <section className="relative overflow-hidden bg-[var(--hero-bg)] text-[var(--hero-foreground)]">
        <img
          src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1800&q=80"
          alt="Team collaborating around a strategy table"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/22 to-black/70" />
        <PublicHeader inverse className="relative border-b-0 bg-transparent" />
        <div className="section-wrap relative pb-14 pt-10 md:pt-14">
          <p className="motion-in inline-flex items-center gap-2 rounded-[8px] border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-black uppercase text-[#99e8d5]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Production-ready LinkedIn operations
          </p>
          <h1 className="motion-in motion-delay-1 mt-5 max-w-5xl text-4xl font-black leading-tight text-balance md:text-7xl">
            AI drafting speed with human publishing control.
          </h1>
          <p className="motion-in motion-delay-2 mt-5 max-w-4xl text-base leading-7 text-[var(--hero-muted)] md:text-lg">
            LinkedFlow helps teams move from brief to generated draft, approval, schedule, and publish without losing editorial standards.
          </p>
          <div className="motion-in motion-delay-3 mt-8 flex flex-wrap gap-3">
            <Link href="/signup">
              <Button>
                Start free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/workflow">
              <Button variant="outline" className="border-white/25 bg-white/10 text-white hover:bg-white/16">
                Explore workflow
              </Button>
            </Link>
          </div>
          <div className="mt-7 flex flex-wrap gap-2 text-sm text-white/80">
            {trustStrip.map((item) => (
              <span key={item} className="rounded-[8px] border border-white/14 bg-black/24 px-3 py-1.5">
                {item}
              </span>
            ))}
          </div>

          <div className="three-d-scene motion-in motion-delay-3 mt-8">
            <div className="three-d-grid md:grid-cols-2">
              <article className="three-d-card">
                <p className="text-xs font-black uppercase text-[var(--primary)]">Brief</p>
                <h2 className="mt-2 text-lg font-black text-[var(--text-strong)]">Topic + audience + goal</h2>
                <p className="mt-2 text-sm text-[var(--text-muted)]">Use focused context so output quality is strong on first pass.</p>
              </article>
              <article className="three-d-card three-d-card-mid">
                <p className="text-xs font-black uppercase text-[var(--signal)]">Generate</p>
                <h2 className="mt-2 text-lg font-black text-[var(--text-strong)]">Draft package</h2>
                <p className="mt-2 text-sm text-[var(--text-muted)]">Content, CTA, hashtags, and visual step output in one flow.</p>
              </article>
              <article className="three-d-card three-d-card-top">
                <p className="text-xs font-black uppercase text-[var(--success)]">Approve</p>
                <h2 className="mt-2 text-lg font-black text-[var(--text-strong)]">Human checkpoint</h2>
                <p className="mt-2 text-sm text-[var(--text-muted)]">Publish actions remain locked until final review and approval.</p>
              </article>
              <article className="three-d-card">
                <p className="text-xs font-black uppercase text-[var(--warning)]">Publish</p>
                <h2 className="mt-2 text-lg font-black text-[var(--text-strong)]">Now or scheduled</h2>
                <p className="mt-2 text-sm text-[var(--text-muted)]">Run immediate posts or queue jobs with retry and publish logs.</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--border-default)] bg-[var(--surface-base)] py-5">
        <div className="section-wrap">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {operatorStats.map((item) => (
              <article key={item.label} className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-raised)] px-4 py-3">
                <p className="text-xs font-black uppercase text-[var(--text-subtle)]">{item.label}</p>
                <p className="mt-1 text-xl font-black text-[var(--text-strong)]">{item.value}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{item.helper}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="section-wrap">
          <div className="motion-in max-w-3xl">
            <p className="text-xs font-black uppercase text-[var(--primary)]">Feature matrix</p>
            <h2 className="mt-3 text-3xl font-black leading-tight text-balance text-[var(--text-strong)] md:text-5xl">
              Everything teams need to run a clean publishing operation.
            </h2>
          </div>
          <div className="stagger mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featureMatrix.map((feature) => (
              <article
                key={feature.title}
                className="hover-lift rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-6 shadow-[var(--shadow-sm)]"
              >
                <h3 className="text-xl font-black leading-tight text-[var(--text-strong)]">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--section-background)] py-14 md:py-20">
        <div className="section-wrap">
          <div className="motion-in max-w-3xl">
            <p className="text-xs font-black uppercase text-[var(--primary)]">Workflow timeline</p>
            <h2 className="mt-3 text-3xl font-black leading-tight text-balance text-[var(--text-strong)] md:text-5xl">
              Four structured steps from idea to published result.
            </h2>
          </div>
          <div className="stagger mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {workflowTimeline.map((item) => (
              <article
                key={item.step}
                className="hover-lift rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-5 shadow-[var(--shadow-sm)]"
              >
                <p className="text-xs font-black uppercase text-[var(--primary)]">Step {item.step}</p>
                <h3 className="mt-2 text-lg font-black text-[var(--text-strong)]">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="section-wrap">
          <div className="motion-in flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl">
              <p className="text-xs font-black uppercase text-[var(--primary)]">Operator proof</p>
              <h2 className="mt-3 text-3xl font-black leading-tight text-balance text-[var(--text-strong)] md:text-5xl">
                Teams use this flow to reduce friction and keep quality high.
              </h2>
            </div>
            <Link href="/about" className="inline-flex items-center gap-2 text-sm font-black text-[var(--primary)]">
              About LinkedFlow
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="stagger mt-8 grid gap-4 md:grid-cols-3">
            {testimonials.map((item) => (
              <article key={item.by} className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-6 shadow-[var(--shadow-sm)]">
                <Sparkles className="h-5 w-5 text-[var(--primary)]" />
                <p className="mt-3 text-sm leading-7 text-[var(--text-body)]">“{item.quote}”</p>
                <p className="mt-4 text-sm font-black text-[var(--text-strong)]">{item.by}</p>
                <p className="text-xs text-[var(--text-muted)]">{item.role}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--section-background)] py-14 md:py-20">
        <div className="section-wrap">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_350px]">
            <article className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-6 shadow-[var(--shadow-sm)]">
              <p className="text-xs font-black uppercase text-[var(--primary)]">Safety and governance</p>
              <h2 className="mt-3 text-3xl font-black leading-tight text-balance text-[var(--text-strong)] md:text-4xl">
                Approval rules stay enforced in backend business logic.
              </h2>
              <p className="mt-4 text-sm leading-7 text-[var(--text-muted)]">
                Frontend buttons are not enough. Publish and schedule requests are validated against draft status and only APPROVED drafts can proceed.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-[8px] bg-[var(--surface-muted)] p-4">
                  <LockKeyhole className="h-5 w-5 text-[var(--primary)]" />
                  <p className="mt-2 text-sm font-black text-[var(--text-strong)]">Approval lock</p>
                </div>
                <div className="rounded-[8px] bg-[var(--surface-muted)] p-4">
                  <Timer className="h-5 w-5 text-[var(--primary)]" />
                  <p className="mt-2 text-sm font-black text-[var(--text-strong)]">Queue scheduling</p>
                </div>
                <div className="rounded-[8px] bg-[var(--surface-muted)] p-4">
                  <PlayCircle className="h-5 w-5 text-[var(--primary)]" />
                  <p className="mt-2 text-sm font-black text-[var(--text-strong)]">Retry control</p>
                </div>
              </div>
            </article>
            <img
              src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80"
              alt="Analytics dashboard with campaign data"
              className="h-full min-h-84 w-full rounded-[8px] border border-[var(--border-default)] object-cover shadow-[var(--shadow-sm)]"
            />
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="section-wrap">
          <div className="motion-in flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl">
              <p className="text-xs font-black uppercase text-[var(--primary)]">Roadmap snapshot</p>
              <h2 className="mt-3 text-3xl font-black leading-tight text-balance text-[var(--text-strong)] md:text-5xl">
                What teams can use now and what is shipping next.
              </h2>
            </div>
            <Link href="/roadmap" className="inline-flex items-center gap-2 text-sm font-black text-[var(--primary)]">
              Full roadmap
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="stagger mt-8 grid gap-4 md:grid-cols-3">
            {roadmapColumns.map((item) => (
              <article key={item.label} className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-6 shadow-[var(--shadow-sm)]">
                <p className="text-xs font-black uppercase text-[var(--primary)]">{item.label}</p>
                <h3 className="mt-2 text-xl font-black text-[var(--text-strong)]">{item.title}</h3>
                <div className="mt-3 grid gap-2 text-sm leading-7 text-[var(--text-muted)]">
                  {item.points.map((point) => (
                    <p key={point} className="inline-flex items-start gap-2">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[var(--primary)]" />
                      <span>{point}</span>
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--section-background)] py-14 md:py-20">
        <div className="section-wrap max-w-5xl">
          <div className="motion-in max-w-3xl">
            <p className="text-xs font-black uppercase text-[var(--primary)]">FAQ</p>
            <h2 className="mt-3 text-3xl font-black leading-tight text-balance text-[var(--text-strong)] md:text-4xl">
              Practical details before you launch.
            </h2>
          </div>
          <div className="stagger mt-7 space-y-3">
            {faq.map((item) => (
              <details key={item.q} className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-5 shadow-[var(--shadow-sm)]">
                <summary className="cursor-pointer list-none text-lg font-black leading-7 text-[var(--text-strong)]">{item.q}</summary>
                <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-14 pt-12">
        <div className="section-wrap">
          <div className="rounded-[8px] border border-[var(--border-default)] bg-[var(--hero-bg)] p-8 text-[var(--hero-foreground)] shadow-[var(--shadow)] md:p-10">
            <p className="text-xs font-black uppercase text-[#99e8d5]">Start operating cleanly</p>
            <h2 className="mt-3 max-w-4xl text-3xl font-black leading-tight text-balance md:text-5xl">
              Build a LinkedIn publishing workflow your team can trust every day.
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--hero-muted)] md:text-base">
              Generate faster, keep human approval explicit, and publish with logs that are easy to audit.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/signup">
                <Button>Create account</Button>
              </Link>
              <Link href="/features">
                <Button variant="outline" className="border-white/25 bg-white/10 text-white hover:bg-white/16">
                  View features
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </main>
  );
}

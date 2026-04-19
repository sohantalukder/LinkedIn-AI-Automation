import Link from "next/link";
import { ArrowRight, CheckCircle2, LockKeyhole, PlayCircle, ShieldCheck, Sparkles, Timer } from "lucide-react";
import { PublicFooter } from "@/components/marketing/public-footer";
import { PublicHeader } from "@/components/marketing/public-header";
import { Button } from "@/components/ui/button";
import { featureMatrix, roadmapColumns, workflowTimeline } from "@/lib/marketing-content";

const trustStrip = ["Official LinkedIn OAuth", "Approval-first rules", "Queue-backed scheduling", "Publish logs and retries"];

const useCases = [
  {
    title: "Founder-led content",
    text: "Move from idea to polished post quickly while keeping final voice review in your own hands."
  },
  {
    title: "Agency operations",
    text: "Handle multiple client drafts with clear approval states and consistent publish controls."
  },
  {
    title: "In-house GTM teams",
    text: "Run weekly social workflows with scheduling reliability and transparent status history."
  }
];

const faq = [
  {
    q: "Can a draft publish without approval?",
    a: "No. Publish and schedule actions only work after explicit approval."
  },
  {
    q: "Does dark and light mode work everywhere?",
    a: "Yes. Theme preference is shared across public, auth, and dashboard screens."
  },
  {
    q: "What if LinkedIn API publishing fails?",
    a: "The draft is marked failed with logs, and retry actions remain available."
  }
];

export default function HomePage() {
  return (
    <main className="bg-[var(--background)] text-[var(--foreground)]">
      <section className="relative overflow-hidden bg-[var(--hero-bg)] text-[var(--hero-foreground)]">
        <img
          src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1800&q=80"
          alt="Team collaborating around a strategy table"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/24 to-black/66" />
        <PublicHeader inverse className="relative border-b-0 bg-transparent" />
        <div className="relative mx-auto max-w-7xl px-6 pb-14 pt-10 md:pt-14">
          <p className="motion-in inline-flex items-center gap-2 rounded-[8px] border border-white/20 bg-white/8 px-3 py-1.5 text-xs font-black uppercase text-[#98e8d5]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Production-grade LinkedIn workflow
          </p>
          <h1 className="motion-in motion-delay-1 mt-5 max-w-5xl text-4xl font-black leading-tight text-balance md:text-7xl">
            Ship more content with AI speed and human approval control.
          </h1>
          <p className="motion-in motion-delay-2 mt-5 max-w-4xl text-base leading-7 text-[var(--hero-muted)] md:text-lg">
            LinkedFlow gives your team a structured path from brief to generated draft, review, approval, and scheduled publishing through official LinkedIn APIs.
          </p>
          <div className="motion-in motion-delay-3 mt-8 flex flex-wrap gap-3">
            <Link href="/signup">
              <Button>
                Start free
                <ArrowRight className="ml-2 h-4 w-4" />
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
              <span key={item} className="rounded-[8px] border border-white/14 bg-black/22 px-3 py-1.5">
                {item}
              </span>
            ))}
          </div>
          <div className="three-d-scene motion-in motion-delay-3 mt-8">
            <div className="three-d-grid">
              <article className="three-d-card">
                <p className="text-xs font-black uppercase text-[var(--primary)]">Brief</p>
                <h2 className="mt-2 text-lg font-black">Topic + audience + goal</h2>
                <p className="mt-2 text-sm text-[var(--muted-foreground)]">Give the system focused context for high-quality generation.</p>
              </article>
              <article className="three-d-card three-d-card-mid">
                <p className="text-xs font-black uppercase text-[var(--signal)]">Generate</p>
                <h2 className="mt-2 text-lg font-black">Content + image pipeline</h2>
                <p className="mt-2 text-sm text-[var(--muted-foreground)]">Create complete drafts with CTA, hashtags, and visual output.</p>
              </article>
              <article className="three-d-card three-d-card-top">
                <p className="text-xs font-black uppercase text-[var(--success)]">Approve</p>
                <h2 className="mt-2 text-lg font-black">Explicit human review</h2>
                <p className="mt-2 text-sm text-[var(--muted-foreground)]">Keep publishing locked until a final approval is recorded.</p>
              </article>
              <article className="three-d-card">
                <p className="text-xs font-black uppercase text-[var(--warning)]">Publish</p>
                <h2 className="mt-2 text-lg font-black">Now or scheduled</h2>
                <p className="mt-2 text-sm text-[var(--muted-foreground)]">Deliver through LinkedIn API with job retries and publish logs.</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--section-background)] px-6 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-sm font-bold text-[var(--muted-foreground)]">
          <span>Trusted workflow for founders, agencies, and in-house GTM teams.</span>
          <div className="flex flex-wrap gap-2">
            <Link href="/features" className="rounded-[8px] bg-[var(--muted)] px-3 py-1.5 hover:text-[var(--foreground)]">
              See features
            </Link>
            <Link href="/security" className="rounded-[8px] bg-[var(--muted)] px-3 py-1.5 hover:text-[var(--foreground)]">
              Review security
            </Link>
          </div>
        </div>
      </section>

      <section className="px-6 py-14 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="motion-in max-w-3xl">
            <p className="text-xs font-black uppercase text-[var(--primary)]">Feature set</p>
            <h2 className="mt-3 text-3xl font-black leading-tight text-balance md:text-5xl">Everything needed to run your LinkedIn publishing engine.</h2>
          </div>
          <div className="stagger mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featureMatrix.map((feature) => (
              <article key={feature.title} className="rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]">
                <h3 className="text-xl font-black leading-tight">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)]">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--section-background)] px-6 py-14 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="motion-in max-w-3xl">
            <p className="text-xs font-black uppercase text-[var(--primary)]">Workflow</p>
            <h2 className="mt-3 text-3xl font-black leading-tight text-balance md:text-5xl">From idea to publication in four controlled steps.</h2>
          </div>
          <div className="stagger mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {workflowTimeline.map((item) => (
              <article key={item.step} className="rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-sm)]">
                <p className="text-xs font-black uppercase text-[var(--primary)]">Step {item.step}</p>
                <h3 className="mt-2 text-lg font-black">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)]">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-14 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1fr_360px]">
          <article className="motion-in rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]">
            <p className="text-xs font-black uppercase text-[var(--primary)]">Safety and governance</p>
            <h2 className="mt-3 text-3xl font-black leading-tight text-balance md:text-4xl">No post leaves your system without approval.</h2>
            <p className="mt-4 text-sm leading-7 text-[var(--muted-foreground)]">
              Approval gating is enforced in backend rules. Draft state transitions are validated for every publish and schedule request.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[8px] bg-[var(--card-muted)] p-4">
                <LockKeyhole className="h-5 w-5 text-[var(--primary)]" />
                <p className="mt-2 text-sm font-black">Approval lock</p>
              </div>
              <div className="rounded-[8px] bg-[var(--card-muted)] p-4">
                <Timer className="h-5 w-5 text-[var(--primary)]" />
                <p className="mt-2 text-sm font-black">Queue scheduling</p>
              </div>
              <div className="rounded-[8px] bg-[var(--card-muted)] p-4">
                <PlayCircle className="h-5 w-5 text-[var(--primary)]" />
                <p className="mt-2 text-sm font-black">Retry control</p>
              </div>
            </div>
          </article>
          <img
            src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80"
            alt="Analytics dashboard with campaign data"
            className="motion-in motion-delay-1 h-full min-h-84 w-full rounded-[8px] border border-[var(--border)] object-cover shadow-[var(--shadow-sm)]"
          />
        </div>
      </section>

      <section className="bg-[var(--section-background)] px-6 py-14 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="motion-in max-w-3xl">
            <p className="text-xs font-black uppercase text-[var(--primary)]">Use cases</p>
            <h2 className="mt-3 text-3xl font-black leading-tight text-balance md:text-5xl">Built for the teams that publish every week.</h2>
          </div>
          <div className="stagger mt-8 grid gap-4 md:grid-cols-3">
            {useCases.map((item) => (
              <article key={item.title} className="rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]">
                <Sparkles className="h-5 w-5 text-[var(--primary)]" />
                <h3 className="mt-3 text-xl font-black leading-tight">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)]">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-14 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="motion-in flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl">
              <p className="text-xs font-black uppercase text-[var(--primary)]">Roadmap snapshot</p>
              <h2 className="mt-3 text-3xl font-black leading-tight text-balance md:text-5xl">What is available now, and what is coming next.</h2>
            </div>
            <Link href="/roadmap" className="inline-flex items-center gap-2 text-sm font-black text-[var(--primary)]">
              Full roadmap
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="stagger mt-8 grid gap-4 md:grid-cols-3">
            {roadmapColumns.map((item) => (
              <article key={item.label} className="rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]">
                <p className="text-xs font-black uppercase text-[var(--primary)]">{item.label}</p>
                <h3 className="mt-2 text-xl font-black">{item.title}</h3>
                <ul className="mt-3 space-y-2 text-sm leading-7 text-[var(--muted-foreground)]">
                  {item.points.map((point) => (
                    <li key={point} className="inline-flex gap-2">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[var(--primary)]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--section-background)] px-6 py-14 md:py-20">
        <div className="mx-auto max-w-5xl">
          <div className="motion-in max-w-3xl">
            <p className="text-xs font-black uppercase text-[var(--primary)]">FAQ</p>
            <h2 className="mt-3 text-3xl font-black leading-tight text-balance md:text-4xl">Practical questions teams ask before launch.</h2>
          </div>
          <div className="stagger mt-7 space-y-3">
            {faq.map((item) => (
              <details key={item.q} className="rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-sm)]">
                <summary className="cursor-pointer list-none text-lg font-black leading-7">{item.q}</summary>
                <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pb-14 pt-12">
        <div className="mx-auto max-w-7xl rounded-[8px] border border-[var(--border)] bg-[var(--hero-bg)] p-8 text-[var(--hero-foreground)] shadow-[var(--shadow)] md:p-10">
          <p className="text-xs font-black uppercase text-[#98e8d5]">Launch your workflow</p>
          <h2 className="mt-3 max-w-4xl text-3xl font-black leading-tight text-balance md:text-5xl">
            Build a clean LinkedIn publishing operation your team can trust every day.
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--hero-muted)] md:text-base">
            Generate stronger drafts, keep approvals explicit, and publish with scheduling and retry confidence.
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
      </section>

      <PublicFooter />
    </main>
  );
}

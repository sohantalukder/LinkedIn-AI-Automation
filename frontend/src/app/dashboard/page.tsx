"use client";

import Link from "next/link";
import { CalendarClock, CheckCircle2, FileWarning, Send, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { DraftTable } from "@/components/drafts/draft-table";
import { useDrafts } from "@/hooks/useDrafts";
import { useLinkedIn } from "@/hooks/useLinkedIn";
import { StatusCard } from "@/components/ui/status-card";

export default function DashboardPage() {
  const drafts = useDrafts();
  const linkedin = useLinkedIn();
  const data = drafts.data ?? [];
  const pending = data.filter((draft) => draft.status === "PENDING_APPROVAL").length;
  const scheduled = data.filter((draft) => draft.status === "SCHEDULED").length;
  const posted = data.filter((draft) => draft.status === "POSTED").length;
  const failed = data.filter((draft) => draft.status === "FAILED").length;
  const metrics = [
    { label: "Awaiting approval", value: pending, helper: "review queue", icon: ShieldCheck, tone: "bg-[var(--primary-soft)] text-[var(--primary)]" },
    { label: "Scheduled posts", value: scheduled, helper: "ready to publish", icon: CalendarClock, tone: "bg-[var(--signal-surface)] text-[var(--signal)]" },
    { label: "Published", value: posted, helper: "live on linkedin", icon: Send, tone: "bg-[var(--success-surface)] text-[var(--success)]" },
    { label: "Needs attention", value: failed, helper: "retry available", icon: FileWarning, tone: "bg-[var(--danger-surface)] text-[var(--accent)]" }
  ];

  return (
    <div className="space-y-7">
      <section className="overflow-hidden rounded-[8px] border border-[var(--border-default)] bg-[var(--hero-bg)] text-[var(--hero-foreground)] shadow-[var(--shadow)]">
        <div className="grid gap-0 lg:grid-cols-[1fr_340px]">
          <div className="p-6 md:p-8">
            <p className="text-xs font-black uppercase text-[var(--primary)]">Approval-first workspace</p>
            <h2 className="mt-3 max-w-3xl text-2xl font-black leading-tight text-balance sm:text-3xl md:text-5xl">
              Create, review, and publish LinkedIn posts without losing control.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-[var(--hero-muted)] md:text-base">
              Every generated post becomes a draft first. Edit, approve, schedule, and keep a publish record for each outcome.
            </p>
            <div className="mt-5 rounded-[8px] border border-white/12 bg-white/[0.06] p-4 lg:hidden">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-black">{linkedin.status.data?.connected ? "LinkedIn connected" : "Connect LinkedIn"}</p>
                  <p className="text-xs text-[var(--hero-muted)]">Required before publishing</p>
                </div>
                <Link href="/dashboard/settings">
                  <Button variant="outline" className="border-white/25 bg-white/10 text-[var(--hero-foreground)] hover:bg-white/16">
                    Manage
                  </Button>
                </Link>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/dashboard/generate"><Button>Generate draft</Button></Link>
              <Link href="/dashboard/drafts"><Button variant="outline" className="border-white/25 bg-white/10 text-[var(--hero-foreground)] hover:bg-white/15">Review drafts</Button></Link>
            </div>
          </div>
          <div className="hidden border-t border-white/10 p-5 lg:block lg:border-l lg:border-t-0">
            <div className="rounded-[8px] border border-white/10 bg-white/[0.06] p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-[8px] bg-[var(--primary)] text-[var(--primary-foreground)]">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-black">{linkedin.status.data?.connected ? "LinkedIn connected" : "Connect LinkedIn"}</div>
                  <div className="text-sm text-white/62">Required before publishing</div>
                </div>
              </div>
              <Link href="/dashboard/settings" className="mt-5 block">
                <Button variant="outline" className="w-full border-white/25 bg-white/10 text-[var(--hero-foreground)] hover:bg-white/16">Manage connection</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <StatusCard key={metric.label} {...metric} icon={Icon} />
          );
        })}
      </div>

      <div className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] px-4 py-3 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--text-muted)]">
          <span className="rounded-[8px] bg-[var(--surface-muted)] px-2.5 py-1 font-bold text-[var(--text-body)]">Operator note</span>
          Keep LinkedIn connected in settings before approving drafts for publish.
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-black text-[var(--text-strong)]">Recent drafts</h3>
          <p className="text-sm text-[var(--text-muted)]">Newest work in your approval queue.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/generate"><Button>Generate draft</Button></Link>
          <Link href="/dashboard/drafts"><Button variant="outline">View all</Button></Link>
        </div>
      </div>
      {data.length ? <DraftTable drafts={data.slice(0, 5)} /> : <EmptyState title="No drafts yet" text="Generate your first approval-ready LinkedIn post." />}
    </div>
  );
}

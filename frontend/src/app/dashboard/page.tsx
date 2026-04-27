"use client";

import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  FileText,
  Linkedin,
  PenLine,
  Send,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useDrafts } from "@/hooks/useDrafts";
import { useLinkedIn } from "@/hooks/useLinkedIn";
import { cn } from "@/lib/utils";

const stages = [
  { key: "PENDING_APPROVAL", label: "Pending", hint: "Needs review", color: "#efbf56" },
  { key: "APPROVED", label: "Approved", hint: "Ready", color: "#53d39a" },
  { key: "SCHEDULED", label: "Scheduled", hint: "Queued", color: "#71acdc" },
  { key: "POSTED", label: "Posted", hint: "Live", color: "#56cdb0" },
  { key: "FAILED", label: "Failed", hint: "Repair", color: "#fe8668" }
] as const;

export default function DashboardPage() {
  const drafts = useDrafts();
  const linkedin = useLinkedIn();
  const data = drafts.data ?? [];
  const connected = Boolean(linkedin.status.data?.connected);

  const counts = {
    total: data.length,
    pending: data.filter((draft) => draft.status === "PENDING_APPROVAL").length,
    approved: data.filter((draft) => draft.status === "APPROVED").length,
    scheduled: data.filter((draft) => draft.status === "SCHEDULED").length,
    posted: data.filter((draft) => draft.status === "POSTED").length,
    failed: data.filter((draft) => draft.status === "FAILED").length
  };

  const readyCount = counts.approved + counts.scheduled;
  const blockedCount = counts.pending + counts.failed;
  const completionRate = counts.total ? Math.round((counts.posted / counts.total) * 100) : 0;
  const maxStageCount = Math.max(counts.pending, counts.approved, counts.scheduled, counts.posted, counts.failed, 1);

  return (
    <div className="mx-auto max-w-[1280px] space-y-6">
      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="overflow-hidden rounded-[8px] border border-[var(--border-default)] bg-[linear-gradient(135deg,color-mix(in_srgb,var(--primary)_14%,var(--surface-base)),var(--surface-base)_42%,color-mix(in_srgb,var(--signal)_12%,var(--surface-base)))] shadow-[var(--shadow-sm)]">
          <div className="p-6 md:p-7">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-3xl">
                <p className="inline-flex items-center gap-2 rounded-[8px] bg-[var(--surface-base)] px-2.5 py-1.5 text-xs font-black uppercase text-[var(--primary)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Command Center
                </p>
                <h2 className="mt-4 text-3xl font-black leading-tight text-[var(--text-strong)] md:text-4xl">Publishing dashboard</h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">
                  See what needs review, what is ready to publish, and where the LinkedIn workflow is blocked.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/dashboard/generate">
                  <Button aria-label="Generate" className="min-h-10 px-3 sm:px-4">
                    <PenLine className="h-4 w-4" />
                    <span className="hidden sm:inline">Generate</span>
                  </Button>
                </Link>
                <Link href="/dashboard/drafts">
                  <Button aria-label="Review drafts" variant="outline" className="min-h-10 px-3 sm:px-4">
                    <span className="hidden sm:inline">Review</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <KpiTile icon={ShieldCheck} label="Review" value={counts.pending} helper="pending approvals" color="#56cdb0" />
              <KpiTile icon={CalendarClock} label="Ready" value={readyCount} helper="approved or scheduled" color="#71acdc" />
              <KpiTile icon={Send} label="Live" value={counts.posted} helper={`${completionRate}% published`} color="#53d39a" />
              <KpiTile icon={AlertTriangle} label="Blocked" value={blockedCount} helper="needs attention" color="#fe8668" />
            </div>
          </div>
        </div>

        <aside className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-black text-[var(--text-strong)]">Next Action</p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">Highest leverage task right now.</p>
            </div>
            <span className={cn("grid h-10 w-10 place-items-center rounded-[8px]", counts.failed ? "bg-[var(--danger-surface)] text-[var(--accent)]" : "bg-[var(--primary-soft)] text-[var(--primary)]")}>
              {counts.failed ? <AlertTriangle className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
            </span>
          </div>
          <h3 className="mt-5 text-2xl font-black leading-tight text-[var(--text-strong)]">
            {counts.failed ? "Repair failed posts" : counts.pending ? "Approve drafts" : "Fill the queue"}
          </h3>
          <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">
            {counts.failed
              ? "Review failed publish attempts and retry after checking the connection."
              : counts.pending
                ? "Approval unlocks scheduling and publishing controls."
                : "Generate fresh posts to keep the pipeline moving."}
          </p>
          <Link href={counts.failed || counts.pending ? "/dashboard/drafts" : "/dashboard/generate"} className="mt-5 block">
            <Button variant="outline" className="w-full justify-between">
              Open workflow
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/dashboard/settings" className="mt-3 flex items-center justify-between rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-raised)] px-3 py-2.5 text-sm font-bold">
            <span className="inline-flex items-center gap-2">
              <span className={cn("h-2.5 w-2.5 rounded-full", connected ? "bg-[var(--success)]" : "bg-[var(--accent)]")} />
              {connected ? "LinkedIn connected" : "Connect LinkedIn"}
            </span>
            <Linkedin className="h-4 w-4 text-[var(--text-subtle)]" />
          </Link>
        </aside>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
        <div className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-sm)]">
          <PanelHeader title="Workflow Shape" description="A quick visual of draft volume across the publishing lifecycle." />
          <div className="p-5 md:p-6">
            <div className="grid h-72 grid-cols-5 items-end gap-3 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-raised)] p-4">
              {stages.map((stage) => {
                const value = getStageCount(stage.key, counts);
                const height = Math.max((value / maxStageCount) * 100, value ? 16 : 5);
                return (
                  <div key={stage.key} className="flex h-full min-w-0 flex-col justify-end gap-3">
                    <div className="flex min-h-0 flex-1 items-end">
                      <div
                        className="w-full rounded-t-[8px] shadow-[0_12px_30px_rgba(0,0,0,0.16)]"
                        style={{ height: `${height}%`, background: stage.color }}
                      />
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-black text-[var(--text-strong)]">{value}</p>
                      <p className="truncate text-xs font-black uppercase text-[var(--text-muted)]">{stage.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-5">
              {stages.map((stage) => (
                <div key={stage.key} className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-raised)] px-3 py-2">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-body)]">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: stage.color }} />
                    {stage.hint}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <HealthCard label="Ready to move" value={readyCount} helper="approved or scheduled" icon={CheckCircle2} tone="success" />
          <HealthCard label="Blocked work" value={blockedCount} helper="pending or failed" icon={AlertTriangle} tone={blockedCount ? "danger" : "muted"} />
          <HealthCard label="Total drafts" value={counts.total} helper="all workflow states" icon={FileText} tone="primary" />
        </div>
      </section>
    </div>
  );
}

function getStageCount(key: (typeof stages)[number]["key"], counts: Record<string, number>) {
  return {
    PENDING_APPROVAL: counts.pending,
    APPROVED: counts.approved,
    SCHEDULED: counts.scheduled,
    POSTED: counts.posted,
    FAILED: counts.failed
  }[key];
}

function PanelHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="border-b border-[var(--border-default)] px-5 py-4 md:px-6">
      <h3 className="font-black text-[var(--text-strong)]">{title}</h3>
      <p className="mt-1 text-sm text-[var(--text-muted)]">{description}</p>
    </div>
  );
}

function KpiTile({ icon: Icon, label, value, helper, color }: { icon: typeof ShieldCheck; label: string; value: number; helper: string; color: string }) {
  return (
    <div className="relative overflow-hidden rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-4">
      <div className="absolute inset-x-0 top-0 h-1" style={{ background: color }} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase text-[var(--text-muted)]">{label}</p>
          <p className="mt-2 text-3xl font-black text-[var(--text-strong)]">{value}</p>
        </div>
        <span className="grid h-10 w-10 place-items-center rounded-[8px]" style={{ background: `color-mix(in srgb, ${color} 18%, transparent)`, color }}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 text-sm text-[var(--text-muted)]">{helper}</p>
    </div>
  );
}

function HealthCard({ icon: Icon, label, value, helper, tone }: { icon: typeof FileText; label: string; value: number; helper: string; tone: "primary" | "success" | "danger" | "muted" }) {
  const tones = {
    primary: "bg-[var(--primary-soft)] text-[var(--primary)]",
    success: "bg-[var(--success-surface)] text-[var(--success)]",
    danger: "bg-[var(--danger-surface)] text-[var(--accent)]",
    muted: "bg-[var(--surface-muted)] text-[var(--text-muted)]"
  };
  return (
    <div className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-5 shadow-[var(--shadow-sm)]">
      <div className="flex items-center justify-between gap-4">
        <span className={cn("grid h-11 w-11 place-items-center rounded-[8px]", tones[tone])}>
          <Icon className="h-5 w-5" />
        </span>
        <span className="text-3xl font-black text-[var(--text-strong)]">{value}</span>
      </div>
      <p className="mt-4 text-sm font-black text-[var(--text-strong)]">{label}</p>
      <p className="mt-1 text-sm text-[var(--text-muted)]">{helper}</p>
    </div>
  );
}

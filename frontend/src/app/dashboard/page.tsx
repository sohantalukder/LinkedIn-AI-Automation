"use client";

import Link from "next/link";
import { CalendarClock, CheckCircle2, FileWarning, Send, ShieldCheck } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { DraftTable } from "@/components/drafts/draft-table";
import { useDrafts } from "@/hooks/useDrafts";
import { useLinkedIn } from "@/hooks/useLinkedIn";

export default function DashboardPage() {
  const drafts = useDrafts();
  const linkedin = useLinkedIn();
  const data = drafts.data ?? [];
  const pending = data.filter((draft) => draft.status === "PENDING_APPROVAL").length;
  const scheduled = data.filter((draft) => draft.status === "SCHEDULED").length;
  const posted = data.filter((draft) => draft.status === "POSTED").length;
  const failed = data.filter((draft) => draft.status === "FAILED").length;
  const metrics = [
    { label: "Waiting approval", value: pending, icon: ShieldCheck, tone: "bg-[var(--primary-soft)] text-[var(--primary)]" },
    { label: "Scheduled", value: scheduled, icon: CalendarClock, tone: "bg-[#e6f0f8] text-[var(--signal)]" },
    { label: "Posted", value: posted, icon: Send, tone: "bg-[#e4f5ea] text-[var(--success)]" },
    { label: "Needs attention", value: failed, icon: FileWarning, tone: "bg-[#fff2ee] text-[var(--accent)]" }
  ];

  return (
    <div className="space-y-7">
      <section className="page-band rounded-[8px] p-5 md:p-7">
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <div>
            <p className="text-sm font-black uppercase text-[var(--primary)]">Approval-first automation</p>
            <h2 className="mt-2 max-w-3xl text-3xl font-black leading-tight text-balance md:text-4xl">
              Keep every LinkedIn post reviewed, scheduled, and traceable.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)] md:text-base">
              Generate drafts with AI, approve the final version, and publish with logs that make the workflow easy to trust.
            </p>
          </div>
          <div className="rounded-[8px] border border-[var(--border)] bg-white p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-[8px] bg-[var(--primary-soft)] text-[var(--primary)]">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div>
                <div className="font-black">{linkedin.status.data?.connected ? "LinkedIn connected" : "Connect LinkedIn"}</div>
                <div className="text-sm text-[var(--muted-foreground)]">Required before publishing</div>
              </div>
            </div>
            <Link href="/dashboard/settings" className="mt-4 block">
              <Button variant="outline" className="w-full">Manage connection</Button>
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-3xl font-black">{metric.value}</div>
                  <div className="mt-1 text-sm font-semibold text-[var(--muted-foreground)]">{metric.label}</div>
                </div>
                <span className={`grid h-12 w-12 place-items-center rounded-[8px] ${metric.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-black">Recent drafts</h3>
          <p className="text-sm text-[var(--muted-foreground)]">The newest work in your approval queue.</p>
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

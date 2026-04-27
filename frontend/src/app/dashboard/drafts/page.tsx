"use client";

import { CheckCircle2, Clock3, FileText, Search, Send, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { DraftTable } from "@/components/drafts/draft-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useDrafts } from "@/hooks/useDrafts";
import { cn } from "@/lib/utils";

const statusFilters = [
  { value: "", label: "All" },
  { value: "PENDING_APPROVAL", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "POSTED", label: "Posted" },
  { value: "FAILED", label: "Failed" }
];

export default function DraftsPage() {
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const allDrafts = useDrafts();
  const drafts = useDrafts(status || undefined);
  const allData = allDrafts.data ?? [];
  const data = (drafts.data ?? []).filter((draft) => {
    const search = query.trim().toLowerCase();
    if (!search) return true;
    return [draft.topic, draft.content, draft.audience, draft.goal].some((value) => value?.toLowerCase().includes(search));
  });

  const counts = {
    total: allData.length,
    pending: allData.filter((draft) => draft.status === "PENDING_APPROVAL").length,
    approved: allData.filter((draft) => draft.status === "APPROVED").length,
    scheduled: allData.filter((draft) => draft.status === "SCHEDULED").length,
    failed: allData.filter((draft) => draft.status === "FAILED").length
  };

  return (
    <div className="mx-auto max-w-[1280px] space-y-6">
      <section className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-sm)]">
        <div className="flex flex-col gap-5 p-5 md:p-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-black uppercase text-[var(--primary)]">Draft Library</p>
            <h2 className="mt-2 text-2xl font-black leading-tight text-[var(--text-strong)] md:text-3xl">Draft queue</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
              Review generated drafts, approve final copy, schedule posts, and inspect failed publishing attempts.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-[minmax(240px,320px)_180px]">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-subtle)]" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search drafts" className="pl-9" />
            </label>
            <Select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">All statuses</option>
              <option value="PENDING_APPROVAL">Pending approval</option>
              <option value="APPROVED">Approved</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="POSTED">Posted</option>
              <option value="FAILED">Failed</option>
            </Select>
          </div>
        </div>

        <div className="grid border-t border-[var(--border-default)] sm:grid-cols-2 xl:grid-cols-5">
          <SummaryItem icon={FileText} label="Total" value={counts.total} />
          <SummaryItem icon={Clock3} label="Pending" value={counts.pending} />
          <SummaryItem icon={CheckCircle2} label="Approved" value={counts.approved} />
          <SummaryItem icon={Send} label="Scheduled" value={counts.scheduled} />
          <SummaryItem icon={TriangleAlert} label="Failed" value={counts.failed} alert={counts.failed > 0} />
        </div>
      </section>

      <section className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-sm)]">
        <div className="flex flex-col gap-4 border-b border-[var(--border-default)] px-5 py-4 md:px-6 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h3 className="font-black text-[var(--text-strong)]">Queue</h3>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Showing {data.length} {data.length === 1 ? "draft" : "drafts"}
              {status ? ` in ${statusFilters.find((item) => item.value === status)?.label.toLowerCase()}` : ""}.
            </p>
          </div>
          <div className="flex gap-1 overflow-x-auto rounded-[8px] bg-[var(--surface-raised)] p-1">
            {statusFilters.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatus(item.value)}
                className={cn(
                  "focus-ring h-9 shrink-0 rounded-[8px] px-3 text-xs font-black transition-colors",
                  status === item.value
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                    : "text-[var(--text-muted)] hover:bg-[var(--surface-base)] hover:text-[var(--text-body)]"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 md:p-4">
          {drafts.isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((item) => (
                <div key={item} className="h-24 animate-pulse rounded-[8px] bg-[var(--surface-raised)]" />
              ))}
            </div>
          ) : data.length ? (
            <DraftTable drafts={data} />
          ) : (
            <EmptyState title="No drafts found" text="Try a different filter or generate a new draft." />
          )}
        </div>
      </section>
    </div>
  );
}

function SummaryItem({
  icon: Icon,
  label,
  value,
  alert = false
}: {
  icon: typeof FileText;
  label: string;
  value: number;
  alert?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-[var(--border-default)] px-5 py-4 last:border-b-0 sm:[&:nth-last-child(-n+1)]:border-b-0 xl:border-b-0 xl:border-r xl:last:border-r-0 md:px-6">
      <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-[8px]", alert ? "bg-[var(--danger-surface)] text-[var(--accent)]" : "bg-[var(--primary-soft)] text-[var(--primary)]")}>
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <p className="text-xs font-black uppercase text-[var(--text-muted)]">{label}</p>
        <p className="mt-1 text-xl font-black text-[var(--text-strong)]">{value}</p>
      </div>
    </div>
  );
}

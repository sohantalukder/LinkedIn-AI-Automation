"use client";

import { useState } from "react";
import { DraftTable } from "@/components/drafts/draft-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/select";
import { useDrafts } from "@/hooks/useDrafts";

export default function DraftsPage() {
  const [status, setStatus] = useState("");
  const drafts = useDrafts(status || undefined);
  const data = drafts.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black">Drafts</h2>
          <p className="text-sm text-[var(--muted-foreground)]">Review, approve, regenerate, schedule, or publish.</p>
        </div>
        <Select className="w-56" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="PENDING_APPROVAL">Pending approval</option>
          <option value="APPROVED">Approved</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="POSTED">Posted</option>
          <option value="FAILED">Failed</option>
        </Select>
      </div>
      {data.length ? <DraftTable drafts={data} /> : <EmptyState title="No drafts found" text="Try a different status filter or generate a new draft." />}
    </div>
  );
}


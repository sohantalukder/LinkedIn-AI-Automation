"use client";

import { useState } from "react";
import { DraftTable } from "@/components/drafts/draft-table";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { useDrafts } from "@/hooks/useDrafts";

export default function DraftsPage() {
  const [status, setStatus] = useState("");
  const drafts = useDrafts(status || undefined);
  const data = drafts.data ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Draft library"
        title="Review and manage draft queue"
        description="Filter by status, open draft detail, edit copy, approve, schedule, or retry failed publishing."
        actions={
          <Select className="w-56" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            <option value="PENDING_APPROVAL">Pending approval</option>
            <option value="APPROVED">Approved</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="POSTED">Posted</option>
            <option value="FAILED">Failed</option>
          </Select>
        }
      />
      {data.length ? <DraftTable drafts={data} /> : <EmptyState title="No drafts found" text="Try a different status filter or generate a new draft." />}
    </div>
  );
}

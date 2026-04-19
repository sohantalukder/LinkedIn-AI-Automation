"use client";

import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { DraftTable } from "@/components/drafts/draft-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";

export default function HistoryPage() {
  const history = useQuery({ queryKey: ["history"], queryFn: api.history });
  const drafts = history.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black">History</h2>
          <p className="text-sm text-[var(--muted-foreground)]">Posted and failed drafts.</p>
        </div>
        <Button
          variant="outline"
          onClick={() => history.refetch().then(() => toast.success("History refreshed"))}
        >
          Refresh
        </Button>
      </div>
      {drafts.length ? <DraftTable drafts={drafts} /> : <EmptyState title="No publish history" text="Published and failed posts appear here." />}
    </div>
  );
}


"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { toast } from "sonner";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Table, Td, Th } from "@/components/ui/table";

export default function HistoryPage() {
  const history = useQuery({ queryKey: ["history"], queryFn: api.history });
  const drafts = history.data ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Publish record"
        title="Track publish outcomes and retries"
        description="Review successful posts, failed attempts, and rerun drafts that need another publish action."
        actions={
          <Button variant="outline" onClick={() => history.refetch().then(() => toast.success("History refreshed"))}>
            Refresh
          </Button>
        }
      />
      {drafts.length ? (
        <div className="overflow-hidden rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-sm)]">
          <Table>
            <thead>
              <tr>
                <Th>Topic</Th>
                <Th>Status</Th>
                <Th>Updated</Th>
                <Th>Action</Th>
              </tr>
            </thead>
            <tbody>
              {drafts.map((draft) => (
                <tr key={draft.id} className="transition hover:bg-[var(--surface-raised)]">
                  <Td className="font-semibold text-[var(--text-strong)]">{draft.topic}</Td>
                  <Td><Badge>{draft.status}</Badge></Td>
                  <Td className="text-[var(--text-muted)]">{new Date(draft.updatedAt).toLocaleString()}</Td>
                  <Td>
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/dashboard/drafts/${draft.id}`}><Button variant="outline">Open</Button></Link>
                      {draft.status === "FAILED" ? (
                        <Button
                          onClick={async () => {
                            try {
                              await api.retryPublish(draft.id);
                              await history.refetch();
                              toast.success("Retry sent");
                            } catch (error) {
                              toast.error(error instanceof Error ? error.message : "Retry failed");
                            }
                          }}
                        >
                          Retry
                        </Button>
                      ) : null}
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      ) : (
        <EmptyState title="No publish history" text="Published and failed posts appear here." />
      )}
    </div>
  );
}

"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { toast } from "sonner";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Table, Td, Th } from "@/components/ui/table";

export default function HistoryPage() {
  const history = useQuery({ queryKey: ["history"], queryFn: api.history });
  const drafts = history.data ?? [];

  return (
    <div className="space-y-5">
      <div className="page-band rounded-[8px] p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-black uppercase text-[var(--primary)]">Publish record</p>
          <h2 className="mt-1 text-3xl font-black">History</h2>
          <p className="text-sm text-[var(--muted-foreground)]">Posted and failed drafts.</p>
        </div>
        <Button
          variant="outline"
          onClick={() => history.refetch().then(() => toast.success("History refreshed"))}
        >
          Refresh
        </Button>
      </div>
      </div>
      {drafts.length ? (
        <div className="overflow-hidden rounded-[8px] border border-[var(--border)] bg-white shadow-sm">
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
                <tr key={draft.id} className="transition hover:bg-[#f8fbf9]">
                  <Td className="font-semibold">{draft.topic}</Td>
                  <Td><Badge>{draft.status}</Badge></Td>
                  <Td>{new Date(draft.updatedAt).toLocaleString()}</Td>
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

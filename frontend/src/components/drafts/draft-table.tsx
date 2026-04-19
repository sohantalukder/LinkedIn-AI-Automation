"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, Td, Th } from "@/components/ui/table";
import type { Draft } from "@/lib/types";

export function DraftTable({ drafts }: { drafts: Draft[] }) {
  return (
    <div className="overflow-hidden rounded-[8px] border border-[var(--border)] bg-white">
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
            <tr key={draft.id}>
              <Td>
                <div className="max-w-lg font-semibold">{draft.topic}</div>
                <div className="mt-1 line-clamp-2 text-xs text-[var(--muted-foreground)]">{draft.content}</div>
              </Td>
              <Td>
                <Badge>{draft.status}</Badge>
              </Td>
              <Td>{new Date(draft.updatedAt).toLocaleString()}</Td>
              <Td>
                <Link href={`/dashboard/drafts/${draft.id}`}>
                  <Button variant="outline">Open</Button>
                </Link>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}


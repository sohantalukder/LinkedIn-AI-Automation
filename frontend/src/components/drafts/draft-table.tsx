"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, Td, Th } from "@/components/ui/table";
import type { Draft } from "@/lib/types";

export function DraftTable({ drafts }: { drafts: Draft[] }) {
  return (
    <>
      <div className="grid gap-3 md:hidden">
        {drafts.map((draft) => (
          <Link
            key={draft.id}
            href={`/dashboard/drafts/${draft.id}`}
            className="hover-lift rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-4 shadow-[var(--shadow-sm)]"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="min-w-0 text-base font-black leading-6 text-[var(--text-strong)]">{draft.topic}</h3>
              <Badge>{draft.status}</Badge>
            </div>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--text-muted)]">{draft.content || "No content yet"}</p>
            <div className="mt-3 text-xs font-bold text-[var(--text-subtle)]">{new Date(draft.updatedAt).toLocaleString()}</div>
          </Link>
        ))}
      </div>
      <div className="hidden overflow-hidden rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-sm)] md:block">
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
              <Td>
                <div className="max-w-lg font-black text-[var(--text-strong)]">{draft.topic}</div>
                <div className="mt-1 line-clamp-2 max-w-xl text-sm leading-6 text-[var(--text-muted)]">
                  {draft.content || "Waiting for generated content"}
                </div>
              </Td>
              <Td>
                <Badge>{draft.status}</Badge>
              </Td>
              <Td className="text-sm text-[var(--text-muted)]">{new Date(draft.updatedAt).toLocaleString()}</Td>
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
    </>
  );
}

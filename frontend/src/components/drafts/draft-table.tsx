"use client";

import { ArrowUpRight, CalendarClock, FileText, ImageIcon, Target } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Draft } from "@/lib/types";

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

export function DraftTable({ drafts }: { drafts: Draft[] }) {
  return (
    <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)]">
      {drafts.map((draft) => (
        <article key={draft.id} className="group grid gap-4 p-4 transition-colors hover:bg-[var(--surface-raised)] md:grid-cols-[minmax(0,1fr)_220px_96px] md:items-center md:p-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="min-w-0 text-base font-black leading-6 text-[var(--text-strong)]">{draft.topic}</h3>
              <Badge>{draft.status}</Badge>
            </div>
            <p className="mt-2 line-clamp-2 max-w-3xl text-sm leading-6 text-[var(--text-muted)]">
              {draft.content || "Waiting for generated content."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-[var(--text-muted)]">
              <MetaPill icon={Target} label={draft.goal || "No goal"} />
              <MetaPill icon={FileText} label={draft.audience || "General audience"} />
              <MetaPill icon={ImageIcon} label={draft.imageUrl ? "Visual ready" : "No visual"} />
            </div>
          </div>

          <div className="grid gap-1 text-sm text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-2 font-bold text-[var(--text-body)]">
              <CalendarClock className="h-4 w-4 text-[var(--text-subtle)]" />
              Updated
            </span>
            <span>{formatDate(draft.updatedAt)}</span>
          </div>

          <Link href={`/dashboard/drafts/${draft.id}`} className="justify-self-start md:justify-self-end">
            <Button variant="outline" className="min-h-10">
              Open
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </Link>
        </article>
      ))}
    </div>
  );
}

function MetaPill({ icon: Icon, label }: { icon: typeof Target; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-[var(--surface-raised)] px-2.5 py-1">
      <Icon className="h-3.5 w-3.5 text-[var(--text-subtle)]" />
      {label}
    </span>
  );
}

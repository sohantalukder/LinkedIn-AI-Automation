"use client";

import Link from "next/link";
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

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>{pending}</CardTitle>
            <CardDescription>Waiting approval</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{scheduled}</CardTitle>
            <CardDescription>Scheduled</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{posted}</CardTitle>
            <CardDescription>Posted</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{linkedin.status.data?.connected ? "Connected" : "Not connected"}</CardTitle>
            <CardDescription>LinkedIn status</CardDescription>
          </CardHeader>
        </Card>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/dashboard/generate"><Button>Generate draft</Button></Link>
        <Link href="/dashboard/settings"><Button variant="outline">LinkedIn settings</Button></Link>
      </div>
      {data.length ? <DraftTable drafts={data.slice(0, 5)} /> : <EmptyState title="No drafts yet" text="Generate your first approval-ready LinkedIn post." />}
    </div>
  );
}


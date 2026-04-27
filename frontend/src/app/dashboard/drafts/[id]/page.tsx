"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import { Textarea } from "@/components/ui/textarea";
import { api, getProxiedImageUrl } from "@/lib/api-client";
import { useDraft, useDraftActions } from "@/hooks/useDrafts";

export default function DraftDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const draftQuery = useDraft(params.id);
  const actions = useDraftActions(params.id);
  const draft = draftQuery.data;
  const [saving, setSaving] = useState(false);

  async function save(formData: FormData) {
    if (!draft) return;
    setSaving(true);
    try {
      await api.updateDraft(draft.id, {
        content: String(formData.get("content")),
        hashtags: String(formData.get("hashtags")),
        cta: String(formData.get("cta")),
        imagePrompt: String(formData.get("imagePrompt"))
      });
      toast.success("Draft saved");
      await draftQuery.refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (draftQuery.isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-36 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-6 shadow-[var(--shadow-sm)]" />
        <div className="h-72 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-6 shadow-[var(--shadow-sm)]" />
      </div>
    );
  }
  if (!draft) return <p className="text-sm text-[var(--text-muted)]">Draft not found.</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Draft review"
        title={draft.topic}
        description={`Audience: ${draft.audience || "General audience"}. Edit copy, run approval, then publish now or schedule.`}
        actions={<Badge>{draft.status}</Badge>}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
      <Card className="p-0">
        <div className="border-b border-[var(--border-default)] p-5 md:p-6">
        <CardHeader>
          <CardTitle>Edit draft</CardTitle>
          <CardDescription>Refine message, CTA, hashtags, and visual prompt before approval.</CardDescription>
        </CardHeader>
        </div>
        <div className="p-5 md:p-6">
        <form action={save} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea id="content" name="content" defaultValue={draft.content ?? ""} className="min-h-72" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="cta">CTA</Label>
              <Input id="cta" name="cta" defaultValue={draft.cta ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hashtags">Hashtags</Label>
              <Input id="hashtags" name="hashtags" defaultValue={draft.hashtags ?? ""} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="imagePrompt">Image prompt</Label>
            <Textarea id="imagePrompt" name="imagePrompt" defaultValue={draft.imagePrompt ?? ""} />
          </div>
          <Button disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
        </form>
        </div>
      </Card>

      <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
        <Card className="overflow-hidden p-0">
          <div className="p-5 md:p-6">
          <CardHeader>
            <CardTitle>Live preview</CardTitle>
            <CardDescription>Approve before scheduling or publishing.</CardDescription>
          </CardHeader>
          </div>
          {draft.imageUrl ? (
            <img
              src={getProxiedImageUrl(draft.imageUrl)}
              alt={draft.imagePrompt ?? draft.topic}
              className="aspect-square w-full object-cover"
            />
          ) : null}
          {!draft.imageUrl ? (
            <div className="mx-5 rounded-[8px] border border-dashed border-[var(--border-default)] bg-[var(--surface-muted)] px-3 py-2 text-sm text-[var(--text-muted)] md:mx-6">
              No image attached for this draft.
            </div>
          ) : null}
          <div className="m-5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-muted)] p-4 text-sm leading-6 shadow-sm md:m-6">
            <div className="whitespace-pre-wrap">{[draft.content, draft.cta, draft.hashtags].filter(Boolean).join("\n\n")}</div>
          </div>
        </Card>

        <Card className="space-y-3 border-[var(--border-default)] bg-[var(--surface-raised)]">
          <CardHeader>
            <CardTitle>Approval actions</CardTitle>
            <CardDescription>Publishing stays blocked until this draft is approved.</CardDescription>
          </CardHeader>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            <Button
              variant="secondary"
              disabled={actions.regenerateContent.isPending}
              onClick={() => actions.regenerateContent.mutate(undefined, { onSuccess: () => toast.success("Content regenerated") })}
            >
              Regenerate content
            </Button>
            <Button
              variant="secondary"
              disabled={actions.regenerateImage.isPending}
              onClick={() => actions.regenerateImage.mutate(undefined, { onSuccess: () => toast.success("Image regenerated") })}
            >
              Regenerate image
            </Button>
            <Button
              disabled={actions.approve.isPending}
              onClick={() => actions.approve.mutate(undefined, { onSuccess: () => toast.success("Draft approved") })}
            >
              Approve
            </Button>
            <Button
              variant="outline"
              disabled={actions.publish.isPending}
              onClick={() => actions.publish.mutate(undefined, { onSuccess: () => toast.success("Published to LinkedIn") })}
            >
              Publish now
            </Button>
            <form
              action={(formData) => {
                const value = String(formData.get("scheduledAt"));
                actions.schedule.mutate(new Date(value).toISOString(), { onSuccess: () => toast.success("Draft scheduled") });
              }}
              className="grid gap-2 sm:col-span-2 xl:col-span-1"
            >
              <Input name="scheduledAt" type="datetime-local" required />
              <Button variant="outline" disabled={actions.schedule.isPending}>Schedule</Button>
            </form>
            <Button
              variant="danger"
              disabled={actions.reject.isPending}
              onClick={() => actions.reject.mutate(undefined, { onSuccess: () => toast.success("Draft moved back to draft") })}
            >
              Reject
            </Button>
            <Button
              variant="danger"
              onClick={async () => {
                try {
                  await api.deleteDraft(draft.id);
                  toast.success("Draft deleted");
                  router.push("/dashboard/drafts");
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Delete failed");
                }
              }}
            >
              Delete draft
            </Button>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Logs</CardTitle>
            <CardDescription>Generation and publish activity history.</CardDescription>
          </CardHeader>
          <div className="space-y-4 text-sm">
            <div>
              <h3 className="font-bold">Generation</h3>
              {draft.generationLogs?.length ? (
                <ul className="mt-2 space-y-2 text-[var(--text-muted)]">
                  {draft.generationLogs.map((log) => (
                    <li key={log.id} className="rounded-[8px] bg-[var(--surface-muted)] p-3">
                      {new Date(log.createdAt).toLocaleString()} · {log.contentModel || log.imageModel || "generation"}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[var(--text-muted)]">No generation logs yet.</p>
              )}
            </div>
            <div>
              <h3 className="font-bold">Publish</h3>
              {draft.publishLogs?.length ? (
                <ul className="mt-2 space-y-2 text-[var(--text-muted)]">
                  {draft.publishLogs.map((log) => (
                    <li key={log.id} className="rounded-[8px] bg-[var(--surface-muted)] p-3">
                      {new Date(log.createdAt).toLocaleString()} · HTTP {log.statusCode ?? "unknown"}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[var(--text-muted)]">No publish logs yet.</p>
              )}
            </div>
          </div>
        </Card>
      </aside>
      </div>
    </div>
  );
}

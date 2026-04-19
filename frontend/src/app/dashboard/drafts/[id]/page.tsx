"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api-client";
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

  if (draftQuery.isLoading) return <p className="text-sm text-[var(--muted-foreground)]">Loading draft...</p>;
  if (!draft) return <p>Draft not found.</p>;

  return (
    <div className="space-y-6">
      <section className="page-band rounded-[8px] p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase text-[var(--primary)]">Draft review</p>
            <h2 className="mt-1 max-w-4xl text-3xl font-black leading-tight text-balance">{draft.topic}</h2>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">{draft.audience || "General audience"}</p>
          </div>
          <Badge>{draft.status}</Badge>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
      <Card>
        <CardHeader>
          <CardTitle>Edit draft</CardTitle>
          <CardDescription>Make the post sound right before approval.</CardDescription>
        </CardHeader>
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
      </Card>

      <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
        <Card className="overflow-hidden p-0">
          <div className="p-5 md:p-6">
          <CardHeader>
            <CardTitle>Preview</CardTitle>
            <CardDescription>Approve before scheduling or publishing.</CardDescription>
          </CardHeader>
          </div>
          {draft.imageUrl ? (
            <img src={draft.imageUrl} alt={draft.imagePrompt ?? draft.topic} className="aspect-square w-full object-cover" />
          ) : null}
          <div className="m-5 whitespace-pre-wrap rounded-[8px] bg-[var(--muted)] p-4 text-sm leading-6 md:m-6">
            {[draft.content, draft.cta, draft.hashtags].filter(Boolean).join("\n\n")}
          </div>
        </Card>

        <Card className="space-y-3">
          <CardHeader>
            <CardTitle>Actions</CardTitle>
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
            <CardDescription>Generation and publish activity.</CardDescription>
          </CardHeader>
          <div className="space-y-4 text-sm">
            <div>
              <h3 className="font-bold">Generation</h3>
              {draft.generationLogs?.length ? (
                <ul className="mt-2 space-y-2 text-[var(--muted-foreground)]">
                  {draft.generationLogs.map((log) => (
                    <li key={log.id} className="rounded-[8px] bg-[var(--muted)] p-3">
                      {new Date(log.createdAt).toLocaleString()} · {log.contentModel || log.imageModel || "generation"}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[var(--muted-foreground)]">No generation logs yet.</p>
              )}
            </div>
            <div>
              <h3 className="font-bold">Publish</h3>
              {draft.publishLogs?.length ? (
                <ul className="mt-2 space-y-2 text-[var(--muted-foreground)]">
                  {draft.publishLogs.map((log) => (
                    <li key={log.id} className="rounded-[8px] bg-[var(--muted)] p-3">
                      {new Date(log.createdAt).toLocaleString()} · HTTP {log.statusCode ?? "unknown"}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[var(--muted-foreground)]">No publish logs yet.</p>
              )}
            </div>
          </div>
        </Card>
      </aside>
      </div>
    </div>
  );
}

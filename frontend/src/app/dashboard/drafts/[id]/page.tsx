"use client";

import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";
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
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>{draft.topic}</CardTitle>
              <CardDescription>{draft.audience || "General audience"}</CardDescription>
            </div>
            <Badge>{draft.status}</Badge>
          </div>
        </CardHeader>
        <form action={save} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea id="content" name="content" defaultValue={draft.content ?? ""} />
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

      <aside className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
            <CardDescription>Approve before scheduling or publishing.</CardDescription>
          </CardHeader>
          {draft.imageUrl ? (
            <img src={draft.imageUrl} alt={draft.imagePrompt ?? draft.topic} className="mb-4 aspect-square w-full rounded-[8px] object-cover" />
          ) : null}
          <div className="whitespace-pre-wrap rounded-[8px] bg-[var(--muted)] p-4 text-sm">
            {[draft.content, draft.cta, draft.hashtags].filter(Boolean).join("\n\n")}
          </div>
        </Card>

        <Card className="space-y-3">
          <CardHeader>
            <CardTitle>Actions</CardTitle>
          </CardHeader>
          <div className="grid gap-2">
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
              className="grid gap-2"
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
  );
}

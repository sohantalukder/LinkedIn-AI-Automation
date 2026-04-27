"use client";

import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock3,
  FileText,
  ImageIcon,
  Linkedin,
  LoaderCircle,
  MessageCircle,
  Repeat2,
  RefreshCw,
  Save,
  Send,
  ThumbsUp,
  Trash2,
  XCircle
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDraft, useDraftActions } from "@/hooks/useDrafts";
import { api, getProxiedImageUrl } from "@/lib/api-client";
import type { DraftVersion } from "@/lib/types";

function formatDate(value?: string | null) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

function countWords(value?: string | null) {
  return value?.trim().split(/\s+/).filter(Boolean).length ?? 0;
}

type ConfirmAction = "approve" | "reject" | "delete" | "regenerateContent" | "regenerateImage" | "restoreVersion";

export default function DraftDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const draftQuery = useDraft(params.id);
  const actions = useDraftActions(params.id);
  const draft = draftQuery.data;
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [selectedVersion, setSelectedVersion] = useState<DraftVersion | null>(null);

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
      <div className="mx-auto max-w-[1280px] space-y-5">
        <div className="h-36 animate-pulse rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-sm)]" />
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="h-[620px] animate-pulse rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-sm)]" />
          <div className="h-[620px] animate-pulse rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-sm)]" />
        </div>
      </div>
    );
  }

  if (!draft) {
    return (
      <Card className="mx-auto max-w-2xl text-center hover:transform-none">
        <p className="text-lg font-black text-[var(--text-strong)]">Draft not found</p>
        <p className="mt-2 text-sm text-[var(--text-muted)]">This draft may have been deleted or moved.</p>
        <Button className="mt-5" onClick={() => router.push("/dashboard/drafts")}>
          Back to drafts
        </Button>
      </Card>
    );
  }

  const composedPost = [draft.content, draft.cta, draft.hashtags].filter(Boolean).join("\n\n");
  const wordCount = countWords(composedPost);
  const canPublish = draft.status === "APPROVED" || draft.status === "SCHEDULED";
  const canSchedule = draft.status === "APPROVED";
  const previewNeedsToggle = composedPost.length > 520;
  const previewText = previewExpanded || !previewNeedsToggle ? composedPost : `${composedPost.slice(0, 520).trimEnd()}...`;
  const actionPending =
    actions.approve.isPending ||
    actions.reject.isPending ||
    actions.publish.isPending ||
    actions.schedule.isPending ||
    actions.regenerateContent.isPending ||
    actions.regenerateImage.isPending ||
    deleting;

  return (
    <div className="mx-auto max-w-[1280px] space-y-6">
      <section className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-sm)]">
        <div className="flex flex-col gap-5 p-5 md:p-6 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{draft.status}</Badge>
              <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-[var(--surface-muted)] px-2.5 py-1.5 text-xs font-bold text-[var(--text-muted)]">
                <Clock3 className="h-3.5 w-3.5" />
                Updated {formatDate(draft.updatedAt)}
              </span>
            </div>
            <h2 className="mt-4 max-w-4xl text-2xl font-black leading-tight text-[var(--text-strong)] md:text-3xl">{draft.topic}</h2>
            <div className="mt-4 grid gap-2 text-sm text-[var(--text-muted)] sm:grid-cols-3">
              <span className="rounded-[8px] bg-[var(--surface-raised)] px-3 py-2">
                <strong className="text-[var(--text-body)]">Audience:</strong> {draft.audience || "General"}
              </span>
              <span className="rounded-[8px] bg-[var(--surface-raised)] px-3 py-2">
                <strong className="text-[var(--text-body)]">Tone:</strong> {draft.tone || "Default"}
              </span>
              <span className="rounded-[8px] bg-[var(--surface-raised)] px-3 py-2">
                <strong className="text-[var(--text-body)]">Goal:</strong> {draft.goal || "Engagement"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 xl:min-w-[300px]">
            <MiniMetric label="Words" value={wordCount} />
            <MiniMetric label="Visual" value={draft.imageUrl ? "Yes" : "No"} />
            <MiniMetric label="Logs" value={(draft.generationLogs?.length ?? 0) + (draft.publishLogs?.length ?? 0)} />
          </div>
        </div>

        <div className="border-t border-[var(--border-default)] bg-[var(--surface-raised)] px-5 py-4 md:px-6">
          <div className="flex flex-col gap-3 2xl:flex-row 2xl:items-center 2xl:justify-between">
            <div className="flex flex-wrap gap-2">
              <Button
                disabled={actions.approve.isPending || saving}
                className="min-h-10"
                onClick={() => setConfirmAction("approve")}
              >
                {actions.approve.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                Approve
              </Button>
              <Button
                variant="outline"
                disabled={!canPublish || actions.publish.isPending || saving}
                className="min-h-10"
                onClick={() => actions.publish.mutate(undefined, { onSuccess: () => toast.success("Published to LinkedIn") })}
              >
                {actions.publish.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Publish
              </Button>
              <Button
                variant="secondary"
                disabled={actions.regenerateContent.isPending || saving}
                className="min-h-10"
                onClick={() => setConfirmAction("regenerateContent")}
              >
                {actions.regenerateContent.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                Regenerate
              </Button>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                const formData = new FormData(event.currentTarget);
                const value = String(formData.get("scheduledAt") || "");
                const scheduledAt = new Date(value);

                if (!value || Number.isNaN(scheduledAt.getTime())) {
                  toast.error("Choose a valid schedule time.");
                  return;
                }
                if (scheduledAt.getTime() <= Date.now()) {
                  toast.error("Schedule time must be in the future.");
                  return;
                }

                actions.schedule.mutate(scheduledAt.toISOString(), {
                  onSuccess: () => toast.success("Draft scheduled"),
                  onError: (error) => toast.error(error instanceof Error ? error.message : "Schedule failed")
                });
              }}
              className="grid gap-2 sm:grid-cols-[220px_auto] sm:items-center"
            >
              <Input
                name="scheduledAt"
                type="datetime-local"
                required
                min={toDatetimeLocalInputValue(new Date(Date.now() + 60_000))}
                defaultValue={draft.scheduledAt ? toDatetimeLocalInputValue(new Date(draft.scheduledAt)) : ""}
                disabled={!canSchedule || actions.schedule.isPending}
                className="h-10"
              />
              <Button variant="outline" disabled={!canSchedule || actions.schedule.isPending || saving} className="min-h-10">
                {actions.schedule.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CalendarClock className="h-4 w-4" />}
                Schedule
              </Button>
            </form>
          </div>
          {!canSchedule ? <p className="mt-2 text-xs font-medium text-[var(--text-muted)]">Schedule unlocks after approval.</p> : null}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px] xl:items-start">
        <main className="space-y-6">
          <Card className="overflow-hidden p-0 hover:transform-none">
            <div className="flex items-center justify-between border-b border-[var(--border-default)] bg-[var(--surface-raised)] px-5 py-4 md:px-6">
              <div>
                <h3 className="font-black text-[var(--text-strong)]">Draft Editor</h3>
                <p className="mt-1 text-sm text-[var(--text-muted)]">Review the final copy before approval.</p>
              </div>
              <FileText className="h-5 w-5 text-[var(--text-subtle)]" />
            </div>

            <form key={draft.updatedAt} action={save} className="space-y-5 p-5 md:p-6">
              <div className="space-y-2">
                <Label htmlFor="content">Post content</Label>
                <Textarea id="content" name="content" defaultValue={draft.content ?? ""} className="min-h-[360px] resize-y leading-7" />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cta">Call to action</Label>
                  <Input id="cta" name="cta" defaultValue={draft.cta ?? ""} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hashtags">Hashtags</Label>
                  <Input id="hashtags" name="hashtags" defaultValue={draft.hashtags ?? ""} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="imagePrompt">Image prompt</Label>
                <Textarea id="imagePrompt" name="imagePrompt" defaultValue={draft.imagePrompt ?? ""} className="min-h-28 resize-y" />
              </div>

              <div className="flex flex-col gap-3 border-t border-[var(--border-default)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-[var(--text-muted)]">Saving updates the draft only. Publishing still requires approval.</p>
                <Button disabled={saving || actionPending} className="sm:min-w-36">
                  {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {saving ? "Saving" : "Save Changes"}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="p-0 hover:transform-none">
            <div className="flex flex-col gap-3 border-b border-[var(--border-default)] px-5 py-4 md:px-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h3 className="font-black text-[var(--text-strong)]">Activity</h3>
                <p className="mt-1 text-sm text-[var(--text-muted)]">Version history, generation runs, and publishing events.</p>
              </div>
              <div className="flex gap-2 text-xs font-bold text-[var(--text-muted)]">
                <span className="rounded-[8px] bg-[var(--surface-raised)] px-2.5 py-1.5">{draft.versions?.length ?? 0} versions</span>
                <span className="rounded-[8px] bg-[var(--surface-raised)] px-2.5 py-1.5">{draft.generationLogs?.length ?? 0} generations</span>
              </div>
            </div>
            <div className="grid gap-5 p-5 md:p-6 2xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
              <VersionHistory
                versions={draft.versions ?? []}
                onRestore={(version) => {
                  setSelectedVersion(version);
                  setConfirmAction("restoreVersion");
                }}
              />
              <ActivityFeed
                generationItems={(draft.generationLogs ?? []).map((log) => ({
                  id: log.id,
                  title: log.contentModel || log.imageModel || "Generation run",
                  detail: log.contentModel && log.imageModel ? `Image: ${log.imageModel}` : log.requestSummary ? "Content generation request" : "Draft generation",
                  date: log.createdAt
                }))}
                publishItems={(draft.publishLogs ?? []).map((log) => ({
                  id: log.id,
                  title: `Publish attempt${log.statusCode ? ` · HTTP ${log.statusCode}` : ""}`,
                  detail: log.statusCode && log.statusCode >= 200 && log.statusCode < 300 ? "LinkedIn accepted the publish request" : "LinkedIn publish response recorded",
                  date: log.createdAt
                }))}
              />
            </div>
          </Card>
        </main>

        <aside className="space-y-5 xl:sticky xl:top-24">
          <Card className="overflow-hidden p-0 hover:transform-none">
            <div className="flex h-12 items-center justify-between border-b border-[var(--border-default)] bg-[var(--surface-raised)] px-5">
              <span className="inline-flex items-center gap-2 text-sm font-black text-[var(--text-strong)]">
                <Linkedin className="h-4 w-4 text-[var(--primary)]" />
                LinkedIn Preview
              </span>
              <span className="text-xs font-bold text-[var(--text-muted)]">Desktop feed</span>
            </div>

            <div className="bg-[var(--surface-muted)] p-4">
              <div className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-sm)]">
                <div className="flex items-start gap-3 p-4">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#0a66c2] text-white">
                    <Linkedin className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-black text-[var(--text-strong)]">LinkedFlow</p>
                        <p className="truncate text-xs leading-5 text-[var(--text-muted)]">LinkedIn authority automation platform</p>
                        <p className="text-xs leading-5 text-[var(--text-muted)]">Just now · Public</p>
                      </div>
                      <button type="button" className="rounded-full px-2 py-1 text-lg leading-none text-[var(--text-muted)] hover:bg-[var(--surface-muted)]">
                        ...
                      </button>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-3">
                  <div className="whitespace-pre-wrap text-[14px] leading-6 text-[var(--text-body)]">{previewText || "No post content yet."}</div>
                  {previewNeedsToggle ? (
                    <button
                      type="button"
                      onClick={() => setPreviewExpanded((current) => !current)}
                      className="mt-1 text-sm font-bold text-[var(--text-muted)] hover:text-[var(--text-strong)]"
                    >
                      {previewExpanded ? "Show less" : "Show more"}
                    </button>
                  ) : null}
                </div>

                {draft.imageUrl ? (
                  <img src={getProxiedImageUrl(draft.imageUrl)} alt={draft.imagePrompt ?? draft.topic} className="aspect-[1.91/1] w-full border-y border-[var(--border-default)] object-cover" />
                ) : (
                  <div className="mx-4 mb-3 grid aspect-[1.91/1] place-items-center rounded-[8px] border border-dashed border-[var(--border-default)] bg-[var(--surface-muted)] text-center">
                    <div>
                      <ImageIcon className="mx-auto h-7 w-7 text-[var(--text-subtle)]" />
                      <p className="mt-2 text-sm font-bold text-[var(--text-muted)]">No image attached</p>
                    </div>
                  </div>
                )}

                <div className="px-4 py-2">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2 text-xs text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="grid h-4 w-4 place-items-center rounded-full bg-[#0a66c2] text-[10px] text-white">✓</span>
                      24
                    </span>
                    <span>3 comments · 1 repost</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 pt-1">
                    <LinkedInAction icon={ThumbsUp} label="Like" />
                    <LinkedInAction icon={MessageCircle} label="Comment" />
                    <LinkedInAction icon={Repeat2} label="Repost" />
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-5 hover:transform-none">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-black text-[var(--text-strong)]">Draft Tools</h3>
              <span className="text-xs font-bold text-[var(--text-muted)]">Secondary</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                disabled={actions.regenerateImage.isPending || saving}
                className="min-h-10"
                onClick={() => setConfirmAction("regenerateImage")}
              >
                {actions.regenerateImage.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
                Image
              </Button>
              <Button
                variant="outline"
                disabled={actions.reject.isPending || saving}
                className="min-h-10"
                onClick={() => setConfirmAction("reject")}
              >
                {actions.reject.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
                Reject
              </Button>
              <Button
                variant="danger"
                disabled={deleting || saving}
                className="col-span-2 min-h-10"
                onClick={() => setConfirmAction("delete")}
              >
                {deleting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                Delete Draft
              </Button>
            </div>
          </Card>
        </aside>
      </div>

      <ConfirmDialog
        action={confirmAction}
        pending={
          actions.approve.isPending ||
          actions.reject.isPending ||
          actions.regenerateContent.isPending ||
          actions.regenerateImage.isPending ||
          actions.restoreVersion.isPending ||
          deleting
        }
        onCancel={() => {
          setConfirmAction(null);
          setSelectedVersion(null);
        }}
        onConfirm={async () => {
          if (confirmAction === "approve") {
            actions.approve.mutate(undefined, {
              onSuccess: () => {
                toast.success("Draft approved");
                setConfirmAction(null);
              },
              onError: (error) => toast.error(error instanceof Error ? error.message : "Approval failed")
            });
            return;
          }

          if (confirmAction === "reject") {
            actions.reject.mutate(undefined, {
              onSuccess: () => {
                toast.success("Draft moved back to draft");
                setConfirmAction(null);
              },
              onError: (error) => toast.error(error instanceof Error ? error.message : "Reject failed")
            });
            return;
          }

          if (confirmAction === "regenerateContent") {
            actions.regenerateContent.mutate(undefined, {
              onSuccess: () => {
                toast.success("Content regenerated");
                setConfirmAction(null);
              },
              onError: (error) => toast.error(error instanceof Error ? error.message : "Content regeneration failed")
            });
            return;
          }

          if (confirmAction === "regenerateImage") {
            actions.regenerateImage.mutate(undefined, {
              onSuccess: () => {
                toast.success("Image regenerated");
                setConfirmAction(null);
              },
              onError: (error) => toast.error(error instanceof Error ? error.message : "Image regeneration failed")
            });
            return;
          }

          if (confirmAction === "restoreVersion" && selectedVersion) {
            actions.restoreVersion.mutate(selectedVersion.id, {
              onSuccess: () => {
                toast.success("Previous version restored");
                setSelectedVersion(null);
                setConfirmAction(null);
              },
              onError: (error) => toast.error(error instanceof Error ? error.message : "Restore failed")
            });
            return;
          }

          if (confirmAction === "delete") {
            setDeleting(true);
            try {
              await api.deleteDraft(draft.id);
              toast.success("Draft deleted");
              setConfirmAction(null);
              router.push("/dashboard/drafts");
            } catch (error) {
              toast.error(error instanceof Error ? error.message : "Delete failed");
            } finally {
              setDeleting(false);
            }
          }
        }}
      />
    </div>
  );
}

function toDatetimeLocalInputValue(date: Date) {
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function MiniMetric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-raised)] p-3">
      <p className="text-xs font-bold text-[var(--text-muted)]">{label}</p>
      <p className="mt-1 text-xl font-black text-[var(--text-strong)]">{value}</p>
    </div>
  );
}

function LinkedInAction({ icon: Icon, label }: { icon: typeof ThumbsUp; label: string }) {
  return (
    <button type="button" className="flex h-10 items-center justify-center gap-2 rounded-[8px] text-xs font-bold text-[var(--text-muted)] hover:bg-[var(--surface-muted)]">
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

function getVersionExcerpt(version: DraftVersion) {
  const value = version.content || version.imagePrompt || "Previous draft state";
  return value.length > 180 ? `${value.slice(0, 180).trimEnd()}...` : value;
}

function VersionHistory({ versions, onRestore }: { versions: DraftVersion[]; onRestore: (version: DraftVersion) => void }) {
  return (
    <section className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-raised)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-default)] px-4 py-3">
        <div>
          <h4 className="font-black text-[var(--text-strong)]">Version History</h4>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Restore a previous draft state.</p>
        </div>
        {versions.length ? <span className="rounded-[8px] bg-[var(--surface-base)] px-2.5 py-1 text-xs font-bold text-[var(--text-muted)]">{versions.length}</span> : null}
      </div>
      {versions.length ? (
        <ol className="divide-y divide-[var(--border-subtle)]">
          {versions.map((version) => (
            <li key={version.id} className="px-4 py-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-[var(--text-body)]">{version.label}</p>
                    <span className="rounded-[8px] bg-[var(--surface-base)] px-2 py-1 text-[11px] font-bold text-[var(--text-muted)]">
                      {formatDate(version.createdAt)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">{getVersionExcerpt(version)}</p>
                </div>
                <Button type="button" variant="outline" className="min-h-9 shrink-0 px-3 py-1.5 text-xs" onClick={() => onRestore(version)}>
                  Restore
                </Button>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div className="px-4 py-6 text-sm text-[var(--text-muted)]">No previous versions yet. Regenerating or saving changes will create one.</div>
      )}
    </section>
  );
}

function ConfirmDialog({
  action,
  pending,
  onCancel,
  onConfirm
}: {
  action: ConfirmAction | null;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!action) return null;

  const copy = {
    approve: {
      title: "Approve draft?",
      description: "This confirms the draft is ready for publishing or scheduling.",
      confirm: "Yes, approve",
      tone: "primary" as const
    },
    reject: {
      title: "Reject draft?",
      description: "This moves the draft back to draft status and clears any approval.",
      confirm: "Yes, reject",
      tone: "outline" as const
    },
    delete: {
      title: "Delete draft?",
      description: "This permanently removes the draft and cannot be undone.",
      confirm: "Yes, delete",
      tone: "danger" as const
    },
    regenerateContent: {
      title: "Regenerate content?",
      description: "This will replace the current post content, CTA, hashtags, and image prompt.",
      confirm: "Yes, regenerate",
      tone: "outline" as const
    },
    regenerateImage: {
      title: "Regenerate image?",
      description: "This will replace the current draft image with a newly generated visual.",
      confirm: "Yes, regenerate",
      tone: "outline" as const
    },
    restoreVersion: {
      title: "Restore previous version?",
      description: "This will replace the current editor content with the selected previous version.",
      confirm: "Yes, restore",
      tone: "outline" as const
    }
  }[action];

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--overlay)] px-4">
      <div className="w-full max-w-md rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-5 shadow-[var(--shadow)]">
        <div className="flex gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[8px] bg-[var(--warning-surface)] text-[var(--warning)]">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-black text-[var(--text-strong)]">{copy.title}</h3>
            <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">{copy.description}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" disabled={pending} onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" variant={copy.tone} disabled={pending} onClick={onConfirm}>
            {pending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
            {copy.confirm}
          </Button>
        </div>
      </div>
    </div>
  );
}

function ActivityFeed({
  generationItems,
  publishItems
}: {
  generationItems: Array<{ id: string; title: string; detail: string; date: string }>;
  publishItems: Array<{ id: string; title: string; detail: string; date: string }>;
}) {
  const items = [
    ...generationItems.map((item) => ({ ...item, type: "Generation" })),
    ...publishItems.map((item) => ({ ...item, type: "Publishing" }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <section className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-raised)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-default)] px-4 py-3">
        <div>
          <h4 className="font-black text-[var(--text-strong)]">System Activity</h4>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Generation and publishing events.</p>
        </div>
        {items.length ? <span className="rounded-[8px] bg-[var(--surface-base)] px-2.5 py-1 text-xs font-bold text-[var(--text-muted)]">{items.length}</span> : null}
      </div>
      {items.length ? (
        <ol className="divide-y divide-[var(--border-subtle)]">
          {items.map((item) => (
            <li key={`${item.type}-${item.id}`} className="flex gap-3 px-4 py-3">
              <span className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-[8px] bg-[var(--surface-base)] text-[var(--primary)]">
                {item.type === "Generation" ? <RefreshCw className="h-4 w-4" /> : <Send className="h-4 w-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-[8px] bg-[var(--surface-base)] px-2 py-1 text-[11px] font-black uppercase text-[var(--text-muted)]">
                    {item.type}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">{formatDate(item.date)}</span>
                </div>
                <p className="mt-1 break-words text-sm font-bold leading-6 text-[var(--text-body)]">{item.title}</p>
                <p className="text-xs leading-5 text-[var(--text-muted)]">{item.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div className="px-4 py-6 text-sm text-[var(--text-muted)]">No activity has been recorded yet.</div>
      )}
    </section>
  );
}

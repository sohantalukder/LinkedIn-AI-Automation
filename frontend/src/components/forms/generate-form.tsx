"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { GenerationProgressPanel } from "@/components/forms/generation-progress-panel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api-client";
import { generationProgressStages, generationProgressTips } from "@/lib/generation-progress";
import type { GenerateFullPayload } from "@/lib/types";
import { generateSchema, type GenerateFormValues } from "@/lib/validators";

export function GenerateForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [progressStatus, setProgressStatus] = useState<"idle" | "pending" | "error" | "success">("idle");
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [visualSkipped, setVisualSkipped] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | undefined>();
  const [lastPayload, setLastPayload] = useState<GenerateFullPayload | null>(null);
  const timersRef = useRef<number[]>([]);

  const form = useForm<GenerateFormValues>({
    resolver: zodResolver(generateSchema),
    defaultValues: { topic: "", audience: "", tone: "", goal: "", length: "medium" }
  });

  function clearProgressTimers() {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }

  function beginGuidedProgress() {
    clearProgressTimers();
    setProgressStatus("pending");
    setActiveStageIndex(0);
    setTipIndex(0);
    setElapsedSeconds(0);
    setVisualSkipped(false);
    setErrorMessage(undefined);

    let timeline = 0;
    for (let index = 1; index < generationProgressStages.length; index += 1) {
      timeline += generationProgressStages[index - 1].durationMs;
      const stageTimer = window.setTimeout(() => {
        setActiveStageIndex(index);
      }, timeline);
      timersRef.current.push(stageTimer);
    }

    const elapsedTimer = window.setInterval(() => {
      setElapsedSeconds((current) => current + 1);
    }, 1000);
    timersRef.current.push(elapsedTimer);

    const tipTimer = window.setInterval(() => {
      setTipIndex((current) => (current + 1) % generationProgressTips.length);
    }, 3600);
    timersRef.current.push(tipTimer);
  }

  const mutation = useMutation({
    mutationFn: (payload: GenerateFullPayload) => api.generateFull(payload),
    onMutate: () => beginGuidedProgress(),
    onSuccess: async (draft) => {
      clearProgressTimers();
      setProgressStatus("success");
      setActiveStageIndex(generationProgressStages.length - 1);
      setVisualSkipped(!draft.imageUrl);
      await queryClient.invalidateQueries({ queryKey: ["drafts"] });

      if (draft.imageUrl) {
        toast.success("Draft package generated and ready for approval.");
      } else {
        toast.success("Text draft generated. Visual step skipped.");
      }

      const redirectDelay = draft.imageUrl ? 900 : 1300;
      const redirectTimer = window.setTimeout(() => {
        router.push(`/dashboard/drafts/${draft.id}`);
      }, redirectDelay);
      timersRef.current.push(redirectTimer);
    },
    onError: (error) => {
      clearProgressTimers();
      setProgressStatus("error");
      setErrorMessage(error instanceof Error ? error.message : "Generation failed. Please retry.");
      toast.error(error instanceof Error ? error.message : "Generation failed");
    }
  });

  function submit(values: GenerateFormValues) {
    const payload = values as GenerateFullPayload;
    setLastPayload(payload);
    mutation.mutate(payload);
  }

  function retry() {
    if (lastPayload) {
      mutation.mutate(lastPayload);
      return;
    }
    form.handleSubmit(submit)();
  }

  useEffect(() => {
    return () => clearProgressTimers();
  }, []);

  const prepTips = [
    "Write one audience pain point clearly.",
    "Use a goal with a measurable response.",
    "Set tone to match your normal publishing voice."
  ];
  const isGenerating = mutation.isPending;
  const showGuidedPanel = progressStatus !== "idle";
  const statusLine = isGenerating
    ? "Generating draft package..."
    : progressStatus === "error"
      ? "Generation paused. Review and retry."
      : progressStatus === "success"
        ? visualSkipped
          ? "Visual step skipped—text draft ready."
          : "Draft ready. Opening detail view..."
        : "This step never publishes content.";

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <Card className="overflow-hidden p-0">
        <div className="border-b border-[var(--border-default)] bg-[var(--surface-base)] p-5 md:p-7">
          <p className="text-sm font-black uppercase text-[var(--primary)]">AI draft operator</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-black leading-tight text-balance text-[var(--text-strong)] md:text-4xl">
            Turn one brief into a review-ready LinkedIn draft.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">
            Add your topic, audience, tone, and goal. LinkedFlow creates draft copy, CTA, hashtags, and a visual step if available.
          </p>
          <div className="mt-4 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-raised)] px-3 py-2">
            <p className="text-sm font-bold text-[var(--text-body)]">{statusLine}</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {showGuidedPanel
                ? "Progress is client-guided while the backend completes generation."
                : "Generate now, review in draft detail, and approve before publish."}
            </p>
          </div>
        </div>

        <div className="p-5 md:p-6">
          <form onSubmit={form.handleSubmit(submit)} className="grid gap-5">
            <div className="space-y-2">
              <Label htmlFor="topic">Topic</Label>
              <Input id="topic" placeholder="Example: How AI saves time for LinkedIn content creators" {...form.register("topic")} />
              {form.formState.errors.topic ? <p className="text-sm text-[var(--accent)]">{form.formState.errors.topic.message}</p> : null}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="audience">Audience</Label>
                <Input id="audience" placeholder="Freelancers, founders, agency owners" {...form.register("audience")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tone">Tone</Label>
                <Input id="tone" placeholder="Clear, practical, confident" {...form.register("tone")} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="goal">Goal</Label>
                <Input id="goal" placeholder="Get demo inquiries" {...form.register("goal")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="length">Length</Label>
                <Select id="length" {...form.register("length")}>
                  <option value="short">Short</option>
                  <option value="medium">Medium</option>
                  <option value="long">Long</option>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button type="submit" disabled={isGenerating}>
                {isGenerating ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Generating draft...
                  </>
                ) : (
                  "Generate full draft"
                )}
              </Button>
              <p className="text-sm text-[var(--text-muted)]">
                {progressStatus === "success" && visualSkipped
                  ? "Visual step skipped. Text draft is still ready for approval."
                  : "Output opens as pending approval. Publishing remains blocked until approval."}
              </p>
            </div>
          </form>
        </div>
      </Card>

      <aside className="overflow-hidden rounded-[8px] border border-[var(--border-default)] bg-[var(--hero-bg)] text-[var(--hero-foreground)] shadow-[var(--shadow)]">
        <img
          src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80"
          alt="Team reviewing content workflow"
          className="h-44 w-full object-cover opacity-78"
        />
        <div className="p-5">
          <p className="text-sm font-black uppercase text-[var(--primary)]">Generation console</p>
          <h3 className="mt-2 text-2xl font-black leading-tight text-balance">Useful progress while your draft is being prepared.</h3>
          <p className="mt-3 text-sm leading-6 text-[var(--hero-muted)]">
            Instead of a plain spinner, you see staged progress, writing tips, and a clear retry path on errors.
          </p>

          {showGuidedPanel ? (
            <div className="mt-5">
              <GenerationProgressPanel
                status={isGenerating ? "pending" : progressStatus}
                activeStageIndex={activeStageIndex}
                elapsedSeconds={elapsedSeconds}
                tip={generationProgressTips[tipIndex] ?? generationProgressTips[0]}
                errorMessage={errorMessage}
                visualSkipped={visualSkipped}
                onRetry={progressStatus === "error" ? retry : undefined}
              />
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {prepTips.map((item) => (
                <div key={item} className="flex gap-3 rounded-[8px] border border-white/12 bg-white/[0.06] px-3 py-2.5">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-[8px] bg-[var(--primary)]" />
                  <span className="text-sm leading-6 text-[var(--hero-muted)]">{item}</span>
                </div>
              ))}
              <div className="rounded-[8px] border border-white/12 bg-white/[0.06] p-4">
                <p className="text-sm font-black uppercase text-[var(--primary)]">Approval rule</p>
                <p className="mt-2 text-sm leading-6 text-[var(--hero-muted)]">
                  Every generated result is a draft first. Publish and schedule actions require explicit approval.
                </p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

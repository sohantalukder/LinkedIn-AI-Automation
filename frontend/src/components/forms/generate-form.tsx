"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Brain,
  BriefcaseBusiness,
  CheckCircle2,
  FileText,
  ImageIcon,
  LoaderCircle,
  MessageSquareText,
  Sparkles,
  Target,
  Users,
  X,
  Zap
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { GenerationProgressPanel } from "@/components/forms/generation-progress-panel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api-client";
import { generationProgressStages, generationProgressTips } from "@/lib/generation-progress";
import type { GenerateFullPayload } from "@/lib/types";
import { cn } from "@/lib/utils";
import { generateSchema, type GenerateFormValues } from "@/lib/validators";

const campaignGoals = ["Engagement", "Lead Generation", "Brand Awareness", "Traffic"];

type PendingTrainingData = {
  filename: string;
  mimeType?: string;
  sizeBytes: number;
  contentText: string;
};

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
  const [smartOptimization, setSmartOptimization] = useState(true);
  const [pendingTrainingData, setPendingTrainingData] = useState<PendingTrainingData[]>([]);
  const timersRef = useRef<number[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<GenerateFormValues>({
    resolver: zodResolver(generateSchema),
    defaultValues: { topic: "", audience: "Tech Leaders", tone: "Professional", goal: "Engagement", length: "medium" }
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

  const usageQuery = useQuery({
    queryKey: ["generation-usage"],
    queryFn: () => api.generationUsage()
  });

  const trainingDataQuery = useQuery({
    queryKey: ["training-data"],
    queryFn: () => api.listTrainingData()
  });

  const mutation = useMutation({
    mutationFn: (payload: GenerateFullPayload) => api.generateFull(payload),
    onMutate: () => beginGuidedProgress(),
    onSuccess: async (draft) => {
      clearProgressTimers();
      setProgressStatus("success");
      setActiveStageIndex(generationProgressStages.length - 1);
      setVisualSkipped(!draft.imageUrl);
      await queryClient.invalidateQueries({ queryKey: ["drafts"] });
      await queryClient.invalidateQueries({ queryKey: ["generation-usage"] });
      await queryClient.invalidateQueries({ queryKey: ["training-data"] });
      setPendingTrainingData([]);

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
    if ((usageQuery.data?.dailyRemaining ?? 1) <= 0) {
      toast.error("Daily generation limit reached. You can generate 2 posts per day.");
      return;
    }
    const payload = { ...values, smartOptimization, trainingData: pendingTrainingData } as GenerateFullPayload;
    setLastPayload(payload);
    mutation.mutate(payload);
  }

  async function uploadTrainingFile(file: File) {
    const maxBytes = 1_500_000;
    const nextTotalBytes =
      pendingTrainingData
        .filter((item) => item.filename !== file.name)
        .reduce((sum, item) => sum + item.sizeBytes, 0) + file.size;
    if (pendingTrainingData.length >= 5 && !pendingTrainingData.some((item) => item.filename === file.name)) {
      toast.error("You can stage up to 5 training files per generation.");
      return;
    }
    if (file.size > maxBytes) {
      toast.error("Training files must be 1.5MB or smaller.");
      return;
    }
    if (nextTotalBytes > maxBytes) {
      toast.error("Total staged training data must be 1.5MB or smaller.");
      return;
    }

    const contentText = await file.text();
    setPendingTrainingData((current) => [
      ...current.filter((item) => item.filename !== file.name),
      {
        filename: file.name,
        mimeType: file.type || undefined,
        sizeBytes: file.size,
        contentText
      }
    ]);
    toast.success("Training data staged for the next generation.");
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

  const isGenerating = mutation.isPending;
  const showGuidedPanel = progressStatus !== "idle";
  const selectedGoal = form.watch("goal") || "Engagement";
  const topicPreview = form.watch("topic");
  const usage = usageQuery.data;
  const trainingFiles = trainingDataQuery.data ?? [];
  const allTrainingFiles = [...pendingTrainingData.map((file) => ({ ...file, id: `pending:${file.filename}`, pending: true })), ...trainingFiles];
  const dailyRemaining = usage?.dailyRemaining ?? 2;
  const dailyLimitReached = dailyRemaining <= 0;
  const weeklyCount = usage?.weeklyCount ?? 0;
  const weeklyLimit = usage?.weeklyLimit ?? 100;
  const weeklyPercent = Math.min(Math.round((weeklyCount / weeklyLimit) * 100), 100);
  const avgQualityScore = usage?.avgQualityScore ?? 0;
  const canGenerate = !isGenerating && !dailyLimitReached && !usageQuery.isLoading;

  return (
    <div className="mx-auto max-w-[1180px]">
      <div className="mb-7">
        <h2 className="text-2xl font-black leading-tight text-[var(--text-strong)]">Content Generator</h2>
        <p className="mt-2 text-sm text-[var(--text-muted)]">Engineered for high-velocity LinkedIn authority building.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,650px)_minmax(330px,456px)] xl:items-start">
        <div className="space-y-6">
          <Card className="p-5 shadow-[0_18px_48px_rgba(8,16,12,0.08)] hover:transform-none md:p-7">
            <form onSubmit={form.handleSubmit(submit)} className="grid gap-5">
              <input type="hidden" {...form.register("length")} />

              <div className="space-y-2">
                <Label htmlFor="topic" className="inline-flex items-center gap-2 text-xs font-black uppercase text-[var(--text-muted)]">
                  <MessageSquareText className="h-3.5 w-3.5 text-[var(--text-body)]" />
                  Core topic
                </Label>
                <Textarea
                  id="topic"
                  placeholder="e.g., Remote work productivity tips for scaling startups"
                  className="min-h-[148px] resize-none text-[15px]"
                  {...form.register("topic")}
                />
                {form.formState.errors.topic ? <p className="text-sm text-[var(--accent)]">{form.formState.errors.topic.message}</p> : null}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="audience" className="inline-flex items-center gap-2 text-xs font-black uppercase text-[var(--text-muted)]">
                    <Users className="h-3.5 w-3.5 text-[var(--text-body)]" />
                    Target audience
                  </Label>
                  <Select id="audience" {...form.register("audience")}>
                    <option value="Tech Leaders">Tech Leaders</option>
                    <option value="Founders">Founders</option>
                    <option value="Marketing Teams">Marketing Teams</option>
                    <option value="Creators">Creators</option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tone" className="inline-flex items-center gap-2 text-xs font-black uppercase text-[var(--text-muted)]">
                    <BriefcaseBusiness className="h-3.5 w-3.5 text-[var(--text-body)]" />
                    Post tone
                  </Label>
                  <Select id="tone" {...form.register("tone")}>
                    <option value="Professional">Professional</option>
                    <option value="Insightful">Insightful</option>
                    <option value="Conversational">Conversational</option>
                    <option value="Bold">Bold</option>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="inline-flex items-center gap-2 text-xs font-black uppercase text-[var(--text-muted)]">
                  <Target className="h-3.5 w-3.5 text-[var(--text-body)]" />
                  Campaign goal
                </Label>
                <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  {campaignGoals.map((goal) => {
                    const active = selectedGoal === goal;
                    return (
                      <button
                        key={goal}
                        type="button"
                        onClick={() => form.setValue("goal", goal, { shouldDirty: true })}
                        className={cn(
                          "focus-ring inline-flex h-9 items-center justify-center gap-1.5 rounded-[999px] border px-3 text-xs font-bold transition-[background-color,color,border-color,box-shadow]",
                          active
                            ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-sm)]"
                            : "border-[var(--border-default)] bg-[var(--surface-raised)] text-[var(--text-body)] hover:border-[var(--border-strong)]"
                        )}
                      >
                        {active && goal === "Engagement" ? <Zap className="h-3.5 w-3.5" /> : null}
                        {goal}
                      </button>
                    );
                  })}
                </div>
              </div>

              {dailyLimitReached ? (
                <p className="rounded-[8px] border border-[var(--accent)] bg-[var(--danger-surface)] px-3 py-2 text-sm font-bold text-[var(--accent)]">
                  Daily limit reached. You can generate 2 posts per day.
                </p>
              ) : (
                <p className="text-xs font-medium text-[var(--text-muted)]">{dailyRemaining} of 2 daily generations remaining.</p>
              )}

              <Button type="submit" disabled={!canGenerate} className="min-h-12 w-full text-[15px]">
                {isGenerating ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Generating AI Post
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    {dailyLimitReached ? "Daily Limit Reached" : "Generate AI Post"}
                  </>
                )}
              </Button>
            </form>
          </Card>

          <div className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] px-4 py-3 shadow-[var(--shadow-sm)]">
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[8px] bg-[var(--primary-soft)] text-[var(--primary)]">
                  <Brain className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-black text-[var(--text-strong)]">Smart Optimization</p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {smartOptimization ? "Optimizes hook, CTA, hashtags, and tasteful emojis." : "Keeps output restrained with minimal hashtags and no emojis."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-pressed={smartOptimization}
                aria-label="Toggle smart optimization"
                onClick={() => setSmartOptimization((current) => !current)}
                className={cn(
                  "focus-ring flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors",
                  smartOptimization ? "bg-[var(--primary)]" : "bg-[var(--surface-muted)]"
                )}
              >
                <span
                  className={cn(
                    "h-5 w-5 rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.18)] transition-transform",
                    smartOptimization ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </button>
            </div>
          </div>
        </div>

        <aside className="space-y-5">
          <Card className="overflow-hidden p-0 shadow-none hover:transform-none">
            <div className="flex h-11 items-center justify-between border-b border-[var(--border-default)] bg-[var(--surface-raised)] px-5">
              <p className="text-xs font-black uppercase text-[var(--text-muted)]">LinkedIn preview</p>
              <div className="flex gap-2">
                <span className="h-3 w-3 rounded-full bg-[#f4b6bc]" />
                <span className="h-3 w-3 rounded-full bg-[#b7decf]" />
                <span className="h-3 w-3 rounded-full bg-[#a9dce1]" />
              </div>
            </div>
            <div className="space-y-4 p-5">
              <div className="flex gap-3">
                <div className="h-10 w-10 rounded-[8px] bg-[var(--surface-muted)]" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-3 w-28 rounded-full bg-[var(--surface-muted)]" />
                  <div className="h-2.5 w-20 rounded-full bg-[var(--surface-muted)]" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-3 rounded-full bg-[var(--surface-muted)]" />
                <div className="h-3 w-[88%] rounded-full bg-[var(--surface-muted)]" />
                <div className="h-3 w-[70%] rounded-full bg-[var(--surface-muted)]" />
              </div>
              <div className="grid min-h-[210px] place-items-center rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-raised)]">
                <div className="grid h-10 w-10 place-items-center rounded-[8px] bg-[var(--surface-muted)] text-[var(--text-subtle)]">
                  <ImageIcon className="h-5 w-5" />
                </div>
              </div>
              {showGuidedPanel ? (
                <GenerationProgressPanel
                  status={isGenerating ? "pending" : progressStatus}
                  activeStageIndex={activeStageIndex}
                  elapsedSeconds={elapsedSeconds}
                  tip={generationProgressTips[tipIndex] ?? generationProgressTips[0]}
                  errorMessage={errorMessage}
                  visualSkipped={visualSkipped}
                  onRetry={progressStatus === "error" ? retry : undefined}
                />
              ) : (
                <p className="border-t border-[var(--border-default)] pt-4 text-center text-xs italic text-[var(--text-muted)]">
                  {topicPreview ? "Preview will be replaced with the generated draft package." : "Post content will appear here after generation..."}
                </p>
              )}
            </div>
          </Card>

          <Card className="bg-[var(--signal-surface)] p-5 shadow-none hover:transform-none">
            <div className="mb-4 flex items-center gap-2">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-[var(--primary)] text-[var(--primary-foreground)]">
                <CheckCircle2 className="h-3.5 w-3.5" />
              </span>
              <p className="text-xs font-black uppercase text-[var(--primary)]">Brand knowledge base</p>
            </div>
            <div className="space-y-3">
              {trainingDataQuery.isLoading ? (
                <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-base)] px-3 py-2.5 text-xs text-[var(--text-muted)]">
                  Loading training data...
                </div>
              ) : null}
              {allTrainingFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between gap-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-base)] px-3 py-2.5"
                >
                  <span className="min-w-0 truncate text-xs font-medium text-[var(--text-body)]">
                    {file.filename}
                    {"pending" in file && file.pending ? <span className="ml-2 text-[var(--primary)]">Pending</span> : null}
                  </span>
                  {"pending" in file && file.pending ? (
                    <button
                      type="button"
                      aria-label={`Remove ${file.filename}`}
                      onClick={() => setPendingTrainingData((current) => current.filter((item) => item.filename !== file.filename))}
                      className="focus-ring grid h-6 w-6 shrink-0 place-items-center rounded-[8px] text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--primary)]" />
                  )}
                </div>
              ))}
              {!trainingDataQuery.isLoading && allTrainingFiles.length === 0 ? (
                <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-base)] px-3 py-2.5 text-xs text-[var(--text-muted)]">
                  No training data added yet.
                </div>
              ) : null}
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".txt,.md,.csv,.json,.doc,.docx,.pdf,text/*,application/json"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void uploadTrainingFile(file);
                  event.currentTarget.value = "";
                }}
              />
              <button
                type="button"
                disabled={pendingTrainingData.length >= 5}
                onClick={() => fileInputRef.current?.click()}
                className="focus-ring flex h-10 w-full items-center justify-center gap-2 rounded-[8px] border border-dashed border-[var(--primary)] bg-transparent text-xs font-black text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-55"
              >
                <FileText className="h-3.5 w-3.5" />
                {pendingTrainingData.length >= 5 ? "Training Limit Reached" : "Add Training Data"}
              </button>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card className="p-4 shadow-none hover:transform-none">
              <p className="text-xs text-[var(--text-muted)]">Weekly Generation</p>
              <p className="mt-1 text-xl font-black text-[var(--text-strong)]">
                {usageQuery.isLoading ? "--" : weeklyCount} / {weeklyLimit}
              </p>
              <div className="mt-3 h-1.5 rounded-full bg-[var(--surface-muted)]">
                <div className="h-full rounded-full bg-[var(--primary)]" style={{ width: `${weeklyPercent}%` }} />
              </div>
            </Card>
            <Card className="p-4 shadow-none hover:transform-none">
              <p className="text-xs text-[var(--text-muted)]">Avg. Quality Score</p>
              <p className="mt-1 text-xl font-black text-[var(--success)]">{usageQuery.isLoading ? "--" : `${avgQualityScore}%`}</p>
              <p className="mt-2 text-xs tracking-[0.18em] text-[var(--success)]">*****</p>
            </Card>
          </div>
        </aside>
      </div>
    </div>
  );
}

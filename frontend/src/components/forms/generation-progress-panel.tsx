"use client";

import { AlertTriangle, CheckCircle2, Circle, Clock3, ImageOff, Lightbulb, LoaderCircle } from "lucide-react";
import {
  generationProgressStages,
  generationQualityChecks,
  type GenerationProgressStage
} from "@/lib/generation-progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type GenerationProgressPanelProps = {
  status: "idle" | "pending" | "error" | "success";
  activeStageIndex: number;
  elapsedSeconds: number;
  tip: string;
  errorMessage?: string;
  visualSkipped?: boolean;
  onRetry?: () => void;
};

function getStageState(index: number, activeStageIndex: number, status: GenerationProgressPanelProps["status"]) {
  if (status === "success") return "done" as const;
  if (status === "error") {
    if (index < activeStageIndex) return "done" as const;
    if (index === activeStageIndex) return "error" as const;
    return "todo" as const;
  }
  if (status === "pending") {
    if (index < activeStageIndex) return "done" as const;
    if (index === activeStageIndex) return "active" as const;
    return "todo" as const;
  }
  return "todo" as const;
}

function StageRow({
  stage,
  index,
  activeStageIndex,
  status,
  visualSkipped
}: {
  stage: GenerationProgressStage;
  index: number;
  activeStageIndex: number;
  status: GenerationProgressPanelProps["status"];
  visualSkipped?: boolean;
}) {
  const state = getStageState(index, activeStageIndex, status);
  const isVisualSkipped = status === "success" && visualSkipped && stage.id === "visual";
  const title = isVisualSkipped ? "Visual step skipped" : stage.title;
  const description = isVisualSkipped ? "No image output was added. Your text draft is ready to review." : stage.description;

  return (
    <div
      className={cn(
        "rounded-[8px] border px-3 py-3 transition-[background-color,border-color] duration-[var(--motion-standard)]",
        state === "active" && "progress-stripe border-[var(--primary)] bg-[var(--primary-soft)]",
        state === "done" && "border-[var(--border-default)] bg-[var(--surface-raised)]",
        state === "error" && "border-[var(--accent)] bg-[var(--danger-surface)]",
        state === "todo" && "border-[var(--border-subtle)] bg-[var(--surface-base)]"
      )}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5">
          {state === "done" ? (
            <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />
          ) : state === "active" ? (
            <LoaderCircle className="h-4 w-4 animate-spin text-[var(--primary)]" />
          ) : state === "error" ? (
            <AlertTriangle className="h-4 w-4 text-[var(--accent)]" />
          ) : (
            <Circle className="h-4 w-4 text-[var(--text-subtle)]" />
          )}
        </span>
        <div>
          <p className="text-sm font-black text-[var(--text-strong)]">{title}</p>
          <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">{description}</p>
        </div>
      </div>
    </div>
  );
}

export function GenerationProgressPanel({
  status,
  activeStageIndex,
  elapsedSeconds,
  tip,
  errorMessage,
  visualSkipped,
  onRetry
}: GenerationProgressPanelProps) {
  const heading =
    status === "pending"
      ? "Generating your draft"
      : status === "success"
        ? "Draft package ready"
        : status === "error"
          ? "Generation paused"
          : "Ready to generate";

  const helper =
    status === "pending"
      ? "You can keep reviewing tips while we prepare your draft."
      : status === "success"
        ? visualSkipped
          ? "Visual step skipped. Redirecting to your text draft."
          : "Redirecting to your draft details now."
        : status === "error"
          ? "Fix the issue and retry. Your brief is still in the form."
          : "Submit your brief to start staged generation.";

  return (
    <div className="space-y-4 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-base)] p-4 shadow-[var(--shadow-sm)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase text-[var(--primary)]">Guided progress</p>
          <h3 className="mt-1 text-lg font-black text-[var(--text-strong)]">{heading}</h3>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{helper}</p>
        </div>
        <div className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-raised)] px-3 py-2 text-right">
          <p className="text-[11px] font-black uppercase text-[var(--text-subtle)]">Elapsed</p>
          <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-black text-[var(--text-strong)]">
            <Clock3 className="h-3.5 w-3.5 text-[var(--text-subtle)]" />
            {elapsedSeconds}s
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {generationProgressStages.map((stage, index) => (
          <StageRow
            key={stage.id}
            stage={stage}
            index={index}
            activeStageIndex={activeStageIndex}
            status={status}
            visualSkipped={visualSkipped}
          />
        ))}
      </div>

      <div className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-raised)] p-3">
        <p className="inline-flex items-center gap-2 text-xs font-black uppercase text-[var(--primary)]">
          <Lightbulb className="h-3.5 w-3.5" />
          Live writing tip
        </p>
        <p className="mt-2 text-sm leading-6 text-[var(--text-body)]">{tip}</p>
      </div>

      <div className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-raised)] p-3">
        <p className="text-xs font-black uppercase text-[var(--text-subtle)]">Quality checks</p>
        <div className="mt-2 grid gap-2">
          {generationQualityChecks.map((item) => (
            <p key={item} className="inline-flex items-center gap-2 text-sm text-[var(--text-muted)]">
              <span className="h-1.5 w-1.5 rounded-[8px] bg-[var(--primary)]" />
              {item}
            </p>
          ))}
        </div>
      </div>

      {status === "success" && visualSkipped ? (
        <div className="rounded-[8px] border border-[var(--warning)] bg-[var(--warning-surface)] p-3 text-sm text-[var(--text-body)]">
          <p className="inline-flex items-center gap-2 font-bold">
            <ImageOff className="h-4 w-4 text-[var(--warning)]" />
            Visual step skipped
          </p>
          <p className="mt-1 text-[var(--text-muted)]">You can continue with this text draft and add or regenerate image later.</p>
        </div>
      ) : null}

      {status === "error" ? (
        <div className="space-y-3 rounded-[8px] border border-[var(--accent)] bg-[var(--danger-surface)] p-3">
          <p className="text-sm font-bold text-[var(--text-strong)]">Generation did not finish.</p>
          <p className="text-sm leading-6 text-[var(--text-muted)]">{errorMessage || "Please retry with the same brief."}</p>
          {onRetry ? (
            <Button variant="outline" onClick={onRetry}>
              Retry generation
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

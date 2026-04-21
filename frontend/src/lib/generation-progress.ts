export type GenerationProgressStageId =
  | "analyzing"
  | "drafting"
  | "refining"
  | "visual"
  | "finalizing";

export type GenerationProgressStage = {
  id: GenerationProgressStageId;
  title: string;
  description: string;
  durationMs: number;
};

export const generationProgressStages: GenerationProgressStage[] = [
  {
    id: "analyzing",
    title: "Analyzing brief",
    description: "Checking topic, audience, and intent before drafting.",
    durationMs: 2400
  },
  {
    id: "drafting",
    title: "Drafting post",
    description: "Building structure, opening hook, and core message.",
    durationMs: 2800
  },
  {
    id: "refining",
    title: "Refining CTA and hashtags",
    description: "Improving clarity, response angle, and discoverability.",
    durationMs: 2200
  },
  {
    id: "visual",
    title: "Preparing visual",
    description: "Generating or selecting visual output for the draft.",
    durationMs: 3000
  },
  {
    id: "finalizing",
    title: "Finalizing draft",
    description: "Saving the package and preparing draft detail view.",
    durationMs: 1800
  }
];

export const generationProgressTips = [
  "Be specific about audience pain, not just job titles.",
  "Use one concrete outcome in the goal field.",
  "Avoid broad claims. Prefer one real scenario.",
  "Tone works better when it sounds like your real voice.",
  "A focused topic usually beats a broad topic in first draft quality.",
  "Use the draft editor to tighten the first three lines before approval."
];

export const generationQualityChecks = [
  "Readable opening line",
  "Clear problem statement",
  "Actionable CTA",
  "Hashtags aligned to audience",
  "Approval required before publish"
];

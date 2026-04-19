export type NavItem = {
  href: string;
  label: string;
};

export const productNav: NavItem[] = [
  { href: "/features", label: "Features" },
  { href: "/workflow", label: "Workflow" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/about", label: "About" }
];

export const complianceNav: NavItem[] = [
  { href: "/security", label: "Security" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" }
];

export const featureMatrix = [
  {
    title: "Brief to full draft",
    description:
      "Turn one topic brief into a complete post package with body copy, CTA, hashtags, and visual direction."
  },
  {
    title: "Approval-first safety",
    description:
      "Publishing stays blocked until an explicit approval is recorded, so your team keeps final control."
  },
  {
    title: "Generate and regenerate",
    description:
      "Refresh content and image separately, iterate quickly, and keep everything in one draft history."
  },
  {
    title: "LinkedIn OAuth workflow",
    description:
      "Use official OAuth and member posting APIs with encrypted token storage and clear account status."
  },
  {
    title: "Reliable scheduling",
    description:
      "Queue approved drafts, process due posts through workers, and capture each publish outcome."
  },
  {
    title: "Operational visibility",
    description:
      "Track generation logs, publish logs, retry history, and post status in one place."
  }
];

export const workflowTimeline = [
  {
    step: "01",
    title: "Submit a focused brief",
    description: "Add topic, audience, tone, and goal so generation stays useful and on-brand."
  },
  {
    step: "02",
    title: "Generate a full draft pack",
    description: "Create content, CTA, hashtags, image prompt, and generated image in one pipeline."
  },
  {
    step: "03",
    title: "Review and approve",
    description: "Edit details and explicitly approve once the message is ready for your audience."
  },
  {
    step: "04",
    title: "Publish now or schedule",
    description: "Send immediately or queue for a planned date while the worker handles delivery."
  }
];

export const roadmapColumns = [
  {
    label: "Now",
    title: "Stable publishing core",
    points: [
      "Approval-gated drafting",
      "LinkedIn OAuth connection",
      "Immediate publish + scheduling",
      "Draft and publish history"
    ]
  },
  {
    label: "Next",
    title: "Team collaboration depth",
    points: [
      "Role-based approvals",
      "Saved brand voice profiles",
      "Campaign-level calendars",
      "Team notifications"
    ]
  },
  {
    label: "Later",
    title: "Performance intelligence",
    points: [
      "Post-result analytics sync",
      "Creative variant recommendations",
      "Audience segment guidance",
      "Reusable workflow automations"
    ]
  }
];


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
    title: "Brief to draft package",
    description:
      "Move from one input brief to post body, CTA, hashtag set, and visual direction in one run."
  },
  {
    title: "Approval-first controls",
    description:
      "Publish and schedule actions are blocked until explicit approval is recorded in draft state."
  },
  {
    title: "Fast regenerate loops",
    description:
      "Refresh copy or image independently so teams can iterate without losing draft context."
  },
  {
    title: "Official LinkedIn OAuth",
    description:
      "Use LinkedIn member posting APIs with encrypted token storage and visible account status."
  },
  {
    title: "Queue-backed scheduling",
    description:
      "Queue approved drafts, process due jobs, and capture publish outcomes with retry support."
  },
  {
    title: "Operational visibility",
    description:
      "Track generation logs, publish logs, retry events, and current status in one workflow."
  }
];

export const workflowTimeline = [
  {
    step: "01",
    title: "Write the brief",
    description: "Set topic, audience, tone, and goal to shape useful first-pass output."
  },
  {
    step: "02",
    title: "Generate draft package",
    description: "Create content, CTA, hashtags, and visual step output in one guided action."
  },
  {
    step: "03",
    title: "Review and approve",
    description: "Edit, tighten, and approve only when the final message is ready to publish."
  },
  {
    step: "04",
    title: "Publish or schedule",
    description: "Send immediately or queue delivery for later while workers handle execution."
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
    title: "Team workflow depth",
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

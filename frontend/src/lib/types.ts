export type ApiResponse<T> = { success: true; data: T } | { success: false; error: { message: string; code: string } };

export type User = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
};

export type DraftStatus =
  | "DRAFT"
  | "GENERATED"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "SCHEDULED"
  | "POSTED"
  | "FAILED";

export type Draft = {
  id: string;
  userId: string;
  topic: string;
  audience?: string | null;
  tone?: string | null;
  goal?: string | null;
  content?: string | null;
  hashtags?: string | null;
  cta?: string | null;
  imagePrompt?: string | null;
  imageUrl?: string | null;
  status: DraftStatus;
  approvedAt?: string | null;
  scheduledAt?: string | null;
  postedAt?: string | null;
  linkedinPostUrn?: string | null;
  errorMessage?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type LinkedInStatus = {
  connected: boolean;
  linkedinMemberId?: string;
  tokenExpiresAt?: string;
};

export type GenerateFullPayload = {
  topic: string;
  audience?: string;
  tone?: string;
  goal?: string;
  length: "short" | "medium" | "long";
};


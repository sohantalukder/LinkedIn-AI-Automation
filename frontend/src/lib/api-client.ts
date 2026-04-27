import type { ApiResponse, Draft, GenerateFullPayload, GenerationUsage, LinkedInStatus, TrainingData, User } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
  if (typeof window !== "undefined") {
    if (token) window.localStorage.setItem("accessToken", token);
    else window.localStorage.removeItem("accessToken");
  }
}

export function getAccessToken() {
  if (!accessToken && typeof window !== "undefined") {
    accessToken = window.localStorage.getItem("accessToken");
  }
  return accessToken;
}

export function getProxiedImageUrl(url: string) {
  return `${API_URL}/images/proxy?url=${encodeURIComponent(url)}`;
}

async function request<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const token = getAccessToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: "include"
  });

  if (response.status === 401 && retry) {
    const refreshed = await refresh();
    if (refreshed) return request<T>(path, options, false);
  }

  const json = (await response.json()) as ApiResponse<T>;
  if (!json.success) throw new Error(json.error.message);
  return json.data;
}

export async function refresh() {
  try {
    const data = await request<{ accessToken: string }>("/auth/refresh", { method: "POST" }, false);
    setAccessToken(data.accessToken);
    return true;
  } catch {
    setAccessToken(null);
    return false;
  }
}

export const api = {
  signup: (payload: { name: string; email: string; password: string }) =>
    request<{ user: User; accessToken: string }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  login: (payload: { email: string; password: string }) =>
    request<{ user: User; accessToken: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  logout: () => request<{ loggedOut: boolean }>("/auth/logout", { method: "POST" }),
  me: () => request<User>("/auth/me"),
  updateMe: (payload: { name: string }) =>
    request<User>("/users/me", { method: "PATCH", body: JSON.stringify(payload) }),
  linkedinStatus: () => request<LinkedInStatus>("/linkedin/status"),
  linkedinConnect: () => request<{ url: string }>("/linkedin/connect"),
  linkedinDisconnect: () => request<{ disconnected: boolean }>("/linkedin/disconnect", { method: "DELETE" }),
  generateFull: (payload: GenerateFullPayload) =>
    request<Draft>("/generation/full", { method: "POST", body: JSON.stringify(payload) }),
  generationUsage: () => request<GenerationUsage>("/generation/usage"),
  listTrainingData: () => request<TrainingData[]>("/generation/training-data"),
  uploadTrainingData: (payload: { filename: string; mimeType?: string; sizeBytes: number; contentText: string }) =>
    request<TrainingData>("/generation/training-data", { method: "POST", body: JSON.stringify(payload) }),
  deleteTrainingData: (id: string) => request<{ deleted: boolean }>(`/generation/training-data/${id}`, { method: "DELETE" }),
  listDrafts: (status?: string) => request<Draft[]>(`/drafts${status ? `?status=${status}` : ""}`),
  getDraft: (id: string) => request<Draft>(`/drafts/${id}`),
  updateDraft: (id: string, payload: Partial<Draft>) =>
    request<Draft>(`/drafts/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteDraft: (id: string) => request<{ deleted: boolean }>(`/drafts/${id}`, { method: "DELETE" }),
  approveDraft: (id: string) => request<Draft>(`/drafts/${id}/approve`, { method: "POST" }),
  rejectDraft: (id: string) => request<Draft>(`/drafts/${id}/reject`, { method: "POST" }),
  restoreDraftVersion: (id: string, versionId: string) =>
    request<Draft>(`/drafts/${id}/versions/${versionId}/restore`, { method: "POST" }),
  regenerateContent: (id: string) => request<Draft>(`/drafts/${id}/regenerate-content`, { method: "POST" }),
  regenerateImage: (id: string) => request<Draft>(`/drafts/${id}/regenerate-image`, { method: "POST" }),
  publishNow: (id: string) => request<Draft>(`/publish/${id}/now`, { method: "POST" }),
  scheduleDraft: (id: string, scheduledAt: string) =>
    request<Draft>(`/publish/${id}/schedule`, {
      method: "POST",
      body: JSON.stringify({ scheduledAt })
    }),
  retryPublish: (id: string) => request<Draft>(`/publish/${id}/retry`, { method: "POST" }),
  history: () => request<Draft[]>("/publish/history")
};

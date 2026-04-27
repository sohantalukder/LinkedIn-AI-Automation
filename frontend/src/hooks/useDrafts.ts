"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export function useDrafts(status?: string) {
  return useQuery({ queryKey: ["drafts", status], queryFn: () => api.listDrafts(status) });
}

export function useDraft(id: string) {
  return useQuery({ queryKey: ["draft", id], queryFn: () => api.getDraft(id), enabled: Boolean(id) });
}

export function useDraftActions(id: string) {
  const queryClient = useQueryClient();
  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ["draft", id] });
    await queryClient.invalidateQueries({ queryKey: ["drafts"] });
    await queryClient.invalidateQueries({ queryKey: ["history"] });
  };
  return {
    approve: useMutation({ mutationFn: () => api.approveDraft(id), onSuccess: invalidate }),
    reject: useMutation({ mutationFn: () => api.rejectDraft(id), onSuccess: invalidate }),
    publish: useMutation({ mutationFn: () => api.publishNow(id), onSuccess: invalidate }),
    retry: useMutation({ mutationFn: () => api.retryPublish(id), onSuccess: invalidate }),
    regenerateContent: useMutation({ mutationFn: () => api.regenerateContent(id), onSuccess: invalidate }),
    regenerateImage: useMutation({ mutationFn: () => api.regenerateImage(id), onSuccess: invalidate }),
    restoreVersion: useMutation({ mutationFn: (versionId: string) => api.restoreDraftVersion(id, versionId), onSuccess: invalidate }),
    schedule: useMutation({ mutationFn: (scheduledAt: string) => api.scheduleDraft(id, scheduledAt), onSuccess: invalidate })
  };
}

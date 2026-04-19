"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export function useLinkedIn() {
  const queryClient = useQueryClient();
  return {
    status: useQuery({ queryKey: ["linkedin-status"], queryFn: api.linkedinStatus }),
    connect: useMutation({
      mutationFn: api.linkedinConnect,
      onSuccess: ({ url }) => {
        window.location.href = url;
      }
    }),
    disconnect: useMutation({
      mutationFn: api.linkedinDisconnect,
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["linkedin-status"] })
    })
  };
}


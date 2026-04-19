"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api-client";
import type { GenerateFullPayload } from "@/lib/types";

export function GenerateForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (payload: GenerateFullPayload) => api.generateFull(payload),
    onSuccess: async (draft) => {
      await queryClient.invalidateQueries({ queryKey: ["drafts"] });
      toast.success("Draft generated and waiting for approval");
      router.push(`/dashboard/drafts/${draft.id}`);
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Generation failed")
  });

  function submit(formData: FormData) {
    mutation.mutate({
      topic: String(formData.get("topic")),
      audience: String(formData.get("audience") || ""),
      tone: String(formData.get("tone") || ""),
      goal: String(formData.get("goal") || ""),
      length: String(formData.get("length") || "medium") as GenerateFullPayload["length"]
    });
  }

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>Generate draft</CardTitle>
        <CardDescription>Start with a topic. The backend creates content, CTA, hashtags, and an image.</CardDescription>
      </CardHeader>
      <form action={submit} className="grid gap-4">
        <div className="space-y-2">
          <Label htmlFor="topic">Topic</Label>
          <Input id="topic" name="topic" placeholder="How AI saves time for LinkedIn creators" required />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="audience">Audience</Label>
            <Input id="audience" name="audience" placeholder="Freelancers and agency owners" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tone">Tone</Label>
            <Input id="tone" name="tone" placeholder="Professional and simple" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="goal">Goal</Label>
            <Input id="goal" name="goal" placeholder="Get demo inquiries" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="length">Length</Label>
            <Select id="length" name="length" defaultValue="medium">
              <option value="short">Short</option>
              <option value="medium">Medium</option>
              <option value="long">Long</option>
            </Select>
          </div>
        </div>
        <Button className="w-fit" disabled={mutation.isPending}>
          {mutation.isPending ? "Generating..." : "Generate full draft"}
        </Button>
      </form>
    </Card>
  );
}


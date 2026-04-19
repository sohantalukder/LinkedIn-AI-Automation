"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api-client";
import type { GenerateFullPayload } from "@/lib/types";
import { generateSchema, type GenerateFormValues } from "@/lib/validators";

export function GenerateForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const form = useForm<GenerateFormValues>({
    resolver: zodResolver(generateSchema),
    defaultValues: { topic: "", audience: "", tone: "", goal: "", length: "medium" }
  });
  const mutation = useMutation({
    mutationFn: (payload: GenerateFullPayload) => api.generateFull(payload),
    onSuccess: async (draft) => {
      await queryClient.invalidateQueries({ queryKey: ["drafts"] });
      toast.success("Draft generated and waiting for approval");
      router.push(`/dashboard/drafts/${draft.id}`);
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Generation failed")
  });

  function submit(values: GenerateFormValues) {
    mutation.mutate(values as GenerateFullPayload);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <Card>
        <CardHeader>
          <p className="text-sm font-black uppercase text-[var(--primary)]">New post</p>
          <CardTitle>Generate a ready-to-review draft</CardTitle>
          <CardDescription>Start with a topic. The backend creates content, CTA, hashtags, and an image.</CardDescription>
        </CardHeader>
        <form onSubmit={form.handleSubmit(submit)} className="grid gap-5">
        <div className="space-y-2">
          <Label htmlFor="topic">Topic</Label>
          <Input id="topic" placeholder="How AI saves time for LinkedIn creators" {...form.register("topic")} />
          {form.formState.errors.topic ? <p className="text-sm text-[var(--accent)]">{form.formState.errors.topic.message}</p> : null}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="audience">Audience</Label>
            <Input id="audience" placeholder="Freelancers and agency owners" {...form.register("audience")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tone">Tone</Label>
            <Input id="tone" placeholder="Professional and simple" {...form.register("tone")} />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="goal">Goal</Label>
            <Input id="goal" placeholder="Get demo inquiries" {...form.register("goal")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="length">Length</Label>
            <Select id="length" {...form.register("length")}>
              <option value="short">Short</option>
              <option value="medium">Medium</option>
              <option value="long">Long</option>
            </Select>
          </div>
        </div>
        <Button type="submit" className="w-fit" disabled={mutation.isPending}>
          {mutation.isPending ? "Generating..." : "Generate full draft"}
        </Button>
        </form>
      </Card>
      <aside className="rounded-[8px] border border-[var(--border)] bg-[#f7faf8] p-5">
        <h3 className="text-lg font-black">Good prompts work like a brief.</h3>
        <div className="mt-4 space-y-4 text-sm leading-6 text-[var(--muted-foreground)]">
          <p>Use a specific audience, a clear goal, and a tone you would actually use with a client or buyer.</p>
          <p>Nothing publishes from this step. The generated draft waits for approval.</p>
        </div>
      </aside>
    </div>
  );
}

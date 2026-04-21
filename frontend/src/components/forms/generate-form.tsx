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
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <Card className="overflow-hidden p-0">
        <div className="border-b border-[var(--border)] bg-[var(--card)] p-5 md:p-7">
          <p className="text-sm font-black uppercase text-[var(--primary)]">AI post generator</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-black leading-tight text-balance md:text-4xl">
            Write a focused brief. Get a complete draft.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
            Add the topic, audience, tone, and business goal. LinkedFlow will create the post, CTA, hashtags, image prompt, and generated image.
          </p>
        </div>
        <div className="p-5 md:p-6">
          <form onSubmit={form.handleSubmit(submit)} className="grid gap-5">
            <div className="space-y-2">
              <Label htmlFor="topic">Topic</Label>
              <Input id="topic" placeholder="Example: How AI saves time for LinkedIn content creators" {...form.register("topic")} />
              {form.formState.errors.topic ? <p className="text-sm text-[var(--accent)]">{form.formState.errors.topic.message}</p> : null}
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="audience">Audience</Label>
                <Input id="audience" placeholder="Freelancers, founders, agency owners" {...form.register("audience")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tone">Tone</Label>
                <Input id="tone" placeholder="Clear, practical, confident" {...form.register("tone")} />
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
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Generating..." : "Generate full draft"}
              </Button>
            <p className="text-sm text-[var(--muted-foreground)]">The result opens as a pending approval draft.</p>
            </div>
          </form>
        </div>
      </Card>

      <aside className="overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--hero-bg)] text-[var(--hero-foreground)] shadow-[var(--shadow)]">
        <img
          src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80"
          alt="Team reviewing content workflow"
          className="h-44 w-full object-cover opacity-78"
        />
        <div className="p-5">
          <p className="text-sm font-black uppercase text-[var(--primary)]">Before you generate</p>
          <h3 className="mt-2 text-2xl font-black leading-tight text-balance">A sharper brief gives you a cleaner first draft.</h3>
          <div className="mt-4 space-y-3 text-sm leading-6">
            {[
              "Name the audience clearly.",
              "Use a business goal, not a vague outcome.",
              "Choose a tone you would publish under your name."
            ].map((item) => (
              <div key={item} className="flex gap-3">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-[8px] bg-[var(--primary)]" />
                <span className="text-[var(--hero-muted)]">{item}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-[8px] border border-white/10 bg-white/[0.06] p-4">
            <p className="text-sm font-black uppercase text-[var(--primary)]">Approval rule</p>
            <p className="mt-2 text-sm leading-6 text-[var(--hero-muted)]">
            Generated content moves to pending approval. Publishing stays blocked until you approve.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

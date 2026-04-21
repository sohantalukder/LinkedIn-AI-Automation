"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, setAccessToken } from "@/lib/api-client";
import { signupSchema, type SignupFormValues } from "@/lib/validators";
import { useAuthStore } from "@/store/auth-store";

export default function SignupPage() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const [loading, setLoading] = useState(false);
  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "" }
  });

  async function submit(values: SignupFormValues) {
    setLoading(true);
    try {
      const result = await api.signup(values);
      setAccessToken(result.accessToken);
      setUser(result.user);
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign-up failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      modeLabel="Create account"
      heroTitle="Launch a cleaner publishing workflow in minutes."
      heroDescription="Set up your workspace, generate review-ready drafts, and keep every publish action behind explicit approval."
      heroImageUrl="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80"
      heroImageAlt="Professionals reviewing work together"
      heroPoints={[
        "Build consistent weekly publishing output",
        "Keep control with approval-first states",
        "Schedule and track posting with logs"
      ]}
      formTitle="Create account"
      formDescription="Start your approval-ready LinkedIn workflow."
      footer={
        <>
          Already have an account?{" "}
          <Link className="font-bold text-[var(--primary)]" href="/login">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" autoComplete="name" {...form.register("name")} />
          {form.formState.errors.name ? <p className="text-sm text-[var(--accent)]">{form.formState.errors.name.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
          {form.formState.errors.email ? <p className="text-sm text-[var(--accent)]">{form.formState.errors.email.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" autoComplete="new-password" {...form.register("password")} />
          {form.formState.errors.password ? <p className="text-sm text-[var(--accent)]">{form.formState.errors.password.message}</p> : null}
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthShell>
  );
}

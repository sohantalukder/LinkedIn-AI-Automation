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
import { loginSchema, type LoginFormValues } from "@/lib/validators";
import { useAuthStore } from "@/store/auth-store";

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const [loading, setLoading] = useState(false);
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" }
  });

  async function submit(values: LoginFormValues) {
    setLoading(true);
    try {
      const result = await api.login(values);
      setAccessToken(result.accessToken);
      setUser(result.user);
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      modeLabel="Sign in"
      heroTitle="Step back into your LinkedIn publishing command center."
      heroDescription="Continue with draft generation, review, approval, and publish scheduling in one clean operator flow."
      heroImageUrl="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80"
      heroImageAlt="People collaborating around laptops"
      heroPoints={[
        "Resume from your current draft queue",
        "Keep approval safeguards active",
        "Track publish outcomes and retries"
      ]}
      formTitle="Sign in"
      formDescription="Continue to your LinkedFlow workspace."
      footer={
        <>
          New here?{" "}
          <Link className="font-bold text-[var(--primary)]" href="/signup">
            Create account
          </Link>
        </>
      }
    >
      <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
          {form.formState.errors.email ? <p className="text-sm text-[var(--accent)]">{form.formState.errors.email.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" autoComplete="current-password" {...form.register("password")} />
          {form.formState.errors.password ? <p className="text-sm text-[var(--accent)]">{form.formState.errors.password.message}</p> : null}
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </AuthShell>
  );
}

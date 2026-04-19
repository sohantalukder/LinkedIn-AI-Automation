"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
      toast.error(error instanceof Error ? error.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-[var(--background)] lg:grid-cols-[1fr_520px]">
      <section className="relative hidden overflow-hidden bg-[var(--hero-bg)] text-[var(--hero-foreground)] lg:block">
        <img
          src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80"
          alt="Professionals reviewing work together"
          className="absolute inset-0 h-full w-full object-cover opacity-42"
        />
        <div className="absolute inset-0 bg-black/62" />
        <div className="relative flex h-full flex-col justify-end p-12">
          <p className="text-sm font-black uppercase text-[var(--primary)]">LinkedFlow</p>
          <h1 className="mt-3 max-w-xl text-5xl font-black leading-tight text-balance">Build a posting workflow with a human checkpoint.</h1>
          <p className="mt-4 max-w-md leading-7 text-[var(--hero-muted)]">Generate faster while keeping final say over every post that reaches LinkedIn.</p>
        </div>
      </section>
      <section className="grid place-items-center px-4 py-10">
      <Card className="w-full max-w-md shadow-[var(--shadow)]">
        <CardHeader>
          <CardTitle>Create account</CardTitle>
          <CardDescription>Start generating approval-ready LinkedIn drafts.</CardDescription>
        </CardHeader>
        <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" {...form.register("name")} />
            {form.formState.errors.name ? <p className="text-sm text-[var(--accent)]">{form.formState.errors.name.message}</p> : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" {...form.register("email")} />
            {form.formState.errors.email ? <p className="text-sm text-[var(--accent)]">{form.formState.errors.email.message}</p> : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" {...form.register("password")} />
            {form.formState.errors.password ? <p className="text-sm text-[var(--accent)]">{form.formState.errors.password.message}</p> : null}
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </Button>
        </form>
        <p className="mt-4 text-sm text-[var(--muted-foreground)]">
          Already have an account? <Link className="font-bold text-[var(--primary)]" href="/login">Sign in</Link>
        </p>
      </Card>
      </section>
    </main>
  );
}

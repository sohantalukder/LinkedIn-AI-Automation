"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, FileText, History, Linkedin, PenLine, Settings, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRequireAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";

const nav = [
  { href: "/dashboard", label: "Overview", icon: BarChart3 },
  { href: "/dashboard/generate", label: "Generate", icon: PenLine },
  { href: "/dashboard/drafts", label: "Drafts", icon: FileText },
  { href: "/dashboard/history", label: "History", icon: History },
  { href: "/dashboard/settings", label: "Settings", icon: Settings }
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useRequireAuth();
  const logout = useAuthStore((state) => state.logout);

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--background)] text-sm text-[var(--muted-foreground)]">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        <aside className="sticky top-0 hidden h-screen w-72 border-r border-[var(--border)] bg-white/92 p-6 backdrop-blur lg:block">
          <Link href="/dashboard" className="flex items-center gap-3 text-xl font-black">
            <span className="grid h-10 w-10 place-items-center rounded-[8px] bg-[var(--primary)] text-white">
              <Linkedin className="h-5 w-5" />
            </span>
            LinkedFlow
          </Link>
          <div className="mt-8 rounded-[8px] border border-[var(--border)] bg-[#f7faf8] p-4">
            <div className="flex items-center gap-2 text-sm font-black">
              <Sparkles className="h-4 w-4 text-[var(--primary)]" />
              Approval guard
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
              Drafts stay locked until you approve them.
            </p>
          </div>
          <nav className="mt-8 space-y-2">
            {nav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-[8px] px-3 py-3 text-sm font-bold transition",
                    active ? "bg-[var(--primary)] text-white shadow-sm" : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <section className="min-w-0 flex-1 pb-20 lg:pb-0">
          <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-white/90 px-4 py-3 backdrop-blur md:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-normal text-[var(--muted-foreground)]">Dashboard</p>
                <h1 className="truncate text-xl font-black md:text-2xl">Welcome, {user.name}</h1>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/dashboard/generate" className="hidden sm:block">
                  <Button>Generate</Button>
                </Link>
                <Button
                  variant="secondary"
                  onClick={async () => {
                    await logout();
                    router.push("/login");
                  }}
                >
                  Logout
                </Button>
              </div>
            </div>
          </header>
          <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-8">{children}</div>
        </section>
      </div>
      <nav className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 rounded-[8px] border border-[var(--border)] bg-white/96 p-1 shadow-[var(--shadow)] backdrop-blur lg:hidden">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-1 rounded-[8px] text-[11px] font-bold",
                active ? "bg-[var(--primary)] text-white" : "text-[var(--muted-foreground)]"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

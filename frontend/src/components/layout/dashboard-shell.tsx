"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, ChevronRight, FileText, History, Linkedin, PenLine, Settings, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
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
      <div className="flex min-h-screen w-full">
        <aside className="sticky top-0 hidden h-screen w-[292px] border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] p-5 text-[var(--sidebar-foreground)] lg:block">
          <Link href="/dashboard" className="flex items-center gap-3 rounded-[8px] px-1 py-2 text-xl font-black">
            <span className="grid h-11 w-11 place-items-center rounded-[8px] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm">
              <Linkedin className="h-5 w-5" />
            </span>
            <span>LinkedFlow</span>
          </Link>
          <div className="mt-7 rounded-[8px] border border-white/10 bg-white/[0.06] p-4">
            <div className="flex items-center justify-between gap-2 text-sm font-black">
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--primary)]" />
                Approval guard
              </span>
              <ChevronRight className="h-4 w-4 text-[var(--sidebar-muted)]" />
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--sidebar-muted)]">
              Drafts stay locked until you approve them.
            </p>
          </div>
          <nav className="mt-7 space-y-1.5">
            {nav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between rounded-[8px] px-3 py-3 text-sm font-bold transition",
                    active
                      ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm"
                      : "text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover-bg)] hover:text-[var(--sidebar-foreground)]"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {active ? <span className="h-2 w-2 rounded-[8px] bg-[var(--primary-foreground)]" /> : null}
                </Link>
              );
            })}
          </nav>
          <div className="absolute inset-x-5 bottom-5 rounded-[8px] border border-white/10 bg-white/[0.06] p-4">
            <p className="text-xs font-black uppercase text-[var(--primary)]">Next step</p>
            <p className="mt-2 text-sm leading-6 text-[var(--sidebar-muted)]">Generate, review, then publish only after approval.</p>
          </div>
        </aside>
        <section className="min-w-0 flex-1 pb-[calc(env(safe-area-inset-bottom)+7rem)] lg:pb-0">
          <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--card)] px-4 py-4 backdrop-blur md:px-8">
            <div className="flex w-full items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-normal text-[var(--muted-foreground)]">Dashboard</p>
                <h1 className="truncate text-xl font-black md:text-2xl">Welcome, {user.name}</h1>
              </div>
              <div className="flex items-center gap-2">
                <ThemeToggle />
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
          <div className="w-full px-4 py-6 md:px-8 md:py-8 xl:px-10">{children}</div>
        </section>
      </div>
      <nav className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-1 shadow-[var(--shadow)] backdrop-blur lg:hidden">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-1 rounded-[8px] text-[11px] font-bold",
                active ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "text-[var(--muted-foreground)]"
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

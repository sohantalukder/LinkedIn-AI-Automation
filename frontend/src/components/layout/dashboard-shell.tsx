"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  CalendarClock,
  ChevronRight,
  FileText,
  History,
  Linkedin,
  PenLine,
  Settings,
  ShieldCheck,
  Sparkles
} from "lucide-react";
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
      <div className="grid min-h-screen place-items-center bg-[var(--background)] text-sm text-[var(--text-muted)]">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="app-shell min-h-screen w-full">
      <div className="grid min-h-screen w-full lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="hidden h-screen border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] p-5 text-[var(--sidebar-foreground)] lg:flex lg:flex-col">
          <Link href="/dashboard" className="flex items-center gap-3 rounded-[8px] px-1 py-2 text-xl font-black">
            <span className="grid h-11 w-11 place-items-center rounded-[8px] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-sm)]">
              <Linkedin className="h-5 w-5" />
            </span>
            <span>LinkedFlow</span>
          </Link>

          <div className="mt-6 rounded-[8px] border border-white/10 bg-white/[0.06] p-4">
            <div className="flex items-center justify-between gap-2 text-sm font-black">
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--primary)]" />
                Approval guard
              </span>
              <ChevronRight className="h-4 w-4 text-[var(--sidebar-muted)]" />
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--sidebar-muted)]">Drafts stay locked until approval is recorded.</p>
          </div>

          <nav className="mt-6 space-y-1.5">
            {nav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between rounded-[8px] px-3 py-3 text-sm font-bold transition-[background-color,color] duration-[var(--motion-fast)]",
                    active
                      ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)]"
                      : "text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover-bg)] hover:text-[var(--sidebar-foreground)]"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {active ? <span className="h-2 w-2 rounded-[8px] bg-current opacity-90" /> : null}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto space-y-3 pb-1">
            <div className="rounded-[8px] border border-white/10 bg-white/[0.06] p-4">
              <p className="text-xs font-black uppercase text-[var(--primary)]">Publishing model</p>
              <p className="mt-2 text-sm leading-6 text-[var(--sidebar-muted)]">Generate, review, approve, then publish now or on schedule.</p>
            </div>
            <div className="rounded-[8px] border border-white/10 bg-white/[0.06] p-4">
              <p className="inline-flex items-center gap-2 text-sm font-black">
                <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
                Approval-first enforcement
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--sidebar-muted)]">Publish requests for non-approved drafts are rejected server-side.</p>
            </div>
          </div>
        </aside>

        <section className="min-w-0 pb-[calc(env(safe-area-inset-bottom)+6.5rem)] lg:pb-0">
          <header className="sticky top-0 z-20 border-b border-[var(--border-default)] bg-[var(--surface-overlay)] px-4 py-4 backdrop-blur md:px-8">
            <div className="flex w-full items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-normal text-[var(--text-subtle)]">Dashboard</p>
                <h1 className="truncate text-2xl font-black text-[var(--text-strong)]">Welcome, {user.name}</h1>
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

      <nav className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-overlay)] p-1 shadow-[var(--shadow)] backdrop-blur lg:hidden">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-1 rounded-[8px] px-1 text-[11px] font-bold transition-[background-color,color] duration-[var(--motion-fast)]",
                active ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "text-[var(--text-muted)]"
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

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  FileText,
  History,
  Linkedin,
  Menu,
  PenLine,
  Settings,
  Sparkles,
  X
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
const mobileQuickNav = nav.filter((item) => item.href !== "/dashboard/settings");

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useRequireAuth();
  const logout = useAuthStore((state) => state.logout);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const currentNav = nav.find((item) => item.href === pathname) ?? nav[0];

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--background)] text-sm text-[var(--text-muted)]">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="app-shell h-dvh w-full overflow-hidden">
      <div className="grid h-full w-full lg:grid-cols-[286px_minmax(0,1fr)]">
        <aside className="hidden h-dvh overflow-y-auto border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] p-4 text-[var(--sidebar-foreground)] lg:flex lg:flex-col">
          <Link href="/dashboard" className="flex items-center gap-3 rounded-[10px] px-2 py-2 text-lg font-black">
            <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-sm)]">
              <Linkedin className="h-5 w-5" />
            </span>
            <span>LinkedFlow</span>
          </Link>

          <div className="mt-5 rounded-[10px] border border-white/10 bg-white/[0.04] p-3.5">
            <p className="text-xs font-black uppercase tracking-wide text-[var(--primary)]">Workspace</p>
            <p className="mt-1 text-sm font-bold text-[var(--sidebar-foreground)]">Publishing Ops</p>
            <p className="mt-1.5 text-xs leading-5 text-[var(--sidebar-muted)]">Approval-first content pipeline.</p>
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
                    "flex items-center justify-between rounded-[10px] px-3 py-2.5 text-sm font-bold transition-[background-color,color] duration-[var(--motion-fast)]",
                    active
                      ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)]"
                      : "text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover-bg)] hover:text-[var(--sidebar-foreground)]"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <span className={cn("grid h-7 w-7 place-items-center rounded-[8px]", active ? "bg-white/20" : "bg-white/[0.05]")}>
                      <Icon className="h-4 w-4" />
                    </span>
                    {item.label}
                  </span>
                  {active ? <span className="h-2 w-2 rounded-[8px] bg-current opacity-90" /> : null}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto space-y-3 pb-1 pt-5">
            <div className="rounded-[10px] border border-white/10 bg-white/[0.04] p-3.5">
              <p className="inline-flex items-center gap-2 text-sm font-black">
                <Sparkles className="h-4 w-4 text-[var(--primary)]" />
                Design principle
              </p>
              <p className="mt-2 text-xs leading-5 text-[var(--sidebar-muted)]">
                Keep actions obvious: generate {"->"} review {"->"} approve {"->"} publish.
              </p>
            </div>
            <Link href="/dashboard/settings" className="rounded-[10px] border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm font-bold text-[var(--sidebar-foreground)] hover:bg-white/[0.08]">
              Open settings
            </Link>
          </div>
        </aside>

        <section className="min-w-0 h-dvh overflow-y-auto">
          <header className="sticky top-0 z-20 border-b border-[var(--border-default)] bg-[var(--surface-overlay)] px-4 py-3 backdrop-blur md:px-8 md:py-4">
            <div className="flex w-full items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <Button variant="secondary" size="icon" className="lg:hidden" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation menu">
                  <Menu className="h-5 w-5" />
                </Button>
                <Link href="/dashboard" className="grid h-9 w-9 place-items-center rounded-[10px] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-sm)] lg:hidden">
                  <Linkedin className="h-4 w-4" />
                </Link>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--text-subtle)]">{currentNav.label}</p>
                  <h1 className="truncate text-base font-black text-[var(--text-strong)] sm:text-xl">Welcome, {user.name}</h1>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <ThemeToggle />
                <Link href="/dashboard/generate" className="hidden sm:block">
                  <Button className="min-h-10">Generate</Button>
                </Link>
                <Button
                  variant="secondary"
                  className="hidden sm:inline-flex"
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

          <div className="w-full px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-8 xl:px-10">{children}</div>
        </section>
      </div>

      {mobileNavOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <button className="absolute inset-0 bg-black/45 backdrop-blur-[1px]" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation menu" />
          <aside className="relative z-10 h-full w-[86%] max-w-[320px] overflow-y-auto border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] p-5 text-[var(--sidebar-foreground)]">
            <div className="flex items-center justify-between gap-3">
              <Link href="/dashboard" className="flex items-center gap-3 rounded-[10px] px-1 py-2 text-xl font-black">
                <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-sm)]">
                  <Linkedin className="h-5 w-5" />
                </span>
                <span>LinkedFlow</span>
              </Link>
              <Button variant="secondary" size="icon" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation menu">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-5 rounded-[10px] border border-white/10 bg-white/[0.04] p-3.5">
              <p className="text-xs font-black uppercase tracking-wide text-[var(--primary)]">{user.email}</p>
              <p className="mt-1 text-sm text-[var(--sidebar-muted)]">Manage your content workflow</p>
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
                      "flex items-center justify-between rounded-[10px] px-3 py-2.5 text-sm font-bold transition-[background-color,color] duration-[var(--motion-fast)]",
                      active
                        ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)]"
                        : "text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover-bg)] hover:text-[var(--sidebar-foreground)]"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <span className={cn("grid h-7 w-7 place-items-center rounded-[8px]", active ? "bg-white/20" : "bg-white/[0.05]")}>
                        <Icon className="h-4 w-4" />
                      </span>
                      {item.label}
                    </span>
                    {active ? <span className="h-2 w-2 rounded-[8px] bg-current opacity-90" /> : null}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 grid grid-cols-1 gap-3">
              <Link href="/dashboard/generate">
                <Button className="w-full">Generate</Button>
              </Link>
              <Button
                variant="secondary"
                className="w-full"
                onClick={async () => {
                  await logout();
                  router.push("/login");
                }}
              >
                Logout
              </Button>
            </div>
          </aside>
        </div>
      ) : null}

      <nav className="fixed inset-x-3 bottom-3 z-30 rounded-[14px] border border-[var(--border-default)] bg-[var(--surface-overlay)] p-1 shadow-[var(--shadow-md)] backdrop-blur md:hidden">
        <ul className="grid grid-cols-4 gap-1">
          {mobileQuickNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex min-h-12 flex-col items-center justify-center rounded-[10px] text-[11px] font-bold",
                    active ? "bg-[var(--primary-soft)] text-[var(--primary)]" : "text-[var(--text-muted)]"
                  )}
                >
                  <Icon className="mb-0.5 h-4 w-4" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, FileText, History, Linkedin, PenLine, Settings } from "lucide-react";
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
    return <div className="grid min-h-screen place-items-center text-sm text-[var(--muted-foreground)]">Loading dashboard...</div>;
  }

  return (
    <div className="app-shell">
      <div className="mx-auto flex min-h-screen max-w-7xl">
        <aside className="hidden w-64 border-r border-[var(--border)] bg-white/90 p-5 md:block">
          <Link href="/dashboard" className="flex items-center gap-2 text-lg font-black">
            <Linkedin className="h-5 w-5 text-[var(--primary)]" />
            LinkedFlow
          </Link>
          <nav className="mt-8 space-y-1">
            {nav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-[8px] px-3 py-2 text-sm font-semibold",
                    active ? "bg-[var(--primary)] text-white" : "hover:bg-[var(--muted)]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-10 border-b border-[var(--border)] bg-white/92 px-4 py-3 backdrop-blur md:px-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-normal text-[var(--muted-foreground)]">Dashboard</p>
                <h1 className="text-xl font-black">Welcome, {user.name}</h1>
              </div>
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
            <nav className="mt-3 flex gap-2 overflow-auto md:hidden">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="rounded-[8px] bg-[var(--muted)] px-3 py-2 text-sm font-semibold">
                  {item.label}
                </Link>
              ))}
            </nav>
          </header>
          <div className="px-4 py-6 md:px-8">{children}</div>
        </section>
      </div>
    </div>
  );
}


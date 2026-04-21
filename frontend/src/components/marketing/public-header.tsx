import Link from "next/link";
import { Menu, Linkedin } from "lucide-react";
import { productNav } from "@/lib/marketing-content";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button } from "@/components/ui/button";

type PublicHeaderProps = {
  inverse?: boolean;
  className?: string;
};

export function PublicHeader({ inverse = false, className }: PublicHeaderProps) {
  const navClass = inverse ? "text-white/80 hover:text-white" : "text-[var(--text-muted)] hover:text-[var(--text-strong)]";

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-[var(--border-default)] bg-[var(--surface-overlay)] backdrop-blur",
        inverse ? "border-white/12 bg-black/26 text-white" : "",
        className
      )}
    >
      <div className="section-wrap py-4">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3 text-lg font-black">
            <span className="grid h-10 w-10 place-items-center rounded-[8px] bg-[var(--primary)] text-[var(--primary-foreground)]">
              <Linkedin className="h-5 w-5" />
            </span>
            LinkedFlow
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-bold lg:flex">
            {productNav.map((item) => (
              <Link key={item.href} href={item.href} className={navClass}>
                {item.label}
              </Link>
            ))}
            <Link href="/security" className={navClass}>
              Security
            </Link>
          </nav>
          <div className="hidden items-center gap-2 sm:flex">
            <ThemeToggle className={inverse ? "border-white/30 bg-white/10 text-white hover:bg-white/18" : ""} />
            <Link href="/login">
              <Button variant={inverse ? "ghost" : "outline"} className={inverse ? "text-white hover:bg-white/14" : ""}>
                Sign in
              </Button>
            </Link>
            <Link href="/signup">
              <Button>Start free</Button>
            </Link>
          </div>
          <details className="relative sm:hidden">
            <summary
              className={cn(
                "list-none rounded-[8px] border p-2",
                inverse ? "border-white/30 bg-white/10" : "border-[var(--border-default)] bg-[var(--surface-base)]"
              )}
            >
              <Menu className="h-5 w-5" />
            </summary>
            <div
              className={cn(
                "absolute right-0 top-12 min-w-56 rounded-[8px] border p-3 shadow-[var(--shadow)]",
                inverse ? "border-white/20 bg-black/72" : "border-[var(--border-default)] bg-[var(--surface-base)]"
              )}
            >
              <div className="space-y-1">
                {productNav.map((item) => (
                  <Link key={item.href} href={item.href} className="block rounded-[8px] px-2 py-2 text-sm font-bold hover:bg-[var(--muted)]">
                    {item.label}
                  </Link>
                ))}
                <Link href="/security" className="block rounded-[8px] px-2 py-2 text-sm font-bold hover:bg-[var(--muted)]">
                  Security
                </Link>
              </div>
              <div className="mt-2 flex items-center gap-2 border-t border-[var(--border-default)] pt-2">
                <ThemeToggle className="flex-1 justify-center" />
                <Link href="/login">
                  <Button variant="outline">Sign in</Button>
                </Link>
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

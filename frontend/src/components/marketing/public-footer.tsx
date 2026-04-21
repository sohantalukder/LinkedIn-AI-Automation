import Link from "next/link";
import { complianceNav, productNav } from "@/lib/marketing-content";

export function PublicFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--footer-bg)] px-6 py-12 text-[var(--footer-foreground)]">
      <div className="section-wrap grid gap-8 md:grid-cols-4">
        <div>
          <p className="text-lg font-black text-white">LinkedFlow</p>
          <p className="mt-3 text-sm leading-7">
            Operator-grade LinkedIn workflow with explicit approvals, scheduling reliability, and publishing traceability.
          </p>
        </div>
        <div>
          <p className="text-xs font-black uppercase text-white">Product</p>
          <ul className="mt-3 space-y-2 text-sm">
            {productNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-black uppercase text-white">Platform</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/login" className="hover:text-white">
                Sign in
              </Link>
            </li>
            <li>
              <Link href="/signup" className="hover:text-white">
                Start free
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-white">
                Dashboard
              </Link>
            </li>
            <li>
              <Link href="/security" className="hover:text-white">
                Security posture
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-black uppercase text-white">Legal</p>
          <ul className="mt-3 space-y-2 text-sm">
            {complianceNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

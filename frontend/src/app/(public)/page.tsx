import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="bg-[var(--background)]">
      <section className="relative min-h-[82vh] overflow-hidden bg-[#13241f] text-white">
        <img
          src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1800&q=80"
          alt="Team planning content on a table"
          className="absolute inset-0 h-full w-full object-cover opacity-42"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#13241f]/40 via-[#13241f]/72 to-[#13241f]" />
        <header className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-lg font-black">LinkedFlow</Link>
          <div className="flex gap-2">
            <Link href="/login"><Button variant="ghost" className="text-white hover:bg-white/10">Sign in</Button></Link>
            <Link href="/signup"><Button>Create account</Button></Link>
          </div>
        </header>
        <div className="relative mx-auto flex min-h-[68vh] max-w-6xl flex-col justify-center px-6 py-10">
          <p className="text-sm font-black uppercase tracking-normal text-[#8fe3cf]">Approval-first LinkedIn workflow</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-black leading-tight text-balance md:text-6xl">
            Create stronger LinkedIn posts without publishing anything by accident.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/85">
            Generate content, create images, edit drafts, approve, schedule, and publish from one dashboard.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup">
              <Button>Create account</Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" className="border-white bg-white/10 text-white hover:bg-white/20">
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </section>
      <section className="px-6 py-12 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
          {[
            ["Generate", "Turn a topic into content, hashtags, CTA, and image prompt."],
            ["Approve", "Review every draft before it can be scheduled or published."],
            ["Publish", "Use LinkedIn OAuth and status logs instead of browser automation."]
          ].map(([title, text]) => (
            <div key={title} className="rounded-[8px] border border-[var(--border)] bg-white p-6 shadow-sm">
              <div className="mb-5 h-1.5 w-12 rounded-[8px] bg-[var(--primary)]" />
              <h2 className="text-xl font-bold">{title}</h2>
              <p className="mt-2 leading-6 text-[var(--muted-foreground)]">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main>
      <section className="relative min-h-[78vh] overflow-hidden bg-[#16211d] text-white">
        <img
          src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1800&q=80"
          alt="Team planning content on a table"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="relative mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-center px-6 py-16">
          <p className="text-sm font-bold uppercase tracking-normal text-[#9ee0cf]">Approval-first LinkedIn workflow</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight md:text-6xl">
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
      <section className="bg-white px-6 py-12">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
          {[
            ["Generate", "Turn a topic into content, hashtags, CTA, and image prompt."],
            ["Approve", "Review every draft before it can be scheduled or published."],
            ["Publish", "Use LinkedIn OAuth and status logs instead of browser automation."]
          ].map(([title, text]) => (
            <div key={title} className="border-t-4 border-[var(--primary)] pt-4">
              <h2 className="text-xl font-bold">{title}</h2>
              <p className="mt-2 text-[var(--muted-foreground)]">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}


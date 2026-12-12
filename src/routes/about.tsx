import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Orpheus" },
      { name: "description", content: "Why we built Orpheus, and the principles behind voice-first writing." },
      { property: "og:title", content: "About — Orpheus" },
      { property: "og:description", content: "Why we built Orpheus." },
    ],
  }),
  component: About,
});

const PRINCIPLES = [
  ["Meaning first", "Orpheus tidies how you said it, never what you said. No invented facts, no extra promises."],
  ["One clear path", "Record, choose a voice, copy. No dashboards to learn, no forms to fill in."],
  ["Nothing kept", "Audio is processed and discarded. Drafts stay on your device unless you clear them."],
  ["You have the last word", "Every result is editable, and your original transcript is always one click away."],
];

function About() {
  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-6xl px-5 pb-20 pt-24 sm:px-8 sm:pt-32">
          <p className="reveal font-mono text-[11px] uppercase tracking-[0.25em] text-signal">About</p>
          <h1 className="reveal mt-6 max-w-4xl font-display text-[clamp(2.75rem,7vw,5.5rem)] font-light leading-[1] tracking-[-0.03em]">
            In the old story, Orpheus’s voice <span className="italic text-gradient-rust">moved everything</span> that heard it.
          </h1>
        </section>

        <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-28 sm:px-8 md:grid-cols-[1fr_1.3fr]">
          <p className="reveal font-display text-2xl italic leading-snug text-muted-foreground">
            We wanted a tool that respects the voice the same way.
          </p>
          <div className="reveal space-y-6 text-lg leading-relaxed text-muted-foreground">
            <p>
              Most of us think out loud. We circle back, correct ourselves, say “um” while the real point arrives. Typing forces you to
              edit before you’ve even finished the thought.
            </p>
            <p>
              Orpheus lets you speak first and edit never. It listens to the whole messy sentence, understands what you landed on, and
              writes it down the way you would have — if you’d had the time.
            </p>
          </div>
        </section>

        <section className="bg-ink text-ink-foreground">
          <div className="mx-auto max-w-6xl px-5 py-28 sm:px-8">
            <h2 className="reveal font-display text-4xl font-light tracking-tight sm:text-5xl">
              What we <span className="italic text-gradient-rust">hold to.</span>
            </h2>
            <div className="mt-16 grid gap-px overflow-hidden rounded-2xl bg-ink-foreground/10 sm:grid-cols-2">
              {PRINCIPLES.map(([t, b], i) => (
                <div key={t} className="reveal bg-ink p-10" style={{ transitionDelay: `${(i % 2) * 120}ms` }}>
                  <span className="font-mono text-xs text-amber">0{i + 1}</span>
                  <h3 className="mt-4 font-display text-2xl">{t}</h3>
                  <p className="mt-3 leading-relaxed text-ink-foreground/65">{b}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-28 text-center sm:px-8">
          <p className="reveal mx-auto max-w-2xl font-display text-3xl font-light leading-snug sm:text-4xl">
            The best way to understand it is to say something.
          </p>
          <Link to="/try" className="reveal btn btn-rust mt-10 h-12 rounded-full px-6 text-sm">
            Try Orpheus <ArrowRight className="size-4" />
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

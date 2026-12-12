import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Mic } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Orpheus — Speak naturally. Get polished writing." },
      { name: "description", content: "Orpheus turns rambling speech into clear emails, notes and messages without changing what you meant." },
      { property: "og:title", content: "Orpheus — Speak naturally. Get polished writing." },
      { property: "og:description", content: "Voice to polished writing, in seconds." },
    ],
  }),
  component: Home,
});

const SAID =
  "okay so um the design review, it's thursday at three — actually no, friday, sorry — and uh we really need the final copy from marketing before then, otherwise we're kind of stuck";

const STYLES = [
  { id: "Professional", text: "The design review is on Friday at 3 p.m. We need the final copy from marketing before then, or the review can't go ahead." },
  { id: "Casual", text: "Heads up — design review moved to Friday at 3. We just need marketing's final copy before then, otherwise we're stuck." },
  { id: "Concise", text: "Design review: Friday, 3 p.m. Need final marketing copy beforehand." },
  { id: "Email", text: "Hi team,\n\nThe design review is now on Friday at 3 p.m. Could marketing share the final copy before then? We can't proceed without it.\n\nThanks," },
] as const;

const STEPS = [
  { n: "01", title: "Speak", body: "Press the mic and talk the way you think. Pause, backtrack, correct yourself mid-sentence." },
  { n: "02", title: "Choose a voice", body: "Professional, casual, concise or a ready-to-send email. Switch any time." },
  { n: "03", title: "Move on", body: "Compare with what you said, tweak a word, then copy or download." },
];

const FOR = [
  ["Developers", "Dictate prompts, commit notes and docs while the idea is still warm."],
  ["Students", "Talk through a lecture and keep notes that read like you meant them."],
  ["Professionals", "Turn a thirty-second ramble into an email you'd actually send."],
  ["Creators", "Catch ideas out loud on a walk and come back to a clean draft."],
];

function Bars() {
  const h = [18, 34, 52, 28, 64, 88, 46, 72, 100, 60, 82, 38, 70, 94, 50, 30, 62, 44, 24, 14];
  return (
    <div className="flex h-24 items-center justify-center gap-[5px]" aria-hidden>
      {h.map((v, i) => (
        <span
          key={i}
          className="w-[5px] origin-center rounded-full bg-gradient-rust animate-[orph-wave_1.6s_ease-in-out_infinite]"
          style={{ height: `${v}%`, animationDelay: `${i * 70}ms` }}
        />
      ))}
    </div>
  );
}

function Home() {
  const [style, setStyle] = useState<(typeof STYLES)[number]["id"]>("Professional");
  const current = STYLES.find((s) => s.id === style)!;

  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <main>
        {/* Opening */}
        <section className="grain relative overflow-hidden">
          <div
            className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full opacity-20 blur-3xl bg-gradient-rust"
            aria-hidden
          />
          <div className="relative mx-auto max-w-6xl px-5 pb-24 pt-24 text-center sm:px-8 sm:pt-32">
            <p className="reveal font-mono text-[11px] uppercase tracking-[0.25em] text-signal">Voice → writing</p>
            <h1 className="reveal mx-auto mt-6 max-w-4xl font-display text-[clamp(3rem,8vw,6.5rem)] font-light leading-[0.98] tracking-[-0.03em]">
              Speak naturally.
              <br />
              <span className="italic text-gradient-rust">Write beautifully.</span>
            </h1>
            <p className="reveal mx-auto mt-7 max-w-lg text-lg leading-relaxed text-muted-foreground">
              Orpheus listens to the way you actually talk and hands back clear, polished writing — with your meaning intact.
            </p>
            <div className="reveal mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link to="/try" className="btn btn-rust h-12 rounded-full px-6 text-sm">
                <Mic className="size-4" /> Start speaking
              </Link>
              <Link to="/about" className="btn h-12 rounded-full px-5 text-sm text-muted-foreground">
                Why Orpheus <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="reveal mt-16">
              <Bars />
            </div>
          </div>
        </section>

        {/* Live comparison */}
        <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <div className="reveal mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="max-w-md font-display text-4xl font-light leading-tight tracking-tight sm:text-5xl">
              What you said, <span className="italic">and what you meant.</span>
            </h2>
            <div role="tablist" aria-label="Writing style" className="flex flex-wrap gap-1 rounded-full border bg-card p-1">
              {STYLES.map((s) => (
                <button
                  key={s.id}
                  role="tab"
                  aria-selected={style === s.id}
                  onClick={() => setStyle(s.id)}
                  className={`rounded-full px-4 py-1.5 text-sm transition-all duration-300 ${
                    style === s.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {s.id}
                </button>
              ))}
            </div>
          </div>
          <div className="reveal surface grid overflow-hidden md:grid-cols-2">
            <div className="border-b p-8 md:border-b-0 md:border-r sm:p-10">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">You said</p>
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground">“{SAID}”</p>
            </div>
            <div className="relative bg-secondary/40 p-8 sm:p-10">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-signal">Orpheus wrote · {style}</p>
              <p key={style} className="animate-rise mt-5 whitespace-pre-line font-display text-2xl leading-snug">
                {current.text}
              </p>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="border-y bg-card/60">
          <div className="mx-auto grid max-w-6xl gap-px px-5 sm:px-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.n} className="reveal py-16 md:px-8 md:first:pl-0" style={{ transitionDelay: `${i * 120}ms` }}>
                <span className="font-mono text-xs text-signal">{s.n}</span>
                <h3 className="mt-4 font-display text-3xl italic">{s.title}</h3>
                <p className="mt-3 max-w-xs leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Who it's for */}
        <section className="mx-auto max-w-6xl px-5 py-28 sm:px-8">
          <h2 className="reveal font-display text-4xl font-light tracking-tight sm:text-5xl">
            For anyone who thinks <span className="italic text-gradient-rust">faster than they type.</span>
          </h2>
          <ul className="mt-14 divide-y border-y">
            {FOR.map(([who, what]) => (
              <li
                key={who}
                className="reveal group grid gap-2 py-7 transition-colors sm:grid-cols-[220px_minmax(0,1fr)_auto] sm:items-center"
              >
                <span className="font-display text-2xl transition-transform duration-500 group-hover:translate-x-2">{who}</span>
                <span className="text-muted-foreground">{what}</span>
                <ArrowRight className="hidden size-4 text-signal opacity-0 transition-opacity group-hover:opacity-100 sm:block" />
              </li>
            ))}
          </ul>
        </section>

        {/* Privacy */}
        <section className="mx-auto max-w-6xl px-5 pb-28 sm:px-8">
          <div className="reveal grain overflow-hidden rounded-3xl bg-gradient-rust p-10 text-signal-foreground sm:p-16">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] opacity-80">Private by default</p>
            <p className="mt-5 max-w-2xl font-display text-3xl font-light leading-snug sm:text-4xl">
              Your audio is never stored. Recent drafts live only in your browser, and you can switch that off.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

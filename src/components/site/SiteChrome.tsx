import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`group flex items-baseline gap-1.5 ${className}`} aria-label="Orpheus home">
      <span className="font-display text-[1.65rem] italic leading-none tracking-tight">Orpheus</span>
      <span className="mb-[3px] size-1.5 rounded-full bg-gradient-rust transition-transform group-hover:scale-150" aria-hidden />
    </Link>
  );
}

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/75 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:px-8">
        <Wordmark />
        <nav className="ml-auto flex items-center gap-1">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: true }}
              className={`btn text-muted-foreground data-[status=active]:text-foreground ${n.to === "/" ? "hidden sm:inline-flex" : ""}`}
            >
              {n.label}
            </Link>
          ))}
          <ThemeToggle />
          <Link to="/try" className="btn btn-rust ml-1 h-9 shrink-0 whitespace-nowrap rounded-full px-4">
            Try Orpheus
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-24 sm:px-8">
        <p className="font-display text-5xl font-light leading-[1.02] tracking-tight sm:text-7xl">
          Say it once. <span className="italic text-gradient-rust">Send it polished.</span>
        </p>
        <Link
          to="/try"
          className="mt-10 inline-flex items-center gap-2 rounded-full border border-ink-foreground/25 px-5 py-3 text-sm transition-colors hover:bg-ink-foreground hover:text-ink"
        >
          Open the recorder <ArrowUpRight className="size-4" />
        </Link>
        <div className="mt-24 flex flex-col gap-4 border-t border-ink-foreground/15 pt-6 text-xs text-ink-foreground/60 sm:flex-row sm:items-center">
          <span className="font-display text-lg italic text-ink-foreground">Orpheus</span>
          <span>Audio is never stored. Drafts stay in your browser.</span>
          <nav className="flex gap-5 sm:ml-auto">
            <Link to="/" className="hover:text-ink-foreground">Home</Link>
            <Link to="/about" className="hover:text-ink-foreground">About</Link>
            <Link to="/try" className="hover:text-ink-foreground">Try</Link>
            <Link to="/history" className="hover:text-ink-foreground">History</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

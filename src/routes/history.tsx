import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "History — Orpheus" },
      { name: "description", content: "Your recent polished drafts, stored only in this browser." },
      { property: "og:title", content: "History — Orpheus" },
      { property: "og:description", content: "Your recent polished drafts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HistoryPage,
});

type Entry = { id: string; at: number; transcript: string; output: string; style: string; source: string };
const KEY = "voicepolish.history.v1";

function HistoryPage() {
  const [list, setList] = useState<Entry[]>([]);
  const navigate = useNavigate();
  useEffect(() => {
    try {
      setList(JSON.parse(localStorage.getItem(KEY) || "[]"));
    } catch {}
  }, []);
  const save = (l: Entry[]) => {
    setList(l);
    localStorage.setItem(KEY, JSON.stringify(l));
  };
  return (
    <div className="mx-auto min-h-dvh max-w-3xl px-4 py-8 sm:px-6">
      <header className="flex items-center gap-3">
        <Link to="/" className="font-display text-2xl">Orpheus</Link>
        <Link to="/try" className="btn btn-solid ml-auto">New recording</Link>
      </header>
      <div className="mt-10 flex items-center">
        <h1 className="font-display text-4xl">History</h1>
        {list.length > 0 && (
          <button className="btn ml-auto text-destructive" onClick={() => save([])}>
            <Trash2 className="size-4" /> Clear all
          </button>
        )}
      </div>
      {list.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">No drafts yet. Polished text you create appears here.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {list.map((e) => (
            <li key={e.id} className="surface flex gap-3 p-4">
              <button
                className="flex-1 text-left"
                onClick={() => {
                  sessionStorage.setItem("voicepolish.open", e.id);
                  void navigate({ to: "/try" });
                }}
              >
                <p className="text-xs text-muted-foreground">
                  <span className="capitalize text-foreground">{e.style}</span> · {new Date(e.at).toLocaleString()}
                </p>
                <p className="mt-1 line-clamp-3 text-sm">{e.output}</p>
              </button>
              <button className="btn h-8 w-8 px-0" aria-label="Delete draft" onClick={() => save(list.filter((x) => x.id !== e.id))}>
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

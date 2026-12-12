import { ThemeToggle } from "@/components/site/ThemeToggle";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Mic,
  Square,
  RotateCcw,
  Copy,
  Check,
  Download,
  RefreshCw,
  Trash2,
  Settings,
  History,
  Columns2,
  Loader2,
  AlertCircle,
  FileText,
  X,
} from "lucide-react";
import { useRecorder, formatTime } from "@/hooks/use-recorder";
import { Waveform } from "@/components/Waveform";
import { transcribeAudio, polishText } from "@/lib/api";
import { STYLES, SAMPLE_TRANSCRIPT, wordCount, type StyleId } from "@/lib/styles";

export const Route = createFileRoute("/try")({
  head: () => ({
    meta: [
      { title: "Orpheus — Speak naturally, get polished writing" },
      {
        name: "description",
        content: "Record your voice, get an accurate transcript, and turn it into professional, casual, concise or email-ready writing.",
      },
      { property: "og:title", content: "Orpheus — Speak naturally, get polished writing" },
      { property: "og:description", content: "AI voice-to-text that turns rambling speech into clear writing." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Workspace,
});

type Source = "voice" | "sample" | "typed";
type Entry = { id: string; at: number; transcript: string; output: string; style: StyleId; source: Source };
const HISTORY_KEY = "voicepolish.history.v1";
const SAVE_KEY = "voicepolish.save.v1";

type Phase = "idle" | "transcribing" | "ready" | "error";

function Workspace() {
  const rec = useRecorder();
  const [phase, setPhase] = useState<Phase>("idle");
  const [transcribeErr, setTranscribeErr] = useState<string | null>(null);
  const [original, setOriginal] = useState("");
  const [transcript, setTranscript] = useState("");
  const [source, setSource] = useState<Source>("voice");
  const [style, setStyle] = useState<StyleId>("professional");
  const [output, setOutput] = useState("");
  const [outStyle, setOutStyle] = useState<StyleId | null>(null);
  const [polishing, setPolishing] = useState(false);
  const [polishErr, setPolishErr] = useState<string | null>(null);
  const [compare, setCompare] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const [history, setHistory] = useState<Entry[]>([]);
  const [saveLocal, setSaveLocal] = useState(true);
  const [panel, setPanel] = useState<"none" | "history" | "settings">("none");
  const [entryId, setEntryId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastBlob = useRef<Blob | null>(null);

  // Load local prefs/history after hydration
  useEffect(() => {
    try {
      const s = localStorage.getItem(SAVE_KEY);
      const save = s === null ? true : s === "1";
      setSaveLocal(save);
      const list: Entry[] = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      if (save) setHistory(list);
      const openId = sessionStorage.getItem("voicepolish.open");
      if (openId) {
        sessionStorage.removeItem("voicepolish.open");
        const e = list.find((x) => x.id === openId);
        if (e) openEntry(e);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = useCallback(
    (list: Entry[]) => {
      setHistory(list);
      try {
        if (saveLocal) localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 20)));
      } catch {}
    },
    [saveLocal],
  );

  const busy = rec.status === "recording" || rec.status === "requesting" || phase === "transcribing" || polishing;

  // Warn before leaving mid-operation
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (busy || (!saveLocal && (transcript || output))) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [busy, saveLocal, transcript, output]);

  const runTranscribe = useCallback(async (blob: Blob) => {
    lastBlob.current = blob;
    setPhase("transcribing");
    setTranscribeErr(null);
    setTranscript("");
    setAnnounce("Transcribing your recording");
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    try {
      const text = await transcribeAudio(blob, (t) => setTranscript(t), ac.signal);
      if (!text) throw new Error("No speech was detected. Try speaking a little closer to the microphone.");
      setTranscript(text);
      setOriginal(text);
      setSource("voice");
      setOutput("");
      setOutStyle(null);
      setEntryId(null);
      setPhase("ready");
      setAnnounce("Transcript ready");
    } catch (e) {
      if (ac.signal.aborted) return;
      setTranscribeErr((e as Error).message);
      setPhase("error");
      setAnnounce("Transcription failed");
    }
  }, []);

  // When recording stops, upload
  useEffect(() => {
    if (rec.status === "stopped" && rec.blob) {
      void runTranscribe(rec.blob);
    }
  }, [rec.status, rec.blob, runTranscribe]);

  useEffect(() => {
    if (rec.status === "recording") setAnnounce("Recording started");
  }, [rec.status]);

  const toggleRecord = useCallback(() => {
    if (rec.status === "recording") rec.stop();
    else if (rec.status !== "requesting" && phase !== "transcribing") {
      rec.reset();
      void rec.start();
    }
  }, [rec, phase]);

  // Keyboard: Space toggles recording when not typing
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.code !== "Space" || e.repeat) return;
      if (t.closest("textarea, input, button, [role=radio], select, [contenteditable]")) return;
      e.preventDefault();
      toggleRecord();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [toggleRecord]);

  const runPolish = useCallback(
    async (s: StyleId = style) => {
      if (!transcript.trim()) return;
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      setPolishing(true);
      setPolishErr(null);
      setOutput("");
      setOutStyle(s);
      setAnnounce(`Writing ${s} version`);
      try {
        const text = await polishText(transcript, s, setOutput, ac.signal);
        setOutput(text);
        setAnnounce("Polished text ready");
        const id = entryId ?? crypto.randomUUID();
        setEntryId(id);
        const entry: Entry = { id, at: Date.now(), transcript, output: text, style: s, source };
        persist([entry, ...history.filter((h) => h.id !== id)]);
      } catch (e) {
        if (ac.signal.aborted) return;
        setPolishErr((e as Error).message);
        setAnnounce("Polishing failed");
      } finally {
        if (!ac.signal.aborted) setPolishing(false);
      }
    },
    [style, transcript, entryId, source, history, persist],
  );

  const cancel = () => {
    abortRef.current?.abort();
    setPolishing(false);
    if (phase === "transcribing") setPhase(original ? "ready" : "idle");
  };

  const clearAll = () => {
    abortRef.current?.abort();
    rec.reset();
    setPhase("idle");
    setTranscript("");
    setOriginal("");
    setOutput("");
    setOutStyle(null);
    setPolishErr(null);
    setTranscribeErr(null);
    setPolishing(false);
    setEntryId(null);
    lastBlob.current = null;
  };

  const loadSample = () => {
    clearAll();
    setTranscript(SAMPLE_TRANSCRIPT);
    setOriginal(SAMPLE_TRANSCRIPT);
    setSource("sample");
    setPhase("ready");
  };

  const typeInstead = () => {
    clearAll();
    setSource("typed");
    setPhase("ready");
  };

  const copy = async (text: string, key: string) => {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        if (!ok) throw new Error();
      }
      setCopied(key);
      setAnnounce("Copied to clipboard");
      window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1800);
    } catch {
      setCopied("fail");
      setAnnounce("Copy failed. Select the text and copy manually.");
      window.setTimeout(() => setCopied(null), 3000);
    }
  };

  const download = () => {
    const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `voicepolish-${outStyle ?? "text"}-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openEntry = (e: Entry) => {
    clearAll();
    setTranscript(e.transcript);
    setOriginal(e.transcript);
    setOutput(e.output);
    setOutStyle(e.style);
    setStyle(e.style);
    setSource(e.source);
    setEntryId(e.id);
    setPhase("ready");
    setPanel("none");
  };

  const setSave = (v: boolean) => {
    setSaveLocal(v);
    try {
      localStorage.setItem(SAVE_KEY, v ? "1" : "0");
      if (!v) localStorage.removeItem(HISTORY_KEY);
      else localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {}
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {}
  };

  const recording = rec.status === "recording";
  const hasDraft = phase === "ready" || phase === "transcribing" || !!transcript;
  const stale = !!output && outStyle !== style && !polishing;

  return (
    <div className="min-h-dvh">
      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-baseline gap-1.5" aria-label="Orpheus home">
            <span className="font-display text-[1.6rem] italic leading-none tracking-tight">Orpheus</span>
            <span className="mb-[3px] size-1.5 rounded-full bg-signal" aria-hidden />
          </Link>
          <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
            <span className="text-border">/</span>
            <span>Workspace</span>
            <span className="text-border">/</span>
            <span className="max-w-48 truncate font-medium text-foreground">
              {hasDraft ? (source === "sample" ? "Sample draft" : "Current draft") : "New draft"}
            </span>
          </div>
          <nav className="ml-auto flex items-center gap-1">
            <Link to="/about" className="btn hidden text-muted-foreground sm:inline-flex">
              About
            </Link>
            <Link to="/history" className="btn hidden text-muted-foreground sm:inline-flex">
              History
            </Link>
            <button
              className="btn"
              aria-expanded={panel === "history"}
              onClick={() => setPanel(panel === "history" ? "none" : "history")}
            >
              <History className="size-4" />
              <span className="hidden sm:inline">Recent</span>
              {history.length > 0 && (
                <span className="rounded-full bg-muted px-1.5 font-mono text-[10px]">{history.length}</span>
              )}
            </button>
            <ThemeToggle />
            <button
              className="btn w-9 px-0"
              aria-label="Settings"
              aria-expanded={panel === "settings"}
              onClick={() => setPanel(panel === "settings" ? "none" : "settings")}
            >
              <Settings className="size-4" />
            </button>
          </nav>
        </div>

        {panel !== "none" && (
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="surface animate-rise absolute right-4 top-[3.75rem] w-[min(22rem,calc(100vw-2rem))] p-4 sm:right-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">{panel === "history" ? "Recent work" : "Settings"}</h2>
                <button className="btn h-7 w-7 px-0" aria-label="Close panel" onClick={() => setPanel("none")}>
                  <X className="size-4" />
                </button>
              </div>
              {panel === "history" ? (
                history.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    {saveLocal ? "Polished drafts will appear here." : "Saving on this device is turned off."}
                  </p>
                ) : (
                  <>
                    <ul className="-mx-2 max-h-80 overflow-y-auto">
                      {history.map((h) => (
                        <li key={h.id}>
                          <button
                            onClick={() => openEntry(h)}
                            className="w-full rounded-md px-2 py-2 text-left transition-colors hover:bg-accent"
                          >
                            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                              <span className="font-medium capitalize text-foreground">{h.style}</span>
                              <span>·</span>
                              <span>{new Date(h.at).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</span>
                              {h.source === "sample" && <span className="rounded bg-muted px-1">sample</span>}
                            </div>
                            <p className="mt-0.5 line-clamp-2 text-sm">{h.output}</p>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button className="btn mt-2 w-full text-destructive" onClick={clearHistory}>
                      <Trash2 className="size-4" /> Clear recent work
                    </button>
                  </>
                )
              ) : (
                <div className="space-y-4 text-sm">
                  <label className="flex cursor-pointer items-start justify-between gap-4">
                    <span>
                      <span className="block font-medium">Keep recent work on this device</span>
                      <span className="text-xs text-muted-foreground">
                        Text only, stored in this browser. Audio is never saved.
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      className="mt-1 size-4 accent-[var(--signal)]"
                      checked={saveLocal}
                      onChange={(e) => setSave(e.target.checked)}
                    />
                  </label>
                  <div className="border-t pt-3 text-xs text-muted-foreground">
                    <p>
                      <kbd className="rounded border bg-muted px-1 font-mono">Space</kbd> starts and stops recording.
                    </p>
                    <p className="mt-1.5">Audio is uploaded only after you stop recording, and only for transcription.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        {/* Recorder */}
        <section aria-labelledby="rec-title" className="flex flex-col items-center pb-10 pt-12 text-center sm:pt-16">
          <h1 id="rec-title" className="font-display text-4xl font-light italic tracking-tight sm:text-5xl">
            {recording ? "Listening…" : phase === "transcribing" ? "Transcribing…" : "Speak naturally."}
          </h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground sm:text-[0.95rem]">
            {recording
              ? "Ramble, pause, correct yourself. Stop when you're done."
              : phase === "transcribing"
                ? "Turning your recording into text."
                : "Press the microphone, say what you mean, and get clean writing back."}
          </p>

          <div className="relative mt-9">
            {recording && (
              <>
                <span className="animate-ring absolute inset-0 rounded-full bg-signal/40" aria-hidden />
                <span
                  className="animate-ring absolute inset-0 rounded-full bg-signal/30 [animation-delay:0.9s]"
                  aria-hidden
                />
              </>
            )}
            <button
              onClick={toggleRecord}
              disabled={rec.status === "requesting" || phase === "transcribing"}
              aria-pressed={recording}
              aria-label={recording ? "Stop recording" : "Start recording"}
              className={`relative grid size-24 place-items-center rounded-full transition-all duration-200 focus-visible:outline-offset-4 disabled:cursor-wait sm:size-28 ${
                recording
                  ? "scale-95 bg-signal text-signal-foreground shadow-lift"
                  : "bg-gradient-rust text-signal-foreground shadow-lift hover:scale-[1.04] active:scale-95"
              }`}
            >
              {rec.status === "requesting" || phase === "transcribing" ? (
                <Loader2 className="size-8 animate-spin" />
              ) : recording ? (
                <Square className="size-7 fill-current" />
              ) : (
                <Mic className="size-9" strokeWidth={1.75} />
              )}
            </button>
          </div>

          <div className="mt-7 flex w-full flex-col items-center gap-3">
            <Waveform analyserRef={rec.analyserRef} active={recording} />
            <div className="flex h-5 items-center gap-2 font-mono text-xs text-muted-foreground">
              {recording ? (
                <>
                  <span className="size-2 rounded-full bg-signal" aria-hidden />
                  <span className="font-medium text-foreground">REC</span>
                  <span aria-label="Recording duration">{formatTime(rec.elapsed)}</span>
                </>
              ) : rec.status === "requesting" ? (
                <span>Waiting for microphone permission…</span>
              ) : phase === "transcribing" ? (
                <span>Uploading and transcribing · {formatTime(rec.elapsed)} of audio</span>
              ) : (
                <span>
                  Press <kbd className="rounded border bg-card px-1">Space</kbd> or tap to record
                </span>
              )}
            </div>
          </div>

          {/* Errors */}
          {rec.status === "error" && rec.error && <MicError kind={rec.error} onRetry={toggleRecord} onType={typeInstead} />}
          {phase === "error" && transcribeErr && (
            <InlineError
              message={transcribeErr}
              actions={
                <>
                  {lastBlob.current && (
                    <button className="btn btn-outline" onClick={() => runTranscribe(lastBlob.current!)}>
                      <RotateCcw className="size-4" /> Retry transcription
                    </button>
                  )}
                  <button className="btn" onClick={clearAll}>
                    Discard recording
                  </button>
                </>
              }
            />
          )}

          {!hasDraft && rec.status !== "error" && phase !== "error" && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-1 text-xs text-muted-foreground">
              <span>No microphone handy?</span>
              <button className="btn h-7 px-2 text-xs underline-offset-4 hover:underline" onClick={loadSample}>
                Load a sample transcript
              </button>
              <span>or</span>
              <button className="btn h-7 px-2 text-xs underline-offset-4 hover:underline" onClick={typeInstead}>
                type instead
              </button>
            </div>
          )}
        </section>

        {/* Editor */}
        {hasDraft && (
          <section aria-label="Draft" className="animate-rise grid gap-5 lg:grid-cols-2">
            {/* Transcript */}
            <div className="surface flex flex-col">
              <PaneHeader
                label="Transcript"
                badge={
                  source === "sample" ? (
                    <Badge tone="warn">Sample data</Badge>
                  ) : source === "typed" ? (
                    <Badge>Typed</Badge>
                  ) : (
                    <Badge>From voice</Badge>
                  )
                }
                meta={`${wordCount(transcript)} words`}
              >
                {transcript !== original && original && (
                  <button className="btn h-8 px-2 text-xs" onClick={() => setTranscript(original)}>
                    <RotateCcw className="size-3.5" /> Revert edits
                  </button>
                )}
                {source === "voice" && lastBlob.current && phase !== "transcribing" && (
                  <button
                    className="btn h-8 w-8 px-0"
                    aria-label="Retry transcription"
                    title="Retry transcription"
                    onClick={() => runTranscribe(lastBlob.current!)}
                  >
                    <RefreshCw className="size-3.5" />
                  </button>
                )}
                <button
                  className="btn h-8 w-8 px-0"
                  aria-label="Clear draft"
                  title="Clear draft"
                  onClick={clearAll}
                  disabled={phase === "transcribing"}
                >
                  <Trash2 className="size-3.5" />
                </button>
              </PaneHeader>
              <label htmlFor="transcript" className="sr-only">
                Transcript, editable
              </label>
              <textarea
                id="transcript"
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                readOnly={phase === "transcribing"}
                placeholder={phase === "transcribing" ? "Transcribing…" : "Type or paste what you'd say out loud…"}
                className="min-h-56 flex-1 resize-none bg-transparent px-5 py-4 text-[0.95rem] leading-relaxed outline-none placeholder:text-muted-foreground/70 focus-visible:outline-none lg:min-h-80"
              />
            </div>

            {/* Output */}
            <div className="surface flex flex-col">
              <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
                <StyleSelector value={style} onChange={setStyle} disabled={polishing} />
                <button
                  className="btn btn-solid ml-auto"
                  onClick={() => runPolish()}
                  disabled={!transcript.trim() || polishing || phase === "transcribing"}
                >
                  {polishing ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : output ? (
                    <RefreshCw className="size-4" />
                  ) : (
                    <span className="size-1.5 rounded-full bg-signal" aria-hidden />
                  )}
                  {polishing ? "Writing…" : output ? (stale ? "Apply style" : "Regenerate") : "Polish"}
                </button>
              </div>
              <p className="border-b px-5 py-2 text-xs text-muted-foreground">
                {STYLES.find((s) => s.id === style)?.hint}
                {stale && <span className="text-foreground"> · Showing {outStyle} version</span>}
              </p>

              {polishErr ? (
                <div className="p-5">
                  <InlineError
                    message={polishErr}
                    actions={
                      <button className="btn btn-outline" onClick={() => runPolish()}>
                        <RotateCcw className="size-4" /> Try again
                      </button>
                    }
                  />
                </div>
              ) : !output && !polishing ? (
                <div className="flex min-h-56 flex-1 flex-col items-center justify-center gap-2 px-6 text-center text-sm text-muted-foreground lg:min-h-80">
                  <FileText className="size-5" strokeWidth={1.5} />
                  <p>Choose a style and press Polish.</p>
                  <p className="text-xs">Your transcript stays untouched.</p>
                </div>
              ) : compare && !polishing ? (
                <div className="grid flex-1 gap-0 sm:grid-cols-2">
                  <div className="border-b px-5 py-4 sm:border-b-0 sm:border-r">
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Original</p>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{transcript}</p>
                  </div>
                  <div className="px-5 py-4">
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-signal">Polished</p>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{output}</p>
                  </div>
                </div>
              ) : (
                <div className="relative flex flex-1 flex-col">
                  {polishing && !output && (
                    <div className="space-y-2.5 px-5 py-5" aria-hidden>
                      <div className="shimmer h-3 w-11/12 rounded" />
                      <div className="shimmer h-3 w-4/5 rounded" />
                      <div className="shimmer h-3 w-2/3 rounded" />
                    </div>
                  )}
                  <label htmlFor="output" className="sr-only">
                    Polished text, editable
                  </label>
                  <textarea
                    id="output"
                    value={output}
                    onChange={(e) => setOutput(e.target.value)}
                    readOnly={polishing}
                    aria-busy={polishing}
                    className={`min-h-56 flex-1 resize-none bg-transparent px-5 py-4 text-[0.95rem] leading-relaxed outline-none focus-visible:outline-none lg:min-h-80 ${polishing && !output ? "hidden" : ""}`}
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1 border-t px-3 py-2">
                {polishing ? (
                  <>
                    <span className="flex items-center gap-2 px-2 text-xs text-muted-foreground">
                      <Loader2 className="size-3.5 animate-spin" /> Writing {outStyle} version…
                    </span>
                    <button className="btn ml-auto h-8 text-xs" onClick={cancel}>
                      Stop
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn h-8 text-xs" disabled={!output} onClick={() => copy(output, "out")}>
                      {copied === "out" ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
                      {copied === "out" ? "Copied" : "Copy"}
                    </button>
                    <button className="btn h-8 text-xs" disabled={!output} onClick={download}>
                      <Download className="size-3.5" /> Download .txt
                    </button>
                    <button
                      className="btn h-8 text-xs"
                      disabled={!output}
                      aria-pressed={compare}
                      onClick={() => setCompare((c) => !c)}
                    >
                      <Columns2 className="size-3.5" /> {compare ? "Edit" : "Compare"}
                    </button>
                    <span className="ml-auto pr-2 font-mono text-[11px] text-muted-foreground">
                      {output ? `${wordCount(output)} words · ${output.length} chars` : ""}
                    </span>
                  </>
                )}
              </div>
              {copied === "fail" && (
                <p className="px-5 pb-3 text-xs text-destructive" role="alert">
                  Clipboard is unavailable here. Select the text and copy it manually.
                </p>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function StyleSelector({
  value,
  onChange,
  disabled,
}: {
  value: StyleId;
  onChange: (s: StyleId) => void;
  disabled?: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + STYLES.length) % STYLES.length;
    onChange(STYLES[n]!.id);
    refs.current[n]?.focus();
  };
  return (
    <div role="radiogroup" aria-label="Writing style" className="flex max-w-full overflow-x-auto rounded-lg bg-muted p-0.5">
      {STYLES.map((s, i) => {
        const on = s.id === value;
        return (
          <button
            key={s.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            disabled={disabled}
            onKeyDown={(e) => onKey(e, i)}
            onClick={() => onChange(s.id)}
            className={`h-8 shrink-0 rounded-md px-3 text-xs font-medium transition-all disabled:opacity-60 ${
              on ? "bg-card text-foreground shadow-surface" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );
}

function PaneHeader({
  label,
  badge,
  meta,
  children,
}: {
  label: string;
  badge?: React.ReactNode;
  meta?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[3.6rem] items-center gap-2 border-b px-4 py-2">
      <h2 className="pl-1 text-sm font-semibold">{label}</h2>
      {badge}
      <span className="font-mono text-[11px] text-muted-foreground">{meta}</span>
      <div className="ml-auto flex items-center gap-0.5">{children}</div>
    </div>
  );
}

function Badge({ children, tone }: { children: React.ReactNode; tone?: "warn" }) {
  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${
        tone === "warn" ? "border-signal/40 bg-signal-soft text-signal" : "text-muted-foreground"
      }`}
    >
      {children}
    </span>
  );
}

function InlineError({ message, actions }: { message: string; actions?: React.ReactNode }) {
  return (
    <div role="alert" className="animate-rise mx-auto mt-6 w-full max-w-md rounded-xl border border-destructive/30 bg-card p-4 text-left">
      <div className="flex gap-3">
        <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
        <p className="text-sm">{message}</p>
      </div>
      {actions && <div className="mt-3 flex flex-wrap gap-2 pl-7">{actions}</div>}
    </div>
  );
}

function MicError({
  kind,
  onRetry,
  onType,
}: {
  kind: "denied" | "no-device" | "unsupported" | "failed";
  onRetry: () => void;
  onType: () => void;
}) {
  const msg = {
    denied:
      "Microphone access is blocked. Click the lock or camera icon in your browser's address bar, allow the microphone, then try again.",
    "no-device": "No microphone was found. Plug one in or check your system sound settings.",
    unsupported: "This browser can't record audio. Try a recent version of Chrome, Safari, Edge or Firefox.",
    failed: "Recording stopped unexpectedly. Please try again.",
  }[kind];
  return (
    <InlineError
      message={msg}
      actions={
        <>
          {kind !== "unsupported" && (
            <button className="btn btn-outline" onClick={onRetry}>
              <Mic className="size-4" /> Try again
            </button>
          )}
          <button className="btn" onClick={onType}>
            Type instead
          </button>
        </>
      }
    />
  );
}

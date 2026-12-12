import { ERROR_MARKER, type StyleId } from "./styles";

async function readError(res: Response) {
  try {
    const j = await res.json();
    return j?.error || `Request failed (${res.status}).`;
  } catch {
    return `Request failed (${res.status}).`;
  }
}

/** Uploads a recording and streams transcript deltas. Resolves with the final transcript. */
export async function transcribeAudio(
  blob: Blob,
  onDelta: (text: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
  const form = new FormData();
  form.append("file", new File([blob], `recording.${ext}`, { type: blob.type || "audio/webm" }));
  const res = await fetch("/api/transcribe", { method: "POST", body: form, ...(signal ? { signal } : {}) });
  if (!res.ok || !res.body) throw new Error(await readError(res));

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  let text = "";
  let final: string | null = null;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const events = buf.split(/\r?\n\r?\n/);
    buf = events.pop() ?? "";
    for (const ev of events) {
      for (const line of ev.split(/\r?\n/)) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (!data || data === "[DONE]") continue;
        try {
          const j = JSON.parse(data);
          if (j.type === "transcript.text.delta" && j.delta) {
            text += j.delta;
            onDelta(text);
          } else if (j.type === "transcript.text.done") {
            final = j.text ?? text;
          } else if (j.error || j.type === "error") {
            throw new Error(j.error?.message || j.message || "Transcription failed.");
          } else if (typeof j.text === "string" && !j.type) {
            final = j.text;
          }
        } catch (e) {
          if (e instanceof SyntaxError) continue;
          throw e;
        }
      }
    }
  }
  const out = (final ?? text).trim();
  if (final === null) throw new Error("Transcription ended before it finished. Please retry.");
  return out;
}

/** Streams the polished text. Throws on server-reported errors. */
export async function polishText(
  text: string,
  style: StyleId,
  onDelta: (text: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetch("/api/polish", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, style }),
    ...(signal ? { signal } : {}),
  });
  if (!res.ok || !res.body) throw new Error(await readError(res));
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let out = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    out += dec.decode(value, { stream: true });
    const i = out.indexOf(ERROR_MARKER);
    if (i >= 0) throw new Error(out.slice(i + ERROR_MARKER.length) || "Generation failed.");
    onDelta(out);
  }
  if (!out.trim()) throw new Error("The assistant returned no text. Try again.");
  return out.trim();
}

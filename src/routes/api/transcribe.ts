import { createFileRoute } from "@tanstack/react-router";
import { GATEWAY_URL, MAX_AUDIO_BYTES, TRANSCRIBE_MODEL, jsonError } from "@/server/ai-gateway";

export const Route = createFileRoute("/api/transcribe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) return jsonError(503, "Transcription is not configured on the server.");

        const declared = Number(request.headers.get("content-length") ?? 0);
        if (declared > MAX_AUDIO_BYTES + 64 * 1024) {
          return jsonError(413, "Recording is too large. Keep it under 20 MB (about 20 minutes).");
        }

        let file: File | null = null;
        try {
          const form = await request.formData();
          const f = form.get("file");
          file = f instanceof File ? f : null;
        } catch {
          return jsonError(400, "Could not read the uploaded audio.");
        }
        if (!file || !file.size) return jsonError(400, "No audio was received.");
        if (file.size > MAX_AUDIO_BYTES) return jsonError(413, "Recording is too large.");
        const baseType = file.type.split(";")[0] ?? "";
        if (!baseType.startsWith("audio/") && !baseType.startsWith("video/")) {
          return jsonError(415, "Unsupported audio format.");
        }

        const upstream = new FormData();
        upstream.append("model", TRANSCRIBE_MODEL);
        upstream.append("file", new File([file], file.name || "recording.webm", { type: baseType }));
        upstream.append("response_format", "json");
        upstream.append("stream", "true");

        try {
          const res = await fetch(`${GATEWAY_URL}/v1/audio/transcriptions`, {
            method: "POST",
            headers: { Authorization: `Bearer ${apiKey}` },
            body: upstream,
            signal: request.signal,
          });
          if (!res.ok) {
            let msg = `Transcription failed (${res.status}).`;
            try {
              const body = await res.json();
              msg = body?.error?.message || body?.message || msg;
            } catch {}
            if (res.status === 402) msg = "AI credits are used up. Add credits to keep transcribing.";
            if (res.status === 429) msg = "Too many requests right now. Wait a moment and retry.";
            return jsonError(res.status, msg);
          }
          return new Response(res.body, {
            status: 200,
            headers: { "Content-Type": res.headers.get("content-type") ?? "text/event-stream" },
          });
        } catch (e) {
          if (request.signal.aborted) return new Response(null, { status: 499 });
          return jsonError(502, "Could not reach the transcription service.");
        }
      },
    },
  },
});

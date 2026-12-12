// Server-only helpers for Lovable AI Gateway. Never import from browser code paths
// other than server route handlers.
export const GATEWAY_URL = "https://ai.gateway.lovable.dev";
export const TRANSCRIBE_MODEL = "openai/gpt-transcribe";
export const POLISH_MODEL = "openai/gpt-6-astra";
export const MAX_AUDIO_BYTES = 20 * 1024 * 1024;
export const MAX_TEXT_CHARS = 20_000;

const RUN_ID = "X-Lovable-AIG-Run-ID";

export function createRunIdFetch(initialRunId?: string | null) {
  let runId = initialRunId?.trim() || undefined;
  return {
    getRunId: () => runId,
    fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      if (runId && !headers.has(RUN_ID)) headers.set(RUN_ID, runId);
      const res = await fetch(input, { ...init, headers });
      runId ??= res.headers.get(RUN_ID)?.trim() || undefined;
      return res;
    },
  };
}

export function jsonError(status: number, message: string) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

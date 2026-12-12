import { createFileRoute } from "@tanstack/react-router";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";
import { z } from "zod";
import {
  GATEWAY_URL,
  MAX_TEXT_CHARS,
  POLISH_MODEL,
  createRunIdFetch,
  jsonError,
} from "@/server/ai-gateway";
import { ERROR_MARKER, STYLE_PROMPTS, type StyleId } from "@/lib/styles";

const Body = z.object({
  text: z.string().trim().min(1).max(MAX_TEXT_CHARS),
  style: z.enum(["professional", "casual", "concise", "email"]),
});

const BASE = `You rewrite dictated speech into clean writing.
Rules:
- Preserve the speaker's meaning, intent, facts, names, numbers, dates and technical terms exactly.
- Never invent details, greetings, names, deadlines or commitments that were not spoken.
- Remove filler words, false starts, repetitions and verbal self-corrections (keep the corrected version).
- Fix grammar, punctuation and paragraphing.
- Output only the rewritten text. No preamble, no quotes, no commentary, no markdown headings.`;



export const Route = createFileRoute("/api/polish")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) return jsonError(503, "Writing assistant is not configured on the server.");
        let parsed;
        try {
          parsed = Body.safeParse(await request.json());
        } catch {
          return jsonError(400, "Invalid request.");
        }
        if (!parsed.success) return jsonError(400, "Text is empty or too long (max 20,000 characters).");
        const { text, style } = parsed.data;

        const runIdFetch = createRunIdFetch(request.headers.get("X-Lovable-AIG-Run-ID"));
        const provider = createOpenAI({
          baseURL: `${GATEWAY_URL}/v1`,
          apiKey,
          headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
          fetch: runIdFetch.fetch,
        });

        const result = streamText({
          model: provider.responses(POLISH_MODEL),
          instructions: `${BASE}\n\nStyle: ${STYLE_PROMPTS[style as StyleId]}`,
          messages: [{ role: "user", content: `Transcript:\n"""\n${text}\n"""` }],
          abortSignal: request.signal,
          providerOptions: {
            openai: {
              store: false,
              forceReasoning: true,
              reasoningEffort: "low",
              reasoningSummary: "auto",
              include: ["reasoning.encrypted_content"],
            },
          },
        });

        const enc = new TextEncoder();
        const stream = new ReadableStream({
          async start(controller) {
            try {
              for await (const part of result.fullStream) {
                if (part.type === "text-delta") controller.enqueue(enc.encode(part.text));
                else if (part.type === "error") {
                  const err = part.error as { statusCode?: number; message?: string };
                  let msg = err?.message || "The writing assistant failed.";
                  if (err?.statusCode === 402) msg = "AI credits are used up. Add credits to continue.";
                  if (err?.statusCode === 429) msg = "Too many requests. Wait a moment and retry.";
                  controller.enqueue(enc.encode(ERROR_MARKER + msg));
                }
              }
            } catch (e) {
              if (!request.signal.aborted) {
                controller.enqueue(enc.encode(ERROR_MARKER + ((e as Error)?.message || "Generation failed.")));
              }
            } finally {
              controller.close();
            }
          },
        });
        return new Response(stream, {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
        });
      },
    },
  },
});

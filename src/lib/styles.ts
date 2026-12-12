export type StyleId = "professional" | "casual" | "concise" | "email";

export const STYLES: { id: StyleId; label: string; hint: string }[] = [
  { id: "professional", label: "Professional", hint: "Clear, workplace-ready language" },
  { id: "casual", label: "Casual", hint: "Natural and conversational" },
  { id: "concise", label: "Concise", hint: "Tight, no repetition" },
  { id: "email", label: "Email", hint: "Structured email with subject" },
];

export const STYLE_PROMPTS: Record<StyleId, string> = {
  professional:
    "Professional. Polished, confident workplace tone. Clear sentences, no slang. Keep length similar to the original.",
  casual:
    "Casual. Friendly, natural and conversational, like a message to a colleague you know well. Contractions are fine.",
  concise:
    "Concise. Remove redundancy and padding, keep every important point. Use short sentences or a short bullet list if the content is a list.",
  email:
    "Email. Format as an email: first line 'Subject: ...' summarizing the content, a blank line, a greeting (use a name only if one was spoken, otherwise 'Hi,'), body paragraphs, and a brief sign-off without inventing a sender name.",
};

export function wordCount(s: string) {
  const t = s.trim();
  return t ? t.split(/\s+/).length : 0;
}

export const SAMPLE_TRANSCRIPT =
  "so um I wanted to give a quick update on the launch, basically the onboarding flow is done, uh the design review is on Thursday at 3 and I think we, actually no, we definitely need the copy from marketing before then. Also the analytics events are like mostly wired up, maybe two left. Can someone from the data team take a look this week?";
export const ERROR_MARKER = "\u0000ERR:";

<div align="center">

# Orpheus

**Speak naturally. Get polished writing.**

Orpheus turns rambling, self-correcting speech into clear emails, notes and messages, without changing what you meant.

[**Live demo →**](https://orpheus-flow.lovable.app)

![TanStack Start](https://img.shields.io/badge/TanStack_Start-1.168-ef4444?style=flat-square)
![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)
![Built with Lovable](https://img.shields.io/badge/Built_with-Lovable-ff5a36?style=flat-square)

</div>

---

## Table of contents

- [What it does](#what-it-does)
- [Demo example](#demo-example)
- [Features](#features)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [API reference](#api-reference)
- [Writing styles](#writing-styles)
- [Privacy and data handling](#privacy-and-data-handling)
- [Limits](#limits)
- [Accessibility](#accessibility)
- [Testing](#testing)
- [Deployment](#deployment)
- [Working with Lovable](#working-with-lovable)
- [Troubleshooting](#troubleshooting)
- [Roadmap ideas](#roadmap-ideas)
- [Contributing](#contributing)
- [License](#license)

---

## What it does

Most of us think out loud. We circle back, correct ourselves and say "um" while the real point arrives. Typing forces you to edit before you've finished the thought.

Orpheus lets you **speak first and edit never**:

1. **Speak.** Press the mic and talk the way you think. Pause, backtrack, correct yourself mid-sentence.
2. **Choose a voice.** Professional, Casual, Concise, or a ready-to-send Email. Switch any time.
3. **Move on.** Compare the result with what you said, tweak a word, then copy or download it.

Who it's for:

| Audience | Use case |
| --- | --- |
| Developers | Dictate prompts, commit notes and docs while the idea is still warm |
| Students | Talk through a lecture and keep notes that read like you meant them |
| Professionals | Turn a thirty-second ramble into an email you'd actually send |
| Creators | Catch ideas out loud on a walk and come back to a clean draft |

## Demo example

**You said:**

> okay so um the design review, it's thursday at three — actually no, friday, sorry — and uh we really need the final copy from marketing before then, otherwise we're kind of stuck

**Orpheus wrote (Professional):**

> The design review is on Friday at 3 p.m. We need the final copy from marketing before then, or the review can't go ahead.

**Orpheus wrote (Email):**

> Hi team,
>
> The design review is now on Friday at 3 p.m. Could marketing share the final copy before then? We can't proceed without it.
>
> Thanks,

The verbal self-correction ("thursday… actually no, friday") is resolved to the corrected version, and nothing is invented.

## Features

- **Voice capture in the browser.** Uses `MediaRecorder` with automatic MIME-type fallback (`webm/opus` → `webm` → `mp4` → `ogg/opus`), echo cancellation and noise suppression.
- **Live waveform** driven by a Web Audio `AnalyserNode` while you record.
- **Streaming transcription.** Transcript text appears token by token as the server streams it back.
- **Streaming rewrite.** The polished text streams in as it is generated.
- **Four writing styles.** Professional, Casual, Concise and Email, switchable and re-runnable on the same transcript.
- **Faithful rewriting.** The system prompt forbids inventing names, deadlines, greetings or commitments, and keeps numbers, dates and technical terms exact.
- **Editable transcript** with one-click revert to the original.
- **Side-by-side comparison** of the original transcript and the polished output.
- **Copy and download.** Copy to clipboard (with a legacy `execCommand` fallback) or download as `.txt`.
- **Other input paths.** Load a sample transcript, or type instead of speaking.
- **Local history.** The last 20 drafts are stored in the browser only, can be reopened, deleted, or switched off entirely.
- **Keyboard shortcut.** Press `Space` to start and stop recording when focus isn't in a text field or button.
- **Cancel and retry.** Abort in-flight transcription or rewriting, and retry a failed transcription from the last recording.
- **Light and dark theme** with no flash of the wrong theme on load.
- **Smooth scrolling and reveal animations** (Lenis) on the marketing pages.
- **Friendly error handling** for credits exhausted (402), rate limiting (429), oversized audio, unsupported formats and missing microphone permission.
- **Unsaved-work guard.** The browser warns before you leave mid-recording, mid-request, or with unsaved text when history saving is off.

## How it works

```mermaid
sequenceDiagram
    autonumber
    participant U as User (browser)
    participant R as use-recorder hook
    participant T as POST /api/transcribe
    participant P as POST /api/polish
    participant G as Lovable AI Gateway

    U->>R: Press mic / Space
    R-->>U: Live waveform + timer
    U->>R: Stop
    R->>T: multipart audio blob
    T->>G: /v1/audio/transcriptions (stream)
    G-->>T: SSE transcript deltas
    T-->>U: SSE passthrough, text appears live
    U->>U: Review / edit transcript, pick style
    U->>P: { text, style }
    P->>G: Responses API via Vercel AI SDK (streamText)
    G-->>P: token stream
    P-->>U: plain-text stream
    U->>U: Copy / download / save to local history
```

**Key design decisions** (also recorded in [`AGENTS.md`](./AGENTS.md)):

- All AI calls live **only in server routes** under `src/routes/api/`. The API key never reaches the browser.
- Model IDs are centralised in `src/server/ai-gateway.ts`, so providers can be swapped in one place.
- Writing-style definitions and prompts live in `src/lib/styles.ts`, a single source of truth shared by the UI and the server.
- Recent work is stored as text in `localStorage` only. **Audio is never persisted.** There are no accounts.
- Theme is a `.dark` class on `<html>`, set before first paint by an inline script in `__root.tsx`.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | [TanStack Start](https://tanstack.com/start) (SSR, file-based routing, server routes) |
| UI | React 19, TypeScript (strict), Tailwind CSS 4, Radix UI primitives, shadcn/ui-style components, `lucide-react` icons |
| Fonts | Fraunces (display), Geist (sans), Geist Mono, via Google Fonts |
| Data and state | TanStack Query, React Hook Form, Zod |
| AI | [Vercel AI SDK](https://ai-sdk.dev) (`ai`, `@ai-sdk/openai`) through the Lovable AI Gateway |
| Motion | Lenis smooth scroll, CSS reveal animations |
| Build | Vite 8, Nitro (defaults to the Cloudflare target through `@lovable.dev/vite-tanstack-config`) |
| Quality | ESLint 9, Prettier 3, Vitest 4, Testing Library, jsdom |
| Package manager | Bun lockfile included (`bun.lock`); npm also works |

## Project structure

```
.
├── public/                     # favicon, robots.txt
├── src/
│   ├── components/
│   │   ├── ui/                 # shadcn/ui-style primitives (button, dialog, tabs, ...)
│   │   ├── site/
│   │   │   ├── SiteChrome.tsx  # shared SiteHeader / SiteFooter for marketing pages
│   │   │   └── ThemeToggle.tsx # light/dark toggle (localStorage "orpheus.theme")
│   │   └── Waveform.tsx        # live audio visualiser
│   ├── hooks/
│   │   ├── use-recorder.ts     # MediaRecorder + AnalyserNode wrapper, 15 min cap
│   │   ├── use-smooth-scroll.ts# Lenis + .reveal scroll animations
│   │   └── use-mobile.tsx
│   ├── lib/
│   │   ├── api.ts              # client: transcribeAudio() and polishText() streaming helpers
│   │   ├── styles.ts           # style ids, labels, prompts, sample transcript, error marker
│   │   ├── error-capture.ts    # preserves error stacks swallowed by h3
│   │   ├── error-page.ts       # fallback 500 HTML
│   │   ├── lovable-error-reporting.ts
│   │   └── utils.ts
│   ├── routes/
│   │   ├── __root.tsx          # app shell, head tags, theme bootstrap, 404/error UI
│   │   ├── index.tsx           # /          landing page
│   │   ├── about.tsx           # /about     principles
│   │   ├── try.tsx             # /try       the recorder and editor
│   │   ├── history.tsx         # /history   saved drafts (local)
│   │   ├── app.tsx             # /app       301 → /try (legacy path)
│   │   └── api/
│   │       ├── transcribe.ts   # POST /api/transcribe
│   │       └── polish.ts       # POST /api/polish
│   ├── server/
│   │   └── ai-gateway.ts       # gateway URL, model IDs, limits, helpers (server only)
│   ├── test/                   # Vitest setup + routing test
│   ├── router.tsx              # router factory, one QueryClient per request
│   ├── routeTree.gen.ts        # AUTO-GENERATED, do not edit
│   ├── server.ts               # SSR entry wrapper with error normalisation
│   ├── start.ts                # request middleware (error + CSRF)
│   └── styles.css              # Tailwind 4 theme tokens and component classes
├── AGENTS.md                   # architecture notes and Lovable rules
├── components.json             # shadcn/ui config
├── vite.config.ts
├── vitest.config.ts
├── tsconfig.json
└── package.json
```

## Getting started

### Prerequisites

- **Node.js** 20 or newer (22 recommended), or **Bun**
- A modern browser with microphone access (`getUserMedia` and `MediaRecorder` support)
- A `LOVABLE_API_KEY` for transcription and rewriting (see [Configuration](#configuration))

### Install and run

```bash
git clone https://github.com/santhoshsharrma/<orpheus-flow>.git
cd orpheus-flow

# with npm
npm install
# or with Bun
bun install

# provide your key to the server process (see Configuration)
export LOVABLE_API_KEY="your-key-here"

npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`), go to **/try**, allow the microphone and start talking.

> Microphone access requires a secure context. `localhost` is fine; any other host needs HTTPS.

### Production build

```bash
npm run build
npm run preview
```

## Configuration

| Variable | Required | Where | Purpose |
| --- | --- | --- | --- |
| `LOVABLE_API_KEY` | Yes, for AI features | **Server only** | Authenticates calls to the Lovable AI Gateway |

Notes:

- The key is read with `process.env["LOVABLE_API_KEY"]` inside the server routes only. **Never expose it in browser code** and never commit it.
- If the variable is missing, `/api/transcribe` and `/api/polish` return `503` with a "not configured on the server" message. The rest of the site still works, and the sample transcript and typing paths still load.
- When the project is hosted on Lovable, the key is managed for you through Lovable's secrets.
- **Self-hosting without Lovable.** The gateway URL and model IDs are constants in [`src/server/ai-gateway.ts`](./src/server/ai-gateway.ts):

  ```ts
  export const GATEWAY_URL = "https://ai.gateway.lovable.dev";
  export const TRANSCRIBE_MODEL = "openai/gpt-transcribe";
  export const POLISH_MODEL = "openai/gpt-6-astra";
  export const MAX_AUDIO_BYTES = 20 * 1024 * 1024;
  export const MAX_TEXT_CHARS = 20_000;
  ```

  To use a different provider, point `GATEWAY_URL` at an OpenAI-compatible endpoint and change the model IDs. The two route files in `src/routes/api/` are the only places that talk to the provider.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Production build |
| `npm run build:dev` | Build in development mode |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm run format` | Format the repo with Prettier |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Vitest in watch mode |

## API reference

Both endpoints are same-origin server routes. Errors are JSON: `{ "error": "message" }`.

### `POST /api/transcribe`

Upload audio and receive a streamed transcript.

- **Request:** `multipart/form-data` with a `file` field (any `audio/*` or `video/*` type, up to 20 MB)
- **Response:** `text/event-stream` passed through from the gateway. Events include `transcript.text.delta` and `transcript.text.done`.

| Status | Meaning |
| --- | --- |
| `200` | Stream started |
| `400` | Unreadable upload or no audio received |
| `413` | Recording larger than 20 MB |
| `415` | Not an audio or video content type |
| `402` | AI credits used up (passed through from the gateway) |
| `429` | Rate limited (passed through from the gateway) |
| `502` | Gateway unreachable |
| `503` | `LOVABLE_API_KEY` not configured |

```bash
curl -N -X POST http://localhost:5173/api/transcribe \
  -F "file=@recording.webm;type=audio/webm"
```

### `POST /api/polish`

Rewrite a transcript in a chosen style. The response is a plain-text stream.

- **Request:** `application/json`

  ```json
  { "text": "so um the review is thursday, actually friday", "style": "professional" }
  ```

  `text` is trimmed, 1 to 20,000 characters. `style` is one of `professional`, `casual`, `concise`, `email`.

- **Response:** `text/plain; charset=utf-8`, streamed, with `Cache-Control: no-store`. If something fails *after* the stream has started, the server appends an in-band marker (`\u0000ERR:` followed by the message) that the client detects and surfaces as an error.

| Status | Meaning |
| --- | --- |
| `200` | Stream started |
| `400` | Invalid JSON, empty text, text over 20,000 characters, or unknown style |
| `503` | `LOVABLE_API_KEY` not configured |

```bash
curl -N -X POST http://localhost:5173/api/polish \
  -H "Content-Type: application/json" \
  -d '{"text":"so um the review is thursday, actually friday","style":"concise"}'
```

## Writing styles

All styles share a base prompt that preserves meaning, facts, names, numbers, dates and technical terms; never invents details; removes fillers, false starts, repetitions and self-corrections (keeping the corrected version); fixes grammar and paragraphing; and outputs only the rewritten text.

| Style | Behaviour |
| --- | --- |
| **Professional** | Polished, confident workplace tone. No slang. Length similar to the original. |
| **Casual** | Friendly and conversational, like a message to a colleague. Contractions allowed. |
| **Concise** | Strips redundancy and padding, keeps every important point. Short sentences or a short bullet list for lists. |
| **Email** | `Subject:` line, blank line, greeting (a name only if one was spoken, otherwise "Hi,"), body, brief sign-off with no invented sender. |

To add a style, extend `StyleId`, `STYLES` and `STYLE_PROMPTS` in `src/lib/styles.ts`, then add the new id to the `z.enum([...])` in `src/routes/api/polish.ts`.

## Privacy and data handling

- **No accounts and no database.** Orpheus stores nothing about you on a server.
- **Audio is not stored by Orpheus.** The recording is held in memory in your browser and sent to the server route, which forwards it to the AI gateway for transcription. The app code writes no audio to disk or storage.
- **Drafts stay in your browser.** The last 20 polished drafts are kept in `localStorage`. You can turn this off in the Settings panel (which also deletes the saved list), delete entries, or clear all.
- **Third-party processing.** Audio and text are processed by the AI gateway and its model provider to do the transcription and rewriting. If you deploy your own copy, review that provider's data policy for your use case.

Browser storage keys:

| Key | Storage | Purpose |
| --- | --- | --- |
| `voicepolish.history.v1` | `localStorage` | Saved drafts (max 20) |
| `voicepolish.save.v1` | `localStorage` | Whether history saving is on |
| `orpheus.theme` | `localStorage` | `light` / `dark` |
| `voicepolish.open` | `sessionStorage` | Which history entry to open in `/try` |

## Limits

| Limit | Value | Enforced in |
| --- | --- | --- |
| Max recording length | 15 minutes (auto-stops) | `use-recorder.ts` |
| Max upload size | 20 MB (about 20 minutes) | `/api/transcribe` |
| Max text to rewrite | 20,000 characters | `/api/polish` |
| Saved drafts | 20 | `try.tsx` |

## Accessibility

- Live-region announcements for recording, transcribing, copying and polishing state changes
- Labelled controls (`aria-label`) on icon buttons, `radiogroup` for style selection, `tablist` on the landing page comparison
- Full keyboard use, including `Space` to toggle recording
- Respects the system `prefers-color-scheme` when no theme has been chosen

## Testing

```bash
npm test
```

The suite runs on Vitest with jsdom and Testing Library. The current test is a routing smoke test that checks `/` resolves to a real route instead of the not-found fallback. Good next tests: the `ERROR_MARKER` stream handling in `polishText`, SSE parsing in `transcribeAudio`, and Zod validation in `/api/polish`.

## Deployment

The build is configured through `@lovable.dev/vite-tanstack-config`, which wires Nitro to a **Cloudflare** target by default.

- **Lovable (easiest):** publish from the Lovable editor and the key and hosting are handled for you. This is how the live demo runs.
- **Cloudflare Workers/Pages:** run `npm run build`, deploy the output with Wrangler, and set `LOVABLE_API_KEY` as a secret.
- **Other hosts:** change the Nitro preset in your Vite config for Node, Vercel, Netlify and so on, then set `LOVABLE_API_KEY` in the host's environment settings.

Deployment constraints noted in the repo's config:

- Don't compress response bodies in server code. Hosting compresses at the edge and double-encoding garbles output.
- Don't set `ssr.external` or `resolve.external`. The Worker has no runtime module resolution.

## Working with Lovable

This project is connected to [Lovable](https://lovable.dev), and commits pushed to the connected branch sync back into the editor. Things to know before contributing:

- **Don't rewrite published history** (force push, rebase, amend or squash pushed commits) as it rewrites history on Lovable's side.
- **Don't edit generated files.** `src/routeTree.gen.ts` is auto-generated.
- **Keep model calls on the gateway** and keep `LOVABLE_API_KEY` out of browser code and out of the repo.
- File-based routing: every `.tsx` in `src/routes/` is a route. Don't create `src/pages/` or `app/layout.tsx`.

See [`AGENTS.md`](./AGENTS.md) for the full list.

## Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| "Transcription is not configured on the server." (503) | `LOVABLE_API_KEY` isn't set in the server process. Export it and restart `npm run dev`. |
| Mic button does nothing or shows a permission message | Browser denied microphone access, no input device, or an insecure origin. Use `localhost` or HTTPS and allow the mic. |
| "Unsupported" recorder error | The browser lacks `MediaRecorder` or `getUserMedia`. Use a current Chrome, Edge, Firefox or Safari. |
| "No speech was detected" | Silent or very short clip. Speak closer to the mic and retry. |
| "AI credits are used up" (402) | The gateway account is out of credits. Top up and retry. |
| "Too many requests" (429) | Rate limited. Wait a moment and retry. |
| "Recording is too large" (413) | Recording exceeds 20 MB. Record in shorter pieces. |
| Wrong theme flashes on load | Make sure the inline theme script in `__root.tsx` hasn't been removed. |
| Route not found after adding a page | Restart the dev server so `routeTree.gen.ts` regenerates. |

## Roadmap ideas

- Additional styles (bullet notes, meeting minutes, commit message, tweet)
- Language selection and multilingual dictation
- Optional accounts with synced history
- Export to Markdown and share targets
- Expanded test coverage for streaming and API validation

## Contributing

Issues and pull requests are welcome.

1. Fork the repo and create a branch: `git checkout -b feature/my-change`
2. Make your change, then run `npm run lint` and `npm test`
3. Format with `npm run format`
4. Open a pull request describing what changed and why

## License

No license file is included in this repository yet. Add one (for example [MIT](https://choosealicense.com/licenses/mit/)) before accepting outside contributions or allowing reuse.

---

<div align="center">

Built with [Lovable](https://lovable.dev) · Powered by [TanStack Start](https://tanstack.com/start)

</div>

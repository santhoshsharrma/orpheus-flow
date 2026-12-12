<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- AI calls (transcription, rewriting) live only in server routes under src/routes/api/ with model IDs in src/server/ai-gateway.ts — keeps keys server-side and providers swappable in one place.
- Writing-style definitions and prompts live in src/lib/styles.ts — UI and server share one source of truth.
- Recent work is stored as text in browser localStorage only; audio is never persisted — no accounts yet.
- Marketing pages use SiteHeader/SiteFooter from src/components/site/SiteChrome.tsx; the recorder at /try keeps its own compact header — one shared chrome for the site.
- Smooth scrolling (Lenis) and `.reveal` scroll animations run from src/hooks/use-smooth-scroll.ts in the root — one place to tune motion.
- Theme: `.dark` class on <html>, set before paint by an inline script in __root.tsx and toggled by ThemeToggle (localStorage "orpheus.theme") — avoids a flash of the wrong theme.

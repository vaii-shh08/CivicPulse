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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Demo state (users, complaints, notifications) lives in `src/lib/civic/store.ts` backed by localStorage; pure rules are in `logic.ts`. Why: frontend prototype that keeps citizen and authority views in sync, ready to swap for an API.
- AI features are a rule-based demo in `src/lib/civic/ai.ts` and must stay labeled as not real AI. Why: brief requires clear distinction from live inference.
- Maps use MapLibre with OpenFreeMap styles (`src/components/civic/MapCanvas.tsx`, lazy-loaded via `LiveMap.tsx` behind ClientOnly); locations are real Delhi NCR lat/lng in `data.ts`. Why: keyless real map; maplibre is browser-only.
- Live air quality comes from Open-Meteo (keyless) in `src/lib/civic/air.ts`; other IoT sensors stay simulated and labeled. Why: only AQI has a free real source.

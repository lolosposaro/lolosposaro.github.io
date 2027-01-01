---
name: portfolio-visual-tester
description: Manually render portfolio v3 in a real browser via Claude-in-Chrome and check it against the design doc — not a CI check.
---

Run this after any change to the portfolio v3 Next.js app (under `app/`, `components/`, `data/`). It is invoked by hand during development, never by CI — Claude-in-Chrome drives a real, interactive browser and cannot run unattended in GitHub Actions. The separate `build-check.yml` workflow covers automated build correctness; it does not check rendering or interaction.

Spec of record: `docs/superpowers/specs/2026-12-31-portfolio-v3-design.md`.

Steps:

1. Run `npm run build` in the repo root.
2. Serve the static output locally, e.g. `npx serve out` (or `npx serve -l 3001 out` if port 3000 is taken by a dev server).
3. Load the deferred Claude-in-Chrome tools if not already loaded (`tabs_context_mcp`, `navigate`, `computer`, `read_console_messages`, `find`, `browser_batch`).
4. Open the served URL and check, at mobile (~390×844), tablet, and desktop widths:
   - No horizontal overflow or broken layout at any width.
   - The filter control ("todo" / Globant / Proyectos / Homelab) dims non-matching entries instead of removing them from the DOM.
   - The timeline spine visually tracks scroll position.
   - The theme toggle switches dark/light and the choice survives a full page reload.
   - `read_console_messages` with `onlyErrors: true` returns nothing.
5. Take a screenshot at each width.
6. Report any mismatch against the spec by section name, not just "looks wrong" — point at the exact spec line the page fails to meet.

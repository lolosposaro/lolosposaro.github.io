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
   - The timeline spine visually tracks scroll position (its computed `top` style must change as the page scrolls, not stay fixed).
   - The theme toggle switches dark/light and the choice survives a full page reload.
   - `read_console_messages` with `onlyErrors: true` returns nothing.

   **On this machine, `resize_window` cannot go below ~500–626px**, and screenshots are captured at a fixed resolution regardless of the requested resize — neither gives a true ~390px check. Use this fallback instead, with `javascript_tool`, to get a real 390px-wide rendering context that honors media queries and layout:

   ```js
   const f = document.createElement("iframe");
   f.style.cssText = "width:390px;height:844px;border:1px solid red;position:fixed;top:0;left:0;z-index:99999;background:#fff";
   f.src = location.href; // or the served URL if running from a blank tab
   document.body.appendChild(f);
   await new Promise(r => f.onload = r);
   const doc = f.contentDocument;
   ({ scrollWidth: doc.documentElement.scrollWidth, innerWidth: f.contentWindow.innerWidth })
   ```

   Then drive and inspect `f.contentWindow`/`doc` directly (click, scroll, `getComputedStyle`, `getBoundingClientRect`) the same way you would the page itself — `f.contentWindow.scrollTo(0, Y)` plus reading the spine element's computed `top` across several `Y` values is how you confirm it actually tracks scroll, not just that it renders once.
5. Take a screenshot at each width (the real desktop/tablet widths via normal screenshots; mobile via the iframe technique above, screenshotting the tab — the iframe is visible on-page).
6. Report any mismatch against the spec by section name, not just "looks wrong" — point at the exact spec line the page fails to meet.

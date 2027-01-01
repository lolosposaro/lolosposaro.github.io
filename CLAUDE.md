# lolosposaro.github.io — portfolio v3

## Stack

Next.js (App Router, static export — `output: "export"` in `next.config.ts`), React, TypeScript, Tailwind CSS v4, Motion, Vitest + React Testing Library.

## Source of truth

`public/cv/Lorenzo_Sposaro_CV.pdf` (its source, `assets/public/Lorenzo_Sposaro_CV.pdf`, still lives on `main`) is the source of truth for career dates, roles, and responsibilities. Never invent a date, client, or bullet point — if it's not in the CV and not confirmed by Lorenzo, it's a `TODO:` in `data/timeline.ts` and a ticket in `docs/superpowers/backlog.md`, not a guess.

## Dev commands

- `npm run dev` — dev server at `http://localhost:3000`
- `npm test` — Vitest
- `npm run build` — static export to `out/`

## Design doc and testing

- Design of record: `docs/superpowers/specs/2026-12-31-portfolio-v3-design.md`
- Implementation plan: `docs/superpowers/plans/2026-12-31-portfolio-v3-implementation.md`
- After any change to `app/`, `components/`, or `data/`, run the `portfolio-visual-tester` agent (`.claude/agents/portfolio-visual-tester.md`) — it renders the real app in a browser via Claude-in-Chrome. `build-check.yml` CI only checks that the build compiles; it does not check rendering.

## Cutover rule

All v3 work happens on the `v3` branch. `main` (current production, deployed via GitHub Pages' legacy build from its root) is never touched until v3 is ready to replace it — at that point, `out/`'s contents get copied into `main`'s root. No GitHub Pages settings change, ever.

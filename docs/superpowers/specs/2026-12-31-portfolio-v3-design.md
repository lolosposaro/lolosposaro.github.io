# Portfolio v3 — Design

## Intent / why

Lorenzo (DevOps engineer, also carpenter and qualified welder) wants to rebuild his
personal portfolio from scratch in a new branch (`v3`), keeping `main`
(current production, deployed to GitHub Pages) untouched until v3 is ready
to replace it. The current site is a single vanilla HTML/SCSS/JS page with
a terminal/neofetch aesthetic; it works but its flat timeline doesn't
capture that he's both an infra engineer and a hands-on maker, and a
vanilla stack makes richer animation/interaction work harder to maintain
as the site grows.

The new site's core structural idea: a single vertical-scroll timeline
that mixes his Globant career history with side projects and personal
milestones (parrilla project, AWS cert, homelab, etc.), visually
inspired by https://www.santiabasolo.com/ (big confident typography,
generous whitespace, live personal details, Apple/app-like polish) —
but adapted from that reference's horizontal year-scrubber into a
vertical scroll with a live filter.

## Goals

- Single vertical-scroll timeline, chronological, mixing Globant roles
  and side projects/milestones in one line.
- Visual identity that reads as "infra + craft" (DevOps ∧ carpentry ∧
  welding) *subtly* — no literal hard-hat-and-terminal clichés.
- Apple/app-clean aesthetic: big type, whitespace, smooth scroll-linked
  micro-interactions, high legibility.
- Mobile-first — most traffic via recruiter phone taps, not desktop.
- All career facts sourced from `assets/public/Lorenzo_Sposaro_CV.pdf`
  (the repo's source of truth) — nothing about dates/roles is invented.
- Every Globant entry exposes: client, team, role, and real
  responsibilities (not just tag clouds) — recruiters who don't
  recognize a logo can still read or Ctrl+F the tech name.
- Repo links where they exist (rodada, hace-tu-parrilla) surfaced from
  the relevant timeline entries.
- A homelab block highlighting the tech he actually likes running.
- Technical source of truth (architecture, decisions, backlog, tickets)
  lives in the repo; at most a lightweight index/template for an
  external Obsidian vault, never duplicated detail.
- A dedicated testing agent defined in this repo that renders the real
  app in a real browser (not just headless) on every relevant change.

## Non-goals

- Not rebuilding rodada or hace-tu-parrilla — they're separate
  repos/GitHub Pages sites, only linked from here.
- Not a CMS / not editable by non-developers — content stays in code,
  same spirit as today.
- Not multi-language (current site is English-only copy; v3 keeps that
  scope unless Lorenzo says otherwise later).
- Not solving AI-portrait image generation in this round — prompts get
  prepared, generation is a follow-up once a reference photo exists.

## Anti-goals (would make this a failure even if it "works")

- A timeline so dense with cards that a recruiter gives up scrolling —
  the whole point of the redesign is clarity over the current site's
  flat list.
- DevOps/carpentry crossover rendered as a gimmick (hard-hat emoji next
  to kubectl, etc.) instead of sober/integrated.
- An interactive toy that's unreadable or broken on an actual phone —
  reference site's polish must survive at 375–430px width, not just on
  a laptop.
- A stack upgrade that *reduces* deployability — it must still build to
  static files GitHub Pages can serve with no server-side runtime.

## Constraints

- Must deploy to GitHub Pages (user page, root domain
  `lolosposaro.github.io`) — static output only, no Node server at
  runtime.
- Must not touch `main` until v3 is ready to replace it.
- Lorenzo is away from his main computer during this planning phase —
  content that only lives on his other machine (homelab specifics,
  carpentry/welding project photos, reference photo for AI portraits)
  is tracked as open backlog items, not guessed.

## Approaches considered

### Stack

1. **Vanilla HTML/CSS/JS, no build** (current approach) — zero new
   tooling, but scroll-linked filter state + componentized timeline
   cards get repetitive/brittle by hand as the content grows.
2. **Astro** — static output, component reuse, smaller JS footprint
   than a full SPA framework. Good fit generally, but not what Lorenzo
   asked for.
3. **Next.js + React, static export** (`output: "export"`) — **chosen**.
   Lorenzo asked for this directly, conditioned on GitHub Pages
   compatibility, which `next build` with static export satisfies
   (produces plain HTML/CSS/JS in `out/`, no server runtime, no
   `basePath` needed since this is a root user/org Pages site, not a
   project subpath).
4. Next.js with a Node server (SSR) — rejected, incompatible with
   GitHub Pages' static-only hosting.

### Timeline interaction

1. **Chapters/eras** — full-bleed sections with giant era labels
   (closest visual match to the reference's big-type language).
2. **Dual rail with sticky "G" badge** — best for fast recruiter
   scanning of "what did he do at which client."
3. **Spine with live filter** — **chosen by Lorenzo**. A thin vertical
   spine tracks scroll position; a filter control ("Viendo: todo /
   Globant / Proyectos / Homelab", directly adapted from the
   reference's own "Viendo: todo" dropdown but vertical instead of
   horizontal) dims non-matching entries in place rather than removing
   them, so scroll position never jumps.

### Oportun sub-roles

The CV lists three distinct Oportun sub-roles between Sep 2021–Mar 2023
(Data & Decisions, Tools, DataOps) that the current site fuses into one
block. **Chosen: keep them as three sub-entries nested under one Oportun
period** — more faithful to the CV (source of truth) without bloating
the top-level timeline, since they're visually grouped under a single
Oportun header.

## Decided

- **Stack**: Next.js (App Router) + React + TypeScript, static export
  for GitHub Pages.
- **Styling**: Tailwind CSS. My call — it's the default, single-
  dependency pairing for Next.js and gives a consistent type/spacing
  scale across hero/timeline/about without hand-rolled design tokens.
  Open to plain CSS Modules instead if Lorenzo prefers fewer
  dependencies; flagging it rather than deciding silently.
- **Animation**: Motion (prev. Framer Motion) for scroll-linked
  micro-interactions (spine progress, card reveal, filter
  dim/undim), CSS for anything that doesn't need JS (hover states,
  simple transitions). One widely-used animation library, not a
  custom scroll-engine.
- **Branch**: `v3`, cut from current `main`. (Lorenzo's own call — `v2`
  was avoided since a stale abandoned branch, `revamp`, already has a
  commit literally titled "big change v2"; using `v3` sidesteps any
  confusion even though that branch was never merged.)
- **Deploy** (corrected after verifying against the live repo — GitHub
  Pages is configured as `legacy` build from `main`/root, and
  `origin/gh-pages` is a dead branch last touched 2021-09-12 with an
  unrelated Vite bundle, *not* today's deploy target as originally
  assumed): **no change to the repo's Pages settings, ever.** `v3`
  holds the Next.js source; `next build` produces `out/`. At cutover —
  when v3 is ready to replace production — `out/`'s contents get
  copied into `main`'s root (replacing the current hand-written
  `index.html`/`assets/`), same "legacy build from main root" mechanism
  as today, just generated instead of hand-written. This trivially
  satisfies "don't touch `main` until ready," since nothing is written
  to `main` before cutover, and needs zero GitHub Pages settings
  changes at any point. The Dockerfile/nginx self-host path gets
  updated to serve `out/` instead of the repo root.
- **CI during development**: a GitHub Actions check on `v3` runs
  `next build` on every push/PR (build-correctness gate, no new
  dependency — plain `next build` already planned). This is separate
  from the testing agent below and doesn't replace it.
- **Public preview during development**: none — see Resolved structural
  questions below.
- **Dark/light**: manual toggle (not auto-only), defaults to **dark**
  (Lorenzo's preference), choice persists in `localStorage`. Light mode
  stays available via the toggle.
- **Oportun**: three sub-entries nested under one period (see above).
- **Content source of truth**: CV stays the canonical source for dates/
  roles/responsibilities; anything not in the CV (homelab, carpentry/
  welding, exact AWS course) is tracked as an open content item, filled
  in by Lorenzo, never invented.
- **AI portraits**: out of scope for this round. Backlog item: prepare
  a consistent prompt set (DevOps + workshop/craft undertones, sober,
  non-costume) once Lorenzo supplies a reference photo.

## Resolved structural questions

1. **Skills & Contact sections**: Contact stays a standalone section.
   Skills does **not** get a standalone grid — it's absorbed into each
   timeline entry's tags (already planned), since a separate skills
   grid would be redundant with tag-per-entry.
2. **Public preview during development**: no public preview host.
   Development is checked via local build + the testing agent's
   in-browser screenshots; nothing auto-deploys anywhere until the
   `main` cutover.
3. **Filter taxonomy**: personal milestones (certs, etc.) fold into the
   "Proyectos" bucket rather than getting a 4th category — filter stays
   "todo / Globant / Proyectos / Homelab."

## Open content items (blocking full copy, not blocking structure/build)

1. Homelab: actual hardware/services running, to fill that timeline
   block.
2. Carpentry/welding: concrete projects to show, if any exist beyond
   the parrilla configurator overlap, or whether it stays an identity
   trait with no dedicated project yet.
3. AWS course: confirm whether "AWS course" refers to the Solutions
   Architect cert already in the CV (Oct–Nov 2021) or something else.
4. Reference photo + sign-off on AI-portrait prompt direction.

## What's left to the builder

- Exact Tailwind design tokens (color scale, type scale) — pick
  something legible and Apple-clean-adjacent, consistent across light/
  dark.
- Component boundaries within Next.js (e.g., `TimelineEntry`,
  `GlobantBadge`, `FilterControl`, `HeroLiveStats`) — implementer's
  call, not load-bearing for the spec.
- Exact GitHub Action YAML for the `next build` CI check.

## Testing agent (to define in `.claude/agents/`)

Clarified after builder check: Claude-in-Chrome drives the user's real,
interactive Chrome session — it cannot run unattended in GitHub Actions.
So this agent is a **manual, in-session agent**, invoked by hand (or by
Claude proactively) after edits during development — not a CI gate. The
separate `next build` CI check above covers automated build-correctness;
it does not do visual/interaction checking. The agent:

- Runs `next build` (headless correctness: type errors, build failures).
- Starts the static output locally (`npx serve out` or equivalent).
- Uses the already-available Claude-in-Chrome tools (no new
  dependency — Playwright/Puppeteer not needed) to open the page at
  mobile (≈390×844), tablet, and desktop widths, screenshot each, and
  check: timeline filter actually dims/undims, spine tracks scroll,
  nav doesn't break, no console errors.
- Flags anything that doesn't match this design doc or looks visually
  broken, before the change is considered done.

## CLAUDE.md / backlog skeleton (structure only, to be written once this doc is approved)

- `CLAUDE.md`: stack summary, "CV is source of truth" rule, how to run
  dev/build/deploy, pointer to this spec and to the testing agent.
- Backlog: tracked as GitHub issues or a `docs/superpowers/backlog.md`
  (Lorenzo's preference, not yet asked) with the four open content
  items above as the first tickets, plus implementation tickets derived
  from "what's left to the builder" once this doc is approved.

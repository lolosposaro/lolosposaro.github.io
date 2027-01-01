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

## Addendum (2027-01-01): visual richness pass

After seeing the v3 implementation running, Lorenzo pushed back: too
minimal, wants it closer to santiabasolo.com's density — real images,
company logos, and real scroll-driven motion, not the hairline/mono
restraint the first pass took from lifeline.evilrabbit.com. This
addendum amends (does not replace) the sections above; the spine,
filter, dark-default theme, and data model stand as designed.

### What changes

- **Company logos** on every Globant-era entry (British Airways, LaLiga,
  Oportun, LeaseLock, Millicom, Rockwell Automation), next to the
  existing category dot — not replacing it.
- **Project images** on entries that have one: a real screenshot of
  `hace-tu-parrilla` and of `rodada` (both captured live from their
  deployed GitHub Pages sites), and a schematic placeholder diagram for
  Homelab (explicitly generic — real services are still an open backlog
  item, so the diagram has no invented service names).
- **Scroll-triggered reveal**: each entry animates in (fade + slight
  slide, staggered across its title/body/media) as it enters the
  viewport, via Motion's `whileInView`, instead of being statically
  visible. This was deliberately avoided in the first pass as the most
  common generic-AI-design tell; Lorenzo's explicit ask for "que se
  vaya moviendo todo" overrides that default here.
- **Parallax on images**: entries with an image get a subtle
  scroll-linked parallax (the image translates slightly slower/faster
  than the scroll, via `useScroll`+`useTransform` against each image's
  own container) — Lorenzo's own addition on top of the reveal.

### Approaches considered (structural mechanic)

1. **Keep the vertical spine, add density/motion/images on top**
   (chosen) — the spine, filter, and data model Lorenzo already approved
   stay; this only changes what an entry looks like and how it
   animates.
2. Switch to a literal horizontal year-scrubber like santiabasolo.com —
   rejected: re-opens the already-approved navigation mechanic for a
   request that was about density and motion, not navigation.

### Logo sourcing (decided after testing in-browser)

Lorenzo approved Clearbit's Logo API, but it's dead (`logo.clearbit.com`
no longer resolves — confirmed via direct request). Substituted:
Google's favicon service (`https://www.google.com/s2/favicons?domain=…&sz=128`)
for the 4 companies where it returns a real logo at decent resolution
(British Airways, LaLiga, Oportun, LeaseLock, all confirmed visually);
for the 2 where that service only has a 16×16 favicon blown up
illegibly (Millicom, Rockwell Automation), used their Wikipedia infobox
logos instead, saved as local files
(`public/img/logos/millicom.png`, `public/img/logos/rockwell.png`).
The four good ones stay hotlinked to Google's service rather than saved
locally, trading a small amount of reliability for zero maintenance —
acceptable for a personal-portfolio logo strip, not for anything
load-bearing.

### Open (still pending, unrelated to this addendum)

- Instagram photos for the AI-portrait backlog item: Lorenzo offered his
  Instagram profile; agreed instead that he'll share the actual photos
  directly rather than have the agent browse a personal account.
- One sentence from Lorenzo's feedback ("después yo puedo crear alguna
  comunidad de última sobre ejemplos de lo que está hablando en eso")
  wasn't understood and is still unclarified — flagged to him, not
  acted on.

## Addendum (2027-01-02): kevjsx.in-style rebuild

Lorenzo picked a concrete reference after rejecting two others: https://kevjsx.in/
("Binit Design"). This amends the visual-richness addendum above — same spine/
filter/data model, much more visual, much less default-visible text.

### What changes

- **Intro screen**: "Enter with sound / Enter without" pattern, no audio
  implemented at all (the "without" path is the only path — the sound button
  is present for the reference's affordance but is a no-op / not built).
  Copy frames it as "this is my CV."
- **Hero "tech" object** replacing kevjsx's mossy-crystal floating rock:
  a floating technical object (server rack / terminal block / circuit
  board — implementer's call, not a literal hard-hat-and-kubectl cliché)
  that reacts subtly to scroll, same spot in the flow as the reference's.
- **Voxel bust**: a voxelized 3D portrait of Lorenzo (small cube/particle
  style, like kevjsx's, not photorealistic), built with Three.js from a
  reference photo, rotating as the user scrolls through that chapter.
  Reference photos (captured from Lorenzo's Google Photos, with his
  photo-by-photo sign-off) live in the session's scratchpad, not the
  repo, until a final one is confirmed and processed.
- **Experience section redesign**: each Globant era shows its company logo
  on one side and its tech stack on the other, revealed/swapped as that
  era scrolls into focus (hover also triggers the same reveal). British
  Airways renders as two adjacent entries (its two distinct stints)
  rather than one, matching the CV's real structure. Dates render near
  the logo/stack pairing, not as a separate timeline row.
- **Project reel**: personal projects move out of the chronological
  experience flow into their own section below it — one colored dot per
  project; hovering a dot shows that project's screenshot + a short
  description (not the reverse — dot first, content on hover, like
  kevjsx's reel).
- **Contact section renamed** "Contact Me" (was "Contact"), and must
  show all four of: CV download, LinkedIn, email, GitHub (email and
  GitHub were implicit before; now required explicitly).
- **Palette**: "Forge" — cream (#f3efe8) light mode, warm near-black
  (#15120d) dark mode, steel-blue/ember/PCB-green accents. Dark mode
  replaces the old Terminal palette's cold pure black with the same
  warm family as the cream light mode, rather than two unrelated
  palettes bolted together.
- **Mobile parity is explicit, not implied**: Lorenzo is testing only on
  desktop right now and flagged that mobile must match — heavy
  scroll-pinned/rotation effects (the voxel bust, the hero object) get a
  deliberately simpler mobile treatment (still present, not hidden, but
  without true scroll-jacking/pinning), decided per-component during
  implementation and tested via the portfolio-visual-tester agent at a
  true ~390px width, not assumed.

### Approaches considered

1. **Add these as enhancements on the existing compact-card timeline**
   (rejected) — Lorenzo's feedback was explicitly that the card format
   itself reads too plain/textual; swapping in a logo here and an image
   there wouldn't close that gap.
2. **Full kevjsx-style rebuild of the experience + projects sections**
   (chosen) — logo/stack reveal per era, project reel separated out,
   matches the reference's actual density and motion instead of
   decorating the old structure.

### Decided

- Three.js (plus `@react-three/fiber` + `@react-three/drei` for React
  ergonomics) is a new dependency — justified by: it's the only
  reasonable way to build a rotating voxel bust, and Lorenzo already
  uses Three.js in `rodada`, so it fits his own stated toolkit rather
  than introducing something foreign.
- No sound/audio system is implemented. The entry screen's sound toggle
  is copied as a visual affordance only (matches the reference's UI);
  picking "with sound" does the same as "without."
- British Airways stays ONE timeline entry (Oct 2023–present per the
  CV — there's no second real stint, and nothing invents one). What
  Lorenzo's "poner 2 veces British" meant is pacing: its tech stack is
  large enough that the logo↔stack reveal for this one era should
  chunk across two reveal beats as you scroll/hover through it, not
  dump the whole stack at once — same underlying data, more than one
  reveal step.

### Open (unchanged from the prior addendum)

- Homelab real content, carpentry/welding projects, AWS course
  confirmation, and now the final confirmed reference photo for the
  voxel bust, remain backlog/pending-confirmation items.

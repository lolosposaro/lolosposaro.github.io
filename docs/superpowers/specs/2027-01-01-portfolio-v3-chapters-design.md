# Portfolio v3 — Chapter/Scrollytelling Rebuild

> Supersedes the chapter/section architecture and navigation model of
> `2026-12-31-portfolio-v3-design.md` and its addenda (the vertical
> timeline-with-spine structure, and the voxel bust + entry-screen
> addendum, which the entry-screen/sound-gate part of was itself later
> reversed). It does **not** replace: the CV-is-source-of-truth rule, the
> `data/timeline.ts` entry model (`TimelineEntryData`, categories,
> career/project kind), the theme toggle/no-flash mechanic, the static
> export + GitHub Pages deploy plan, or the orphaned
> `components/bust/` voxel infrastructure — all of those carry over and
> get reused, not rebuilt.

## Intent and why

Lorenzo rejected the current build as "muy básico, solo un scroll
simple." He pointed at a specific reference, https://kevjsx.in/
("Binit Design"), confirmed live in a browser during this session, and
wants its chapter-by-chapter, scroll-driven structure and density —
adapted to his own content (DevOps career history, personal projects,
carpentry/welding identity), not copied wholesale. He was explicit that
some of the reference's chapters don't fit his content and should be
dropped or reinterpreted rather than cloned.

## Goals

- Replace the flat vertical timeline with distinct, scroll-driven
  **chapters**, each occupying its own screen-height-or-more of scroll,
  matching the reference's pacing.
- Make the **voxel bust + per-era logos/stack** chapter — confirmed
  Lorenzo's favorite after seeing the reference live — the visual
  centerpiece of the career-history chapter, replacing the current
  text-heavy `ExperienceSection` list as the primary presentation (detail
  still reachable, not deleted).
- Replace the reference's literal tree-branch divider with an
  infinity/DevOps-lifecycle-loop shape; clicking it opens GitHub
  (primary) and LinkedIn; default cursor, no custom cursor.
- Rebuild the personal-projects reel (rodada, parrilla, this portfolio,
  homelab, Obsidian KB, Local AI work) using the reference's 4-step
  pinned-cycle pattern with connector-line annotations.
- Add a **placeholder** chapter for anonymized work architecture/infra
  diagrams (Mermaid/Draw.io, sourced from Obsidian later), since Lorenzo
  has no third-party-designed sites to show in a project carousel the
  way the reference does.
- Swap the current AA Forge cream palette for a vivid mint-green accent
  on cream (light) / near-black (dark), matching the reference's actual
  live colors — confirmed explicitly over keeping AA Forge.
- Everything from the existing build stays true: mobile parity, CV as
  source of truth, no invented content, real browser verification.

## Non-goals (explicitly not requested, or explicitly reversed)

- No sound, no "Enter with sound / without" gate, no entry screen at
  all — reversed by Lorenzo mid-session twice now; the hero is the first
  thing rendered.
- No custom cursor anywhere.
- No services/pricing chapter ("Start a website project", "Start a
  brand project" style CTAs) — Lorenzo is presenting a DevOps career +
  craft identity, not selling freelance services; this chapter in the
  reference doesn't fit his content and isn't requested.
- No "Fig. 05 — Entropy / Nothing blooms forever" mood interstitial —
  a narrative flourish specific to the reference's own authorial voice,
  not requested.
- No "Why Me" 4-reason marketing chapter as its own section — folded
  instead into a single optional pixel-art self-portrait detail (below).
- No FAQ accordion or WhatsApp CTA in contact — not part of how Lorenzo
  presents himself; the existing `Contact.tsx` (CV/LinkedIn/email/GitHub)
  stays, restyled to the new chapter visual language.
- No GSAP or other new animation dependency — Motion (already a
  dependency) covers every effect observed, including the pinned-step
  pattern (sticky + scroll-progress bucketed into N steps), which is a
  generalization of the `useScroll`/`useTransform` pattern already used
  throughout this codebase.

## Anti-goals

- A chapter so dense with micro-interactions it stops reading as a CV.
  The reference is a creative-agency showcase; Lorenzo's is a hiring
  document wearing agency clothes. Real content (dates, roles, bullets)
  must stay reachable, not replaced by decoration.
- Silent content invention. The infra-diagram chapter ships as an
  explicit placeholder + `docs/superpowers/backlog.md` item until
  Lorenzo supplies or points to real (anonymized) Mermaid/Draw.io
  exports — same established pattern as the homelab diagram.

## Constraints (carried over, unchanged)

- Next.js static export, GitHub Pages deploy from `main`'s root — no
  change to that pipeline.
- `public/cv/Lorenzo_Sposaro_CV.pdf` is the source of truth for career
  content; anything unconfirmed is a `TODO:` + backlog item, never a
  guess.
- Mobile parity: every chapter must work and look intentional at a true
  390px width, verified via the established same-origin-iframe technique
  (not just `resize_window`, which floors around 500px on this machine).
- TDD per `superpowers:test-driven-development`; scroll-driven values
  themselves aren't asserted in jsdom (established project convention) —
  only hover/click/keyboard-driven state and structural wiring are.

## Recon: what was confirmed live (kevjsx.in, this session)

Chapters observed, in order, with the mechanism behind each:

1. **Entry gate** (sound/no-sound) + blob loader — excluded (non-goal).
2. **Hero** — floating abstract object with a CAD-annotation overlay
   (bounding box, live X/Y, a "Morph · melt" hover label), name/intro
   copy, scroll cue. Lorenzo said the existing placeholder object is
   fine as-is ("no es una forma particular, es solo un placeholder... de
   momento dejémoslo así") — **no rebuild needed**, `TechHeroObject.tsx`
   stays, only re-themed to the new palette.
3. **Branch divider** — thin line-art, a scroll transition into the next
   chapter, not itself interactive. Lorenzo wants this reimagined as an
   infinity/DevOps-lifecycle loop instead of literal branches, with
   hover + click-to-GitHub/LinkedIn behavior the reference's branches
   didn't have — this is a **new interaction**, not observed live, built
   from Lorenzo's description.
4. **Project reel carousel** — curved "wave" cards, chromatic aberration
   on off-center cards, drag/swipe/arrow-key navigation, active card
   shows title/category/index/CTA. This is the reference's *third-party
   client work* showcase. Lorenzo has no equivalent content — see
   "Two distinct reels" below.
5. **About/Proof** (favorite) — a scroll-**pinned** section: a real
   voxel bust of the person's own photo rotates continuously as you
   scroll through the pinned range; a surrounding grid of project
   thumbnails and tool/tech names fades in/out per scroll position, and
   brightens + scales slightly on hover.
6. **Work, by Design** — scroll-pinned, cycles through 4 work items:
   big headline, a floating decorative object with leader-lines to a
   swapping detail card, a vertical list of "threads" highlighting the
   active item's category.
7. **Fig. 05 — Entropy** — dark mood interstitial, excluded (non-goal).
8. **Why Me** — same 4-step pinned-cycle pattern, content is flat
   pixel-art icons (a portrait, a thumbs-up, etc.) each with a one-line
   reason. Excluded as its own chapter (non-goal); the pixel-portrait
   *idea* is kept as an optional detail (below).
9. **Services** — same 4-step pattern again, excluded (non-goal, see
   above).
10. **Contact/FAQ** — excluded in its reference form; existing
    `Contact.tsx` content stays, restyled only.

**The load-bearing technical finding**: chapters 5, 6, 8, and 9 are all
the *same reusable pattern* — a tall pinned container whose inner
scroll-progress is bucketed into N discrete steps, each step swapping
which child is shown/highlighted. This generalizes the
`useScroll`/`useTransform` pattern already used in `ExperienceEntry.tsx`
and `ProjectReel.tsx`; it needs one new shared primitive, not four
separate bespoke builds.

## Two distinct reels — resolving an ambiguity in the brief

Lorenzo described two different things that both sound like "a reel of
projects," and they map to two different reference chapters:

- **Personal projects** (maps to "Work, by Design," §6 above): rodada,
  hacé-tu-parrilla, this portfolio itself, the homelab, Obsidian-as-a-KB,
  and Local AI work. This is close to what `ProjectReel.tsx` *already*
  renders (rodada/parrilla/homelab) — it needs re-skinning to the
  4-step pinned pattern and two more entries added (this portfolio,
  and an Obsidian-KB/Local-AI entry), not a rebuild from zero.
- **Work architecture / infra** (maps to "Project reel carousel," §4
  above): anonymized Mermaid/Draw.io diagrams from Lorenzo's own
  Obsidian vault (British Airways, Globant, etc.), with real identifiers
  replaced by generic labels ("cluster," "endpoint X") per his
  confidentiality note. This is **new content Lorenzo needs to supply**
  (export the diagrams, or tell me where the vault lives) — ships as an
  explicit placeholder + backlog item until then, same pattern as the
  existing homelab diagram.

If this split doesn't match what Lorenzo meant, that's the one thing in
this doc most likely to need a correction.

## Palette (decided: confirmed with Lorenzo via a direct choice)

Replace AA Forge with a vivid mint accent, matching kevjsx.in's live
colors:

- `--background`: `#f3efe8` (light) / `#111111` (dark)
- `--accent`: `#3ddc97` (vivid mint) — single accent now carries the
  "vivid" identity; the existing per-category accent colors
  (`--accent-globant` / `--accent-proyecto` / `--accent-homelab`) stay
  as-is for the reel/timeline category dots, since that's an established
  legend mechanic unrelated to the "too cream/too standard" complaint.
- `--foreground` / `--muted`: recalculated for contrast against the new
  background values, kept otherwise structurally the same as today.

## Approaches considered (how it gets built)

Lorenzo didn't raise implementation questions — he described what he
wants to see, not how — so these are my calls, stated rather than asked:

1. **Add GSAP + ScrollTrigger** (what the reference itself almost
   certainly uses — "GSAP" appears as one of its listed tools). Rejected:
   a second scroll-animation library alongside Motion, already a
   dependency, fails the "already-installed dependency solves it" rung —
   Motion's `useScroll`/`useTransform` reproduces every effect observed,
   including pinning (via CSS `position: sticky` on a tall wrapper, not
   a JS-driven pin).
2. **Rebuild every chapter bespoke** (one-off component per chapter,
   no shared abstraction). Rejected: chapters 5/6/8/9 are provably the
   same pattern; building it four times is the premature-duplication
   failure mode, not the premature-abstraction one — four real call
   sites already justify one shared component.
3. **One shared `PinnedSteps` primitive + chapter components as thin
   wrappers around it** (chosen): a single component takes `stepCount`
   and a render-prop/children-per-step, manages the sticky-pin + scroll-
   bucketing, and every pinned chapter (About/Proof, Personal Projects)
   is built on top of it. New, chapter-specific visuals (the voxel bust,
   the connector-line cards) are supplied as children, not reimplemented
   per chapter.

## Decisions (Lorenzo's, as given)

- Palette: vivid mint accent, confirmed above.
- No sound, no entry gate — confirmed twice.
- Favorite chapter (voxel + logos, scroll-rotated) is back in, properly
  this time — reverses the earlier "saquemos el voxel" instruction,
  which was about the *previous, rougher* build coming out badly, not a
  rejection of the concept.
- Infinity-loop replaces literal branches; default cursor; click → GitHub
  primary, LinkedIn secondary.
- AI self-portrait: Lorenzo will generate it himself via Gemini/Nano
  Banana (he has the subscription) once I give creative direction, not
  the other way around. Direction (for the "Why Me" pixel-portrait idea,
  folded into the About/Proof chapter's bio corner rather than its own
  chapter): a front-facing bust portrait, flat 2D pixel-art (not the 3D
  voxel block style used for the rotating bust — a different, simpler
  medium so the two don't visually compete), limited palette (skin tone
  + hair + the new mint accent as a rim-light or background tint),
  roughly 32–48px grid resolution judging by the reference, neutral
  expression, DevOps/workshop undertone optional (e.g., a faint tool or
  terminal-window motif in the background) but not cluttered.

## Settled during builder check (my calls)

A fresh-context build check raised four opens. Three are settled here;
the fourth goes to Lorenzo below.

- **Infra-diagram placeholder scope**: minimal, not the full carousel
  mechanism. It ships as a static "coming soon" block in the same spirit
  as the homelab diagram's placeholder caption — no drag/swipe/keyboard
  nav, no chromatic-aberration card geometry — since building a whole new
  interaction pattern for content that doesn't exist yet is exactly the
  kind of speculative work this project's non-goals warn against. The
  full carousel treatment is a follow-up once Lorenzo supplies real
  diagrams, not part of this plan.
- **Where `--accent` (vivid mint) applies**: site-wide, on every element
  that currently has no color of its own — link underlines/hover states,
  focus rings, the scroll cue, chapter markers, and the infinity-loop
  shape's default (non-hover) state. The existing three category colors
  (`--accent-globant/-proyecto/-homelab`) are untouched; `--accent` is
  the new single "this site has personality" color, not a fourth
  category color.
- **GitHub/LinkedIn hit target on the infinity-loop**: one primary click
  target (the whole loop shape → GitHub), with a smaller, independently
  focusable LinkedIn icon/link revealed near it on hover (or always
  present but visually quiet until hover) — two real `<a>` elements for
  correct keyboard/focus semantics, not one element with split behavior.

## Resolved with Lorenzo

**Personal-projects reel has 5 entries**: rodada, hacé-tu-parrilla, this
portfolio, homelab, and one combined "Knowledge base & local AI" entry
(Obsidian KB + Local AI work together, as related practices rather than
separate standalone projects with their own page). Confirmed directly —
Obsidian KB and Local AI do **not** get split into two entries.

## What's left to the builder (the implementation plan)

- Exact `PinnedSteps` API (props, step-boundary math, how children
  declare "I'm step N").
- Exact chapter ordering and file/component layout.
- Whether `ExperienceSection`'s current bullet-detail-on-click survives
  inside the new About/Proof chapter as a click-to-expand per logo chip,
  or as a separate "see full history" affordance — both satisfy "muy
  visual, no tanto texto"; pick one and say which.
- The infinity-loop chapter's exact shape/path (SVG path data or a
  parametric curve) — "amorfo, medio mágico" is a feel, not a spec;
  the builder has latitude here same as the existing hero object did.
- Build order (proposed, not binding): palette swap → `PinnedSteps`
  primitive → infinity-loop divider → About/Proof (voxel + logos) →
  personal-projects reel re-skin → infra-diagram placeholder chapter →
  Contact restyle. Ordered by dependency first, then by confirmed
  favorite, then by content-readiness (infra diagrams are blocked on
  content Lorenzo hasn't supplied yet, so they're last).

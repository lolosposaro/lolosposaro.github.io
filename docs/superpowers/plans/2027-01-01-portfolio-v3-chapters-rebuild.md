# Portfolio v3 Chapters Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the flat vertical timeline-with-spine with distinct, scroll-driven chapters (infinity-loop divider, voxel-bust career chapter, re-skinned personal-projects reel, infra-diagrams placeholder), on the new vivid-mint palette.

**Architecture:** One new shared primitive, `PinnedSteps` (sticky-pinned tall track + scroll-progress bucketed into N steps via Motion's `useScroll`/`useMotionValueEvent` — no new dependency), powers both new pinned chapters. The existing, already-tested `VoxelBust` (Three.js bust, orphaned since the last rebuild) and `ProjectReel` get reused and re-skinned rather than rebuilt. `Timeline.tsx`, `FilterControl.tsx`, `TimelineSpine.tsx`, `ExperienceSection.tsx`, and `ExperienceEntry.tsx` are deleted — see "Decision: dropping the category filter" below.

**Tech Stack:** Next.js static export, React, TypeScript, Tailwind v4, Motion, Vitest + RTL. No new dependencies.

**Spec:** `docs/superpowers/specs/2027-01-01-portfolio-v3-chapters-design.md`

## Decision: dropping the category filter

The spec doesn't mention `FilterControl`/`TimelineSpine` at all — they're
artifacts of the flat-scrollable-list architecture being superseded, and
the kevjsx.in reference has no equivalent cross-section filter. Once
career entries and project entries live in two separate chapters instead
of one filterable list, a global "dim non-matching entries" toggle has
no natural home and wasn't asked for. This plan drops it: `Timeline.tsx`,
`FilterControl.tsx`, `TimelineSpine.tsx` are deleted, and neither
`VoxelCareerChapter` nor `ProjectReel` gets a `dimmedId` prop going
forward (removed from `ProjectReel`, never added to the new chapter).
Per-category color coding (the three `--accent-*` dot colors) is kept as
a plain visual legend. **Flag this to Lorenzo before execution** — it's
a real feature removal the design doc didn't explicitly cover, even
though it follows directly from the chapter restructure.

## Global Constraints

- No new dependencies (no GSAP) — Motion (already installed) covers
  every effect, including pinning (CSS `position: sticky`, not a
  JS-driven pin).
- CV (`public/cv/Lorenzo_Sposaro_CV.pdf`) remains the source of truth for
  career content; any unconfirmed content is a `TODO:` bullet + a
  `docs/superpowers/backlog.md` item, never invented.
- No sound, no entry gate, no custom cursor, anywhere.
- Mobile parity: every chapter verified at a true 390px width via the
  same-origin-iframe technique (not `resize_window`, which floors around
  500px on this machine).
- Scroll-driven values themselves aren't asserted in jsdom (established
  convention) — only hover/click/keyboard-driven state and structural
  wiring are unit-tested; scroll behavior is verified manually in a real
  browser.
- `--accent-globant` / `--accent-proyecto` / `--accent-homelab` are
  unchanged; only `--background` / `--foreground` / `--muted` / the new
  `--accent` change.

## Review Focus

- **Empty or single-entry chapters**: `PinnedSteps` with `stepCount` of 0
  or 1 must not divide-by-zero or throw — a reasonable person expects no
  crash even with minimal data. (Task 2)
- **Clicking a second career chip while one's detail is already open**:
  a reasonable person expects the shown detail to switch, not stack two
  panels. (Task 4)
- **Keyboard reachability of both infinity-loop links**: GitHub and
  LinkedIn must both be real, independently focusable anchors — a
  reasonable person tabbing through the page expects to reach both, not
  have one absorbed into the other's hit area. (Task 3)
- **Clicking a reel dot before any scroll has happened**: `trackRef`
  may not be measured yet on the very first render tick; a reasonable
  person clicking immediately shouldn't see a thrown error. (Task 6)
- **Mobile overflow in the new grid/chip layouts**: every chapter gets
  the real-browser 390px check before being called done — this class of
  bug has recurred in every prior task of this project. (Task 8)

---

### Task 1: Palette swap

**Files:**
- Modify: `app/globals.css`

**Interfaces:**
- Produces: `--accent` (new CSS var, `#3ddc97` dark, recalculated for
  light if needed — see step 1), consumed by every later task's styling.

This is a values-only change with no branching logic — per
`superpowers:test-driven-development`'s listed exception for
configuration, it's verified by build + manual browser check, not a
failing-test-first cycle (same precedent as the earlier theme-script
fix in this project).

- [ ] **Step 1: Edit `app/globals.css`**

In `:root` (dark): change `--background` to `#111111`, add
`--accent: #3ddc97`. In `[data-theme="light"]`: keep `--background:
#f3efe8` (unchanged — already matches the reference's light value),
recompute `--foreground`/`--muted` only if `#111111` dark background
needs different contrast values than today's `#15120d` (check contrast
by eye in Step 3 rather than calculating blind). Add `--accent: #3ddc97`
to both blocks (same vivid value in light and dark, since it already
reads clearly on both `#f3efe8` and `#111111`). Add `--color-accent: var(--accent);`
to the `@theme inline` block so Tailwind's `bg-accent`/`text-accent`/
`border-accent` utilities become available.

- [ ] **Step 2: Build**

Run: `npm run build`
Expected: exit 0, no CSS errors.

- [ ] **Step 3: Manually verify in a real browser**

Start `npm run dev`, open in Chrome, toggle both themes, confirm the
background/accent read as intended (vivid mint legible on both
backgrounds, no contrast regression on body text).

- [ ] **Step 4: Commit**

```bash
git add app/globals.css
git commit -m "swap AA Forge palette for vivid mint accent"
```

---

### Task 2: `PinnedSteps` primitive

**Files:**
- Create: `components/chapters/PinnedSteps.tsx`
- Test: `components/chapters/PinnedSteps.test.tsx`

**Interfaces:**
- Produces: `PinnedSteps({ trackRef, stepCount, heightPerStepVh = 100, children }: { trackRef: RefObject<HTMLDivElement | null>; stepCount: number; heightPerStepVh?: number; children: (activeStep: number) => React.ReactNode }): JSX.Element`.
  Renders a tall wrapper (`ref={trackRef}`, `style={{ height: `${stepCount * heightPerStepVh}vh` }}`)
  containing a `position: sticky; top: 0` inner element (`h-screen overflow-hidden`,
  `data-testid="pinned-steps-viewport"`) that renders `children(activeStep)`.
  Internally calls `useScroll({ target: trackRef, offset: ["start start", "end end"] })`
  and `useMotionValueEvent(scrollYProgress, "change", ...)` to derive
  `activeStep` via `Math.min(stepCount - 1, Math.max(0, Math.floor(progress * stepCount)))`,
  guarding `stepCount <= 1` to always return `0` (Review Focus: empty/single-step).
  Consumed by Task 4 (`VoxelCareerChapter`) and Task 6 (`ProjectReel`), both of
  which also call `useScroll` on the same `trackRef` themselves for their own
  continuous-progress needs — `PinnedSteps` doesn't own the ref, the caller does.

- [ ] **Step 1: Write the failing tests**

```tsx
it("renders the first step's children before any scroll has happened", () => {
  const trackRef = { current: null };
  render(<PinnedSteps trackRef={trackRef} stepCount={3}>{(step) => <div data-testid="step">{step}</div>}</PinnedSteps>);
  expect(screen.getByTestId("step")).toHaveTextContent("0");
});

it("sizes the scroll track to stepCount × heightPerStepVh", () => {
  const trackRef = { current: null };
  const { container } = render(<PinnedSteps trackRef={trackRef} stepCount={4} heightPerStepVh={120}>{() => null}</PinnedSteps>);
  expect(container.firstChild).toHaveStyle({ height: "480vh" });
});

it("never throws and stays on step 0 with a single step", () => {
  const trackRef = { current: null };
  expect(() =>
    render(<PinnedSteps trackRef={trackRef} stepCount={1}>{(step) => <div data-testid="step">{step}</div>}</PinnedSteps>),
  ).not.toThrow();
  expect(screen.getByTestId("step")).toHaveTextContent("0");
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- PinnedSteps`
Expected: FAIL — `Cannot find module './PinnedSteps'`.

- [ ] **Step 3: Implement `PinnedSteps` in `components/chapters/PinnedSteps.tsx`** per the Interfaces block above.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- PinnedSteps`
Expected: PASS, 3/3.

- [ ] **Step 5: Commit**

```bash
git add components/chapters/PinnedSteps.tsx components/chapters/PinnedSteps.test.tsx
git commit -m "add PinnedSteps: shared sticky-pin + scroll-step primitive"
```

---

### Task 3: Infinity-loop divider

**Files:**
- Create: `components/chapters/InfinityLoopDivider.tsx`
- Test: `components/chapters/InfinityLoopDivider.test.tsx`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: `InfinityLoopDivider(): JSX.Element`, mounted directly in
  `app/page.tsx` in Task 8 between `<Hero />` and `<VoxelCareerChapter />`.

Default cursor throughout (no `cursor-pointer`/custom cursor classes
anywhere in this component). Structure: a `<div className="group relative">`
containing (a) a primary `<a href="https://github.com/lolosposaro" aria-label="GitHub" target="_blank" rel="noopener noreferrer">`
wrapping an `aria-hidden` SVG infinity/loop path (exact path data is the
builder's visual call, same latitude as the existing hero object), whose
`stroke` is `var(--accent)` at rest and intensifies via a `group-hover:`
class; and (b) a sibling (not nested) `<a href="https://www.linkedin.com/in/lorenzo-sposaro-85b9b2180/" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer">`
holding a small icon, positioned absolutely near the loop, `opacity-0
group-hover:opacity-100 transition-opacity`.

- [ ] **Step 1: Write the failing tests**

```tsx
it("links to GitHub as the primary, full-shape target", () => {
  render(<InfinityLoopDivider />);
  const github = screen.getByRole("link", { name: "GitHub" });
  expect(github).toHaveAttribute("href", "https://github.com/lolosposaro");
});

it("links to LinkedIn as a separate, independently focusable target (not nested in the GitHub link)", () => {
  render(<InfinityLoopDivider />);
  const github = screen.getByRole("link", { name: "GitHub" });
  const linkedin = screen.getByRole("link", { name: "LinkedIn" });
  expect(linkedin).toHaveAttribute("href", "https://www.linkedin.com/in/lorenzo-sposaro-85b9b2180/");
  expect(github.contains(linkedin)).toBe(false);
  expect(linkedin.contains(github)).toBe(false);
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- InfinityLoopDivider`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `InfinityLoopDivider` in `components/chapters/InfinityLoopDivider.tsx`** per the Interfaces block above.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- InfinityLoopDivider`
Expected: PASS, 2/2.

- [ ] **Step 5: Commit**

```bash
git add components/chapters/InfinityLoopDivider.tsx components/chapters/InfinityLoopDivider.test.tsx
git commit -m "add infinity-loop divider chapter (GitHub/LinkedIn links)"
```

---

### Task 4: `VoxelCareerChapter`

**Files:**
- Create: `components/chapters/VoxelCareerChapter.tsx`
- Test: `components/chapters/VoxelCareerChapter.test.tsx`

**Interfaces:**
- Consumes: `PinnedSteps` (Task 2); `VoxelBust`, `loadBustVoxelData` from
  `components/bust/VoxelBust.tsx` / `voxel-data.ts` (unmodified,
  pre-existing); `TimelineEntryData` from
  `components/timeline/timeline-types.ts` (unmodified).
- Produces: `VoxelCareerChapter({ entries }: { entries: TimelineEntryData[] }): JSX.Element`,
  consumed by Task 8's `app/page.tsx`.

Behavior: a `trackRef = useRef<HTMLDivElement>(null)` is created here and
passed to `PinnedSteps` with `stepCount={entries.length}`. This component
also calls its own `useScroll({ target: trackRef, offset: ["start start", "end end"] })`
and `useMotionValueEvent` to maintain a `rotationProgress` number state
fed to `<VoxelBust data={loadBustVoxelData()} rotationProgress={rotationProgress} voxelSize={0.42} />`
(the `0.42` value is pinned from the prior plan's scale-fix ruling — the
real voxel data's grid spacing, not the placeholder's). Inside
`PinnedSteps`'s render-prop, render the bust (centered) plus one chip per
`entries[i]`, highlighting `entries[activeStep]`'s chip (brighter/scaled,
via `--accent`). A chip shows `entry.logoSrc` (if present) and its tags —
via a local `stepTags(entry)` helper: `entry.tags.length ? entry.tags :
(entry.children?.flatMap((c) => c.tags) ?? [])` (handles `oportun`, whose
own `tags` array is empty but whose children carry the real ones).
Clicking a chip toggles a `detailId` state (`string | null`): clicking the
already-open chip's id sets it back to `null`; clicking any other id
replaces it (never stacks two open details). When `detailId` is set,
render the matching entry's `context` and `bullets` in a panel with
`data-testid="career-detail"`.

- [ ] **Step 1: Write the failing tests**

```tsx
function makeEntry(overrides: Partial<TimelineEntryData>): TimelineEntryData {
  return { id: "e", category: "globant", kind: "career", title: "T", context: "C", dateStart: "2024-01", dateEnd: "present", bullets: [], tags: [], ...overrides };
}

it("highlights the first entry's chip before any scroll has happened", () => {
  const entries = [makeEntry({ id: "a" }), makeEntry({ id: "b" })];
  render(<VoxelCareerChapter entries={entries} />);
  expect(screen.getByTestId("chip-a")).toHaveAttribute("aria-current", "true");
  expect(screen.getByTestId("chip-b")).toHaveAttribute("aria-current", "false");
});

it("falls back to a child entry's tags when the parent's own tags are empty", () => {
  const entries = [makeEntry({ id: "oportun", tags: [], children: [makeEntry({ id: "oportun-a", tags: ["Istio", "EKS"] })] })];
  render(<VoxelCareerChapter entries={entries} />);
  fireEvent.click(screen.getByTestId("chip-oportun"));
  expect(screen.getByTestId("career-detail")).toHaveTextContent(/Istio/);
});

it("shows only one entry's detail at a time: clicking a second chip replaces, never stacks", () => {
  const entries = [makeEntry({ id: "a", context: "Context A" }), makeEntry({ id: "b", context: "Context B" })];
  render(<VoxelCareerChapter entries={entries} />);
  fireEvent.click(screen.getByTestId("chip-a"));
  expect(screen.getByTestId("career-detail")).toHaveTextContent("Context A");
  fireEvent.click(screen.getByTestId("chip-b"));
  expect(screen.getAllByTestId("career-detail")).toHaveLength(1);
  expect(screen.getByTestId("career-detail")).toHaveTextContent("Context B");
});

it("closes the detail panel when its own chip is clicked again", () => {
  const entries = [makeEntry({ id: "a" })];
  render(<VoxelCareerChapter entries={entries} />);
  fireEvent.click(screen.getByTestId("chip-a"));
  expect(screen.queryByTestId("career-detail")).toBeInTheDocument();
  fireEvent.click(screen.getByTestId("chip-a"));
  expect(screen.queryByTestId("career-detail")).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- VoxelCareerChapter`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `VoxelCareerChapter` in `components/chapters/VoxelCareerChapter.tsx`** per the Interfaces block above.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- VoxelCareerChapter`
Expected: PASS, 4/4.

- [ ] **Step 5: Commit**

```bash
git add components/chapters/VoxelCareerChapter.tsx components/chapters/VoxelCareerChapter.test.tsx
git commit -m "add VoxelCareerChapter: scroll-rotated bust + per-era logo grid"
```

---

### Task 5: Replace the old timeline composition

**Files:**
- Modify: nothing yet consumes `VoxelCareerChapter` until Task 8 — this
  task only removes the superseded files.
- Delete: `components/timeline/Timeline.tsx`, `components/timeline/Timeline.test.tsx`,
  `components/timeline/FilterControl.tsx`, `components/timeline/FilterControl.test.tsx`,
  `components/timeline/TimelineSpine.tsx`, `components/timeline/TimelineSpine.test.tsx`,
  `components/experience/ExperienceSection.tsx`,
  `components/experience/ExperienceEntry.tsx`, `components/experience/ExperienceEntry.test.tsx`.
- Modify: `components/reel/ProjectReel.tsx`, `components/reel/ProjectReel.test.tsx`
  (remove the now-dead `dimmedId` prop and its tests — see "Decision:
  dropping the category filter").

**Interfaces:**
- Produces: `ProjectReel({ entries }: { entries: TimelineEntryData[] })`
  (the `dimmedId?` parameter is removed from the signature).

- [ ] **Step 1: Grep to confirm no other importers survive**

Run: `grep -rl "Timeline\b\|FilterControl\|TimelineSpine\|ExperienceSection\|ExperienceEntry" --include="*.tsx" --include="*.ts" components app | grep -v "\.test\."`
Expected: only the files being deleted, plus `app/page.tsx` (handled in
Task 8) and `data/timeline.ts`/`components/timeline/timeline-types.ts`
(kept — `TimelineEntryData`/`TimelineCategory` types are still used).

- [ ] **Step 2: Delete the listed files**

```bash
git rm components/timeline/Timeline.tsx components/timeline/Timeline.test.tsx \
  components/timeline/FilterControl.tsx components/timeline/FilterControl.test.tsx \
  components/timeline/TimelineSpine.tsx components/timeline/TimelineSpine.test.tsx \
  components/experience/ExperienceSection.tsx \
  components/experience/ExperienceEntry.tsx components/experience/ExperienceEntry.test.tsx
```

- [ ] **Step 3: Remove the `dimmedId` prop from `ProjectReel.tsx`**

Delete the `dimmedId?: (entry: TimelineEntryData) => boolean` parameter
and every `dimmedId?.(...)` usage (the `opacity-20` dot class, the
`opacity-30` panel class). Delete the two tests in `ProjectReel.test.tsx`
that exercise `dimmedId` ("dims dots that don't match the active filter"
and "dims the active panel too when the active project doesn't match
the filter").

- [ ] **Step 4: Run the full suite**

Run: `npm test`
Expected: PASS — no test references a deleted file, no test references
the removed `dimmedId` prop.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "drop the flat timeline/filter architecture for chapters"
```

---

### Task 6: Re-skin `ProjectReel` onto `PinnedSteps`; add the 2 new reel entries

**Files:**
- Modify: `components/reel/ProjectReel.tsx`, `components/reel/ProjectReel.test.tsx`
- Modify: `data/timeline.ts`

**Interfaces:**
- Consumes: `PinnedSteps` (Task 2).
- Produces: `ProjectReel({ entries }: { entries: TimelineEntryData[] })`
  (signature unchanged from Task 5's end state — internals change).

Behavior change: replace the local `activeId` state with `PinnedSteps`-
driven `activeStep` as the single source of truth (`const active =
entries[activeStep]`). A `trackRef` is created here and passed to
`PinnedSteps` with `stepCount={entries.length}`. Clicking or hovering a
dot no longer calls `setActiveId` directly — it calls a `scrollToStep(i: number)`
function: `const el = trackRef.current; if (!el) return; const stepPx =
el.scrollHeight / entries.length; window.scrollTo({ top: el.offsetTop +
stepPx * i, behavior: "smooth" });` (the existing parallax-image
`useScroll` call and its target keep working unchanged, now reading
`active` from `activeStep` instead of the deleted `activeId` state). The
existing default-active-entry logic (skip TODO-marked entries) becomes:
`PinnedSteps`'s `activeStep` always starts at `0`, so on mount, if
`entries[0]` is TODO-marked, call `scrollToStep` once for the first
non-TODO entry's index (replacing the old `useState(() => ...)`
initializer, since the active entry is now derived from scroll position,
not local state).

- [ ] **Step 1: Write the failing tests**

```tsx
it("scrolls to a dot's step when clicked, even before any scroll has happened", () => {
  const entries = [makeEntry({ id: "a" }), makeEntry({ id: "b" })];
  const scrollToSpy = vi.fn();
  window.scrollTo = scrollToSpy;
  render(<ProjectReel entries={entries} />);
  expect(() => fireEvent.click(screen.getByTestId("reel-dot-b"))).not.toThrow();
  expect(scrollToSpy).toHaveBeenCalledWith(expect.objectContaining({ behavior: "smooth" }));
});
```

(The existing "shows a project's image and description on hover/tap",
"also switches on click", "clips and scales the active image", and
"defaults to a finished project" tests stay — assert the same outcomes,
just against the new `activeStep`-derived `active`, not the deleted
`activeId` state; update their bodies only as needed to keep passing,
no new assertions required for those four.)

- [ ] **Step 2: Run tests to verify the new test fails**

Run: `npm test -- ProjectReel`
Expected: FAIL — `window.scrollTo` not called (old code still uses
direct state).

- [ ] **Step 3: Implement the `PinnedSteps` re-skin in `ProjectReel.tsx`** per the Interfaces block above.

- [ ] **Step 4: Add the 2 new entries to `data/timeline.ts`**

Append, `kind: "project"`, `category: "proyecto"`:
- `id: "this-portfolio"`, `title: "This Portfolio"`, `context: "Personal project"`,
  `dateStart: "2027-01"`, `dateEnd: "present"`, `bullets: ["TODO: pending a screenshot once the chapter rebuild ships"]`,
  `tags: ["Next.js", "TypeScript", "Motion"]`, `repoUrl: "https://github.com/lolosposaro/lolosposaro.github.io"`.
- `id: "kb-local-ai"`, `title: "Knowledge base & Local AI"`, `context: "Personal practice"`,
  `dateStart: "present"`, `dateEnd: "present"`,
  `bullets: ["TODO: pending specifics on Obsidian KB structure and local AI stack from Lorenzo"]`,
  `tags: ["Obsidian", "Local AI"]`.

- [ ] **Step 5: Run the full suite**

Run: `npm test`
Expected: PASS, all green, including the new test and the four carried-over ones.

- [ ] **Step 6: Commit**

```bash
git add components/reel/ProjectReel.tsx components/reel/ProjectReel.test.tsx data/timeline.ts
git commit -m "re-skin ProjectReel onto PinnedSteps; add portfolio + KB/local-AI entries"
```

---

### Task 7: Infra-diagrams placeholder chapter

**Files:**
- Create: `components/chapters/InfraDiagramsChapter.tsx`
- Test: `components/chapters/InfraDiagramsChapter.test.tsx`
- Modify: `docs/superpowers/backlog.md`

**Interfaces:**
- Produces: `InfraDiagramsChapter(): JSX.Element`, consumed by Task 8's
  `app/page.tsx`.

A static block (no drag/swipe/keyboard nav, no carousel mechanism — per
the design doc's builder-check resolution: minimal placeholder, not the
full carousel, until real diagrams exist), `data-testid="infra-diagrams-placeholder"`,
with copy along the lines of "Anonymized architecture diagrams — coming
soon" (no invented specifics, no real client/employer names).

- [ ] **Step 1: Write the failing test**

```tsx
it("renders as a static placeholder, not an interactive carousel", () => {
  render(<InfraDiagramsChapter />);
  expect(screen.getByTestId("infra-diagrams-placeholder")).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- InfraDiagramsChapter`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `InfraDiagramsChapter` in `components/chapters/InfraDiagramsChapter.tsx`** per the Interfaces block above.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- InfraDiagramsChapter`
Expected: PASS.

- [ ] **Step 5: Add a backlog item**

In `docs/superpowers/backlog.md`, add item 5: anonymized Mermaid/Draw.io
architecture diagram exports needed from Lorenzo's Obsidian vault (or
its path) before `InfraDiagramsChapter` can show real content instead of
the placeholder. Add item 6: the pixel-art self-portrait (creative
direction already in `docs/superpowers/specs/2027-01-01-portfolio-v3-chapters-design.md`'s
"Decisions" section) — once Lorenzo generates it, it slots into
`VoxelCareerChapter`'s bio corner; no code change needed until the image
file exists.

- [ ] **Step 6: Commit**

```bash
git add components/chapters/InfraDiagramsChapter.tsx components/chapters/InfraDiagramsChapter.test.tsx docs/superpowers/backlog.md
git commit -m "add infra-diagrams placeholder chapter"
```

---

### Task 8: Final composition, Contact restyle, full verification

**Files:**
- Modify: `app/page.tsx`, `components/contact/Contact.tsx`

**Interfaces:**
- Consumes: `Hero` (unmodified), `InfinityLoopDivider` (Task 3),
  `VoxelCareerChapter` (Task 4), `ProjectReel` (Task 6),
  `InfraDiagramsChapter` (Task 7), `Contact` (this task).

- [ ] **Step 1: Rewrite `app/page.tsx`**

```tsx
import { timelineEntries } from "@/data/timeline";
// ...chapter imports

export default function Home() {
  const careerEntries = timelineEntries.filter((e) => e.kind === "career");
  const projectEntries = timelineEntries.filter((e) => e.kind === "project");
  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-8">
      <Hero />
      <InfinityLoopDivider />
      <VoxelCareerChapter entries={careerEntries} />
      <ProjectReel entries={projectEntries} />
      <InfraDiagramsChapter />
      <Contact />
    </main>
  );
}
```

- [ ] **Step 2: Restyle `Contact.tsx`**

Apply `--accent` to the CTA links/hover states and scale up the heading
to match the other chapters' typographic weight (exact scale is the
builder's visual call). No behavior change, so no new test — existing
manual rendering (Step 4) is the verification.

- [ ] **Step 3: Run the full suite, typecheck, build**

Run: `npm test && npx tsc --noEmit && npm run build`
Expected: all exit 0.

- [ ] **Step 4: Manually verify in a real browser, desktop and a true 390px iframe**

Start `npm run dev`, open in Chrome: scroll through every chapter in
order, confirm — infinity loop's GitHub/LinkedIn links work and are both
reachable by Tab; the voxel bust rotates with scroll and its chips
highlight/expand correctly; the reel's dots jump to the right step and
the parallax image still works; the infra placeholder renders with no
interactive chrome; Contact's links work. Repeat in the true-390px
iframe: no horizontal overflow anywhere, no console errors.

- [ ] **Step 5: Commit**

```bash
git add app/page.tsx components/contact/Contact.tsx
git commit -m "compose the new chapter structure in app/page.tsx; restyle Contact"
```

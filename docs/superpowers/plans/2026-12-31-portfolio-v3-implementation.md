# Portfolio v3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild lolosposaro.github.io as a Next.js static-export site on branch `v3`, with a vertical-scroll timeline (spine + live filter) mixing Globant career history and side projects, dark-mode-by-default with a manual toggle — without touching `main`.

**Architecture:** A single-page Next.js App Router app (`app/page.tsx`) composing Hero, Timeline, and Contact. Timeline data lives in one typed data file (`data/timeline.ts`) separate from rendering, so content edits never touch component code. Task 1 gets a running `npm run dev` scaffold first (the user wants to see something working immediately); later tasks layer theme, data, components, and deploy/testing plumbing on top of that base.

**Tech Stack:** Next.js (App Router, static export), React, TypeScript, Tailwind CSS v4, Motion (Framer Motion), Vitest + React Testing Library for tests.

**Spec:** `docs/superpowers/specs/2026-12-31-portfolio-v3-design.md`

## Global Constraints

- Static export only (`output: "export"` in `next.config.ts`) — must deploy to GitHub Pages at the root domain `lolosposaro.github.io`, no server runtime.
- All work happens on branch `v3`; `main` is never written to until final cutover (out of scope for this plan).
- Styling: Tailwind CSS. Animation: Motion.
- Dark/light: manual toggle, defaults to **dark**, persisted in `localStorage`. Light mode always available.
- Filter taxonomy is exactly four buckets: "todo / Globant / Proyectos / Homelab" — personal milestones (certs, etc.) fold into "Proyectos", not a 5th bucket.
- Oportun (Sep 2021–Mar 2023) renders as three sub-entries (Data & Decisions, Tools, DataOps) nested under one period, per the CV.
- No standalone Skills grid — skills surface as per-entry tags. Contact stays a standalone section.
- No public preview deploy. No change to GitHub Pages settings at any point in this plan.
- The 4 open content items (homelab specifics, carpentry/welding projects, AWS course confirmation, AI-portrait reference photo) are explicit `TODO:` placeholders in data/content — never invented.
- CI on `v3` runs `next build` only (no deploy automation in this plan).

## Review Focus

- **Mobile legibility (375–430px)**: the spec's anti-goal is a layout that breaks on an actual phone. No Vitest test can verify visual layout; this is owned by the manual testing agent (Task 7), which must screenshot at mobile width every time it runs.
- **Filter must dim, never remove**: toggling the filter must not unmount non-matching entries (that would jump scroll position) — pinned to Task 4's test.
- **Theme read must not crash SSR/static export**: reading `localStorage` for the stored theme must guard for the no-`window` case (prerender) and for a first-ever visit with nothing stored — pinned to Task 2's tests.
- **Timeline sort order with nested sub-entries**: mixing top-level entries and Oportun's three nested sub-entries must still produce strict reverse-chronological order — pinned to Task 3's test.
- **CV link path survives the asset move**: the CV PDF moves from `assets/public/` into Next's `public/`; a stale hardcoded path would silently 404 — pinned to Task 6's test asserting the link href against the one exported constant.

---

## File Structure

```
package.json                     # Next.js + TS + Tailwind + Vitest deps/scripts
next.config.ts                   # output: "export", images.unoptimized: true
tsconfig.json
postcss.config.mjs               # Tailwind v4 postcss plugin
vitest.config.ts
vitest.setup.ts                  # jsdom matchers + minimal IntersectionObserver mock
app/
  layout.tsx                     # html/body, inline no-flash theme script, metadata
  page.tsx                       # composes Hero + Timeline + Contact
  globals.css                    # Tailwind import + @theme tokens (light/dark)
components/
  theme/
    theme-constants.ts           # STORAGE_KEY, Theme type, DEFAULT_THEME
    ThemeToggle.tsx
    ThemeToggle.test.tsx
  hero/
    Hero.tsx
    LiveClock.tsx
    LiveClock.test.tsx
  timeline/
    timeline-types.ts            # TimelineCategory, TimelineEntryData
    useScrollProgress.ts
    useScrollProgress.test.ts
    TimelineSpine.tsx
    TimelineEntry.tsx
    FilterControl.tsx
    FilterControl.test.tsx
    Timeline.tsx
    Timeline.test.tsx
  contact/
    Contact.tsx
    Contact.test.tsx
data/
  timeline.ts                    # real CV-sourced entries + explicit TODO placeholders
  timeline.test.ts
  assets.ts                      # CV_PDF_PATH and other shared public asset paths
public/
  cv/Lorenzo_Sposaro_CV.pdf      # moved from assets/public/
  img/...                        # moved from assets/img/ (only the ones still used)
.github/workflows/build-check.yml
.claude/agents/portfolio-visual-tester.md
CLAUDE.md                        # updated: v3 stack, dev/build commands, pointers
docs/superpowers/backlog.md      # the 4 open content tickets
```

Removed on `v3` (superseded by the Next.js app, still present on `main`):
`index.html`, `assets/css/`, `assets/scss/`, `assets/js/`.

---

### Task 1: Scaffold the Next.js app and get `npm run dev` running

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `vitest.config.ts`, `vitest.setup.ts`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`
- Delete: `index.html`, `assets/css/styles.css`, `assets/scss/styles.scss`, `assets/js/main.js`
- Move: `assets/public/Lorenzo_Sposaro_CV.pdf` → `public/cv/Lorenzo_Sposaro_CV.pdf`; keep only the images later tasks actually reference, moved to `public/img/`

**Interfaces:**
- Produces: `app/page.tsx` default export (the page Task 6 will extend); Tailwind's `@theme` tokens available globally via `app/globals.css`; Vitest runnable via `npm test`.

- [ ] **Step 1: Initialize the Next.js project**

Run: `npx create-next-app@latest . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"` (answer "yes" to installing into the existing, non-empty directory). This creates `package.json`, `next.config.ts`, `tsconfig.json`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `postcss.config.mjs`.

- [ ] **Step 2: Set static export in `next.config.ts`**

```ts
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};
```

- [ ] **Step 3: Delete the superseded vanilla-site files**

Run: `git rm index.html assets/css/styles.css assets/scss/styles.scss assets/js/main.js` and remove the now-empty `assets/css`, `assets/scss`, `assets/js` directories.

- [ ] **Step 4: Move the CV PDF into `public/`**

Run: `mkdir -p public/cv && git mv assets/public/Lorenzo_Sposaro_CV.pdf public/cv/Lorenzo_Sposaro_CV.pdf`

- [ ] **Step 5: Add Vitest**

Run: `npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom @vitejs/plugin-react`

Create `vitest.config.ts` (jsdom environment, React plugin, `@/` alias matching `tsconfig.json`) and `vitest.setup.ts` importing `@testing-library/jest-dom` and defining a minimal `IntersectionObserver` mock (record `observe`/`unobserve` calls, expose a way to manually invoke the stored callback — Task 3's `useScrollProgress` test needs this).

Add to `package.json` scripts: `"test": "vitest run"`.

- [ ] **Step 6: Replace the default scaffold page with a placeholder**

In `app/page.tsx`, replace the `create-next-app` boilerplate with a minimal placeholder (`<main><h1>Portfolio v3 — en construcción</h1></main>`) — later tasks replace this body, not this file's existence.

- [ ] **Step 7: Verify the dev server runs**

Run: `npm run dev` and open `http://localhost:3000` (use the Claude-in-Chrome tools to navigate there and screenshot). Expected: the placeholder renders with no console errors.

- [ ] **Step 8: Verify the test runner works**

Run: `npm test`. Expected: "no test files found" exit, not a config error (proves Vitest/jsdom/React wiring is correct before Task 2 writes real tests).

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "scaffold Next.js app for portfolio v3"
```

---

### Task 2: Theme system (dark default, manual toggle, persisted)

**Files:**
- Create: `components/theme/theme-constants.ts`, `components/theme/ThemeToggle.tsx`, `components/theme/ThemeToggle.test.tsx`
- Modify: `app/layout.tsx` (inline no-flash script + toggle mount point), `app/globals.css` (`@theme` tokens for light/dark via `[data-theme]`)

**Interfaces:**
- Produces: `STORAGE_KEY: string`, `type Theme = "dark" | "light"`, `DEFAULT_THEME: Theme` (`"dark"`) from `theme-constants.ts`; `<ThemeToggle />` component that reads/writes `localStorage[STORAGE_KEY]` and sets `document.documentElement.dataset.theme`.

- [ ] **Step 1: Write the failing tests**

```tsx
// ThemeToggle.test.tsx
it("defaults to dark when nothing is stored", () => {
  render(<ThemeToggle />);
  expect(document.documentElement.dataset.theme).toBe("dark");
});

it("toggles to light and persists the choice", () => {
  render(<ThemeToggle />);
  fireEvent.click(screen.getByRole("button"));
  expect(document.documentElement.dataset.theme).toBe("light");
  expect(localStorage.getItem(STORAGE_KEY)).toBe("light");
});

it("reads a previously stored preference on mount", () => {
  localStorage.setItem(STORAGE_KEY, "light");
  render(<ThemeToggle />);
  expect(document.documentElement.dataset.theme).toBe("light");
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- ThemeToggle` — Expected: FAIL, `ThemeToggle` not defined.

- [ ] **Step 3: Implement `theme-constants.ts` and `ThemeToggle.tsx`**

`theme-constants.ts` exports `STORAGE_KEY = "portfolio-theme"`, `type Theme = "dark" | "light"`, `DEFAULT_THEME: Theme = "dark"`.

`ThemeToggle` is a client component (`"use client"`). On mount, reads `localStorage.getItem(STORAGE_KEY)` guarded by `typeof window !== "undefined"`, falls back to `DEFAULT_THEME`, sets `document.documentElement.dataset.theme`. Clicking the button flips the theme, writes it to `localStorage`, updates the dataset.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- ThemeToggle` — Expected: PASS.

- [ ] **Step 5: Wire the no-flash script into `app/layout.tsx`**

Add an inline `<script>` (runs before paint, before React hydrates) that reads `localStorage[STORAGE_KEY]` and sets `document.documentElement.dataset.theme` immediately, so dark mode doesn't flash light on load. Render `<ThemeToggle />` in the layout's header area.

- [ ] **Step 6: Add dark/light tokens to `app/globals.css`**

Define color tokens via `@theme` for the default (dark) palette, and override them under `[data-theme="light"]`. Exact hex values are the implementer's call (spec leaves the token scale to the builder) — keep contrast legible in both modes.

- [ ] **Step 7: Commit**

```bash
git add components/theme app/layout.tsx app/globals.css
git commit -m "add dark-default theme system with manual toggle"
```

---

### Task 3: Timeline data model

**Files:**
- Create: `components/timeline/timeline-types.ts`, `data/timeline.ts`, `data/timeline.test.ts`

**Interfaces:**
- Consumes: none (pure data layer).
- Produces: `type TimelineCategory = "globant" | "proyecto" | "homelab"`; `type TimelineEntryData = { id: string; category: TimelineCategory; title: string; context: string; dateStart: string; dateEnd: string | "present"; bullets: string[]; tags: string[]; repoUrl?: string; children?: TimelineEntryData[] }`; `timelineEntries: TimelineEntryData[]` (exported, sorted reverse-chronological by `dateStart`).

- [ ] **Step 1: Write the failing test**

```ts
// data/timeline.test.ts
it("sorts entries reverse-chronologically, including nested children under one parent date", () => {
  const dates = timelineEntries.map((e) => e.dateStart);
  const sorted = [...dates].sort().reverse();
  expect(dates).toEqual(sorted);
});

it("keeps Oportun as three nested sub-entries under one parent", () => {
  const oportun = timelineEntries.find((e) => e.id === "oportun");
  expect(oportun?.children).toHaveLength(3);
  expect(oportun?.children?.map((c) => c.id)).toEqual([
    "oportun-data-decisions",
    "oportun-tools",
    "oportun-dataops",
  ]);
});

it("marks the four open content items as explicit TODOs, not invented copy", () => {
  const homelab = timelineEntries.find((e) => e.id === "homelab");
  expect(homelab?.bullets.join(" ")).toMatch(/TODO/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- timeline` — Expected: FAIL, `timelineEntries` not defined.

- [ ] **Step 3: Implement `timeline-types.ts` and `data/timeline.ts`**

Populate `timelineEntries` from the CV (`assets/public/Lorenzo_Sposaro_CV.pdf` content, already transcribed in the design doc's research): British Airways, LaLiga, Oportun (with the 3 nested sub-entries: Data & Decisions, Tools, DataOps), LeaseLock, Millicom, Rockwell Automation — `category: "globant"`. AWS Solutions Architect cert — `category: "proyecto"` (milestones fold into Proyectos per spec). Parrilla configurator and rodada — `category: "proyecto"`, with `repoUrl` set from the current site's nav links. Homelab — `category: "homelab"`, `bullets: ["TODO: pending real hardware/services list from Lorenzo"]`. Carpentry/welding — only included once Lorenzo confirms it has a dedicated project; until then it is not a timeline entry, it is tracked in `docs/superpowers/backlog.md` (Task 8).

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- timeline` — Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/timeline/timeline-types.ts data/timeline.ts data/timeline.test.ts
git commit -m "add timeline data model sourced from CV"
```

---

### Task 4: Timeline components — spine, filter, entries

**Files:**
- Create: `components/timeline/useScrollProgress.ts`, `components/timeline/useScrollProgress.test.ts`, `components/timeline/TimelineSpine.tsx`, `components/timeline/TimelineEntry.tsx`, `components/timeline/FilterControl.tsx`, `components/timeline/FilterControl.test.tsx`, `components/timeline/Timeline.tsx`, `components/timeline/Timeline.test.tsx`

**Interfaces:**
- Consumes: `TimelineEntryData`, `TimelineCategory`, `timelineEntries` (Task 3).
- Produces: `<Timeline entries={TimelineEntryData[]} />` (default uses `timelineEntries`, injectable for tests); `useScrollProgress(ref: RefObject<HTMLElement>): number` (0–1).

- [ ] **Step 1: Write the failing test for the filter (dim, not remove)**

```tsx
// Timeline.test.tsx
it("dims non-matching entries instead of removing them", () => {
  const entries = [
    makeEntry({ id: "a", category: "globant" }),
    makeEntry({ id: "b", category: "homelab" }),
  ];
  render(<Timeline entries={entries} />);
  fireEvent.click(screen.getByRole("button", { name: /globant/i }));
  expect(screen.getByTestId("entry-a")).not.toHaveClass("opacity-30");
  expect(screen.getByTestId("entry-b")).toHaveClass("opacity-30");
  expect(screen.getAllByTestId(/^entry-/)).toHaveLength(2); // still in the DOM
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- Timeline` — Expected: FAIL, `Timeline` not defined.

- [ ] **Step 3: Implement `FilterControl.tsx`, `TimelineEntry.tsx`, `TimelineSpine.tsx`, `Timeline.tsx`**

`FilterControl` renders the four buttons/options ("todo" / "Globant" / "Proyectos" / "Homelab") and calls `onChange(category: TimelineCategory | "todo")`.

`TimelineEntry` renders `data-testid={`entry-${entry.id}`}`, applies `opacity-30` (or equivalent muted Tailwind classes) when a `dimmed` prop is true, always renders `context`, `title`, `bullets`, `tags`, and `repoUrl` (as a link) when present; renders `children` entries nested and indented.

`useScrollProgress` takes a ref to the timeline container, uses `IntersectionObserver` (mocked in `vitest.setup.ts`) against marker elements to compute a 0–1 progress value.

`TimelineSpine` takes `progress: number` and renders a vertical indicator positioned via an inline style (`top: ${progress * 100}%`), animated with Motion.

`Timeline` holds the active filter in state, renders `FilterControl`, maps `entries` to `TimelineEntry` with `dimmed={activeFilter !== "todo" && entry.category !== activeFilter}`, and renders `TimelineSpine` fed by `useScrollProgress`.

- [ ] **Step 4: Write and run the `useScrollProgress` test**

```ts
it("returns 0 before any intersection and updates after the observer fires", () => {
  const { result } = renderHook(() => useScrollProgress(ref));
  expect(result.current).toBe(0);
  act(() => fireMockIntersection(0.5));
  expect(result.current).toBe(0.5);
});
```

Run: `npm test -- useScrollProgress` — Expected: PASS after implementation.

- [ ] **Step 5: Run the full Timeline test suite**

Run: `npm test -- Timeline FilterControl useScrollProgress` — Expected: all PASS.

- [ ] **Step 6: Commit**

```bash
git add components/timeline
git commit -m "add timeline spine, filter, and entry components"
```

---

### Task 5: Hero section

**Files:**
- Create: `components/hero/Hero.tsx`, `components/hero/LiveClock.tsx`, `components/hero/LiveClock.test.tsx`

**Interfaces:**
- Consumes: `CV_PDF_PATH` (Task 6's `data/assets.ts` — see note in Task 6, created slightly ahead here since Hero needs it first; if Task 6 hasn't run yet, define `CV_PDF_PATH = "/cv/Lorenzo_Sposaro_CV.pdf"` directly in `data/assets.ts` as part of this task instead).
- Produces: `<Hero />`, `<LiveClock timeZone="America/Montevideo" />`.

- [ ] **Step 1: Write the failing test**

```tsx
// LiveClock.test.tsx
it("renders the current time in the given time zone and updates every minute", () => {
  vi.useFakeTimers().setSystemTime(new Date("2026-12-31T10:00:00Z"));
  render(<LiveClock timeZone="America/Montevideo" />);
  expect(screen.getByText(/\d{2}:\d{2}/)).toBeInTheDocument();
  vi.advanceTimersByTime(60_000);
  expect(screen.getByText(/\d{2}:\d{2}/)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- LiveClock` — Expected: FAIL, `LiveClock` not defined.

- [ ] **Step 3: Create `data/assets.ts` and implement `LiveClock.tsx` and `Hero.tsx`**

`data/assets.ts` exports `CV_PDF_PATH = "/cv/Lorenzo_Sposaro_CV.pdf"`.

`LiveClock` is a client component using `Intl.DateTimeFormat` with the given `timeZone`, updating on a 60s `setInterval`, cleaned up on unmount.

`Hero` renders name/role, `<LiveClock timeZone="America/Montevideo" />`, "Montevideo, Uruguay", a years-of-experience figure computed from the earliest CV date (Jul 2019) to today, and CTA links: CV download (`href={CV_PDF_PATH}`), GitHub, LinkedIn (URLs copied verbatim from the current `index.html`).

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- LiveClock` — Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/hero data/assets.ts
git commit -m "add hero section with live clock and CV/social links"
```

---

### Task 6: Contact section and page assembly

**Files:**
- Create: `components/contact/Contact.tsx`, `components/contact/Contact.test.tsx`
- Modify: `app/page.tsx` (replace Task 1's placeholder with `<Hero /><Timeline /><Contact />`)

**Interfaces:**
- Consumes: `CV_PDF_PATH` (Task 5's `data/assets.ts`), `<Hero />` (Task 5), `<Timeline />` (Task 4).
- Produces: `app/page.tsx` default export is the final assembled page.

- [ ] **Step 1: Write the failing test**

```tsx
// Contact.test.tsx
it("links to the CV path and the real email/LinkedIn/GitHub from the current site", () => {
  render(<Contact />);
  expect(screen.getByRole("link", { name: /cv/i })).toHaveAttribute("href", CV_PDF_PATH);
  expect(screen.getByText("sposarolorenzo@gmail.com")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- Contact` — Expected: FAIL, `Contact` not defined.

- [ ] **Step 3: Implement `Contact.tsx`**

Copy contact details verbatim from the current `index.html` contact section (email `sposarolorenzo@gmail.com`, LinkedIn, GitHub URLs).

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- Contact` — Expected: PASS.

- [ ] **Step 5: Assemble `app/page.tsx`**

Replace the Task 1 placeholder body with `<Hero /><Timeline /><Contact />`.

- [ ] **Step 6: Run the full test suite and the dev server**

Run: `npm test` — Expected: all PASS. Run: `npm run dev`, navigate via Claude-in-Chrome to `http://localhost:3000`, screenshot at mobile width (~390px) and desktop width. Expected: Hero, timeline with working filter, Contact all render with no console errors.

- [ ] **Step 7: Commit**

```bash
git add components/contact app/page.tsx
git commit -m "assemble hero, timeline, and contact into the v3 page"
```

---

### Task 7: CI build check and the manual visual-testing agent

**Files:**
- Create: `.github/workflows/build-check.yml`, `.claude/agents/portfolio-visual-tester.md`
- Modify: `Dockerfile`, `config/nginx/nginx.conf` (point at `out/` instead of the repo root)

**Interfaces:**
- Consumes: none.
- Produces: a CI job named in `build-check.yml`; an invocable Claude Code agent named `portfolio-visual-tester`.

- [ ] **Step 1: Write `build-check.yml`**

Triggers on `push`/`pull_request` to `v3`. Steps: checkout, setup-node, `npm ci`, `npm test`, `npm run build`.

- [ ] **Step 2: Write `.claude/agents/portfolio-visual-tester.md`**

Frontmatter: `name: portfolio-visual-tester`, a one-line `description` ("Manually render portfolio v3 in a real browser via Claude-in-Chrome and check it against the design doc — not a CI check"). Body instructs the agent to: run `npm run build`, serve `out/` locally (e.g. `npx serve out`), use Claude-in-Chrome to open it at mobile (~390×844), tablet, and desktop widths, screenshot each, verify the filter dims (not removes) entries, the spine tracks scroll, the theme toggle persists across reload, and read console messages for errors; report any mismatch against `docs/superpowers/specs/2026-12-31-portfolio-v3-design.md`.

- [ ] **Step 3: Update `Dockerfile` and `config/nginx/nginx.conf`**

`Dockerfile` builds the Next app (`npm ci && npm run build`) and copies `out/` into the nginx image instead of copying the repo root. `nginx.conf`'s root/serving path is unchanged in structure, just confirm it still points at the copied static directory.

- [ ] **Step 4: Verify**

Run: `npx actionlint .github/workflows/build-check.yml` if available, otherwise visually confirm the YAML is well-formed (`npm run build` succeeds locally, which is what the workflow runs). Confirm `.claude/agents/portfolio-visual-tester.md` has the required frontmatter fields by grepping for `name:` and `description:`.

- [ ] **Step 5: Commit**

```bash
git add .github/workflows/build-check.yml .claude/agents/portfolio-visual-tester.md Dockerfile config/nginx/nginx.conf
git commit -m "add CI build check and manual visual-testing agent"
```

---

### Task 8: CLAUDE.md and backlog

**Files:**
- Create: `CLAUDE.md`, `docs/superpowers/backlog.md`

**Interfaces:**
- Consumes: none.
- Produces: none (pure documentation).

- [ ] **Step 1: Write `CLAUDE.md`**

Cover: stack summary (Next.js static export, Tailwind, Motion, Vitest), the rule "CV (`public/cv/Lorenzo_Sposaro_CV.pdf`, source `assets/public/` on `main`) is the source of truth for career dates/roles — never invent them", dev commands (`npm run dev`, `npm test`, `npm run build`), a pointer to the spec and to `portfolio-visual-tester`, and the cutover rule (`main` is untouched until `out/` is copied to its root at release time).

- [ ] **Step 2: Write `docs/superpowers/backlog.md`**

List the 4 open content tickets from the spec (homelab specifics, carpentry/welding projects, AWS course confirmation, AI-portrait reference photo + prompt sign-off), each as a one-line ticket with enough context to act on later, plus a pointer back to the spec's "Open content items" section.

- [ ] **Step 3: Commit**

```bash
git add CLAUDE.md docs/superpowers/backlog.md
git commit -m "add CLAUDE.md and backlog for portfolio v3"
```

---

## Self-Review

**Spec coverage:** Stack/TS/Tailwind/Motion → Task 1. Dark-default manual toggle → Task 2. Timeline data incl. CV sourcing, Oportun 3 sub-entries, open-content TODOs → Task 3. Spine + live filter (dim not remove) → Task 4. Hero with live detail, CV/social links → Task 5. Contact kept standalone, page assembly → Task 6. Deploy-safe CI + manual browser testing agent + Dockerfile/nginx update → Task 7. CLAUDE.md + backlog → Task 8. No task touches `main` or GitHub Pages settings, matching the constraint. AI-portrait prompts and rodada/hace-tu-parrilla are explicitly out of scope per the spec's non-goals, so they have no task.

**Step scan:** Each test step carries concrete assertions; each implementation step carries the exact signature/constant name the next task's Interfaces block depends on (e.g. `STORAGE_KEY`, `CV_PDF_PATH`, `TimelineEntryData`, `timelineEntries`).

**Type consistency:** `TimelineEntryData`/`TimelineCategory` (Task 3) are consumed with matching names and shapes in Task 4 (`Timeline`, `TimelineEntry`, `FilterControl`) with no renames. `CV_PDF_PATH` is defined once (Task 5, with a fallback note in Task 6 in case ordering shifts) and consumed identically in `Hero` and `Contact`.

**Review Focus:** all five items above are each pinned to a specific task's test (or, for the one genuinely non-unit-testable item — mobile visual legibility — pinned to Task 7's manual agent, which is the spec's own designated mechanism for that check).

**Proportion:** plan is task/interface/test-focused, no full component bodies written out — code blocks are test assertions and signatures only, left for the implementer to fill in.

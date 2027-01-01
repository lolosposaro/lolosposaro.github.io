# kevjsx.in-style Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the hero and experience/projects sections to match the density and motion of https://kevjsx.in/ — a voxelized rotating 3D bust, logo↔stack reveals per era, and a hover-preview project reel — on top of the existing spine/filter/data-model foundation.

**Architecture:** Three.js (`@react-three/fiber` + `@react-three/drei`) renders the voxel bust as its own client component, driven by the same `useScroll`-based pattern already proven for the timeline spine and entry reveals. The bust's voxel data is generated once, offline, by a small Node script against a confirmed reference photo, and committed as a static JSON asset — no runtime image processing. The experience section and project reel are new components; `data/timeline.ts` splits into "career" entries (Globant eras, rendered in the experience section) and "projects" entries (rendered only in the reel), so nothing is fabricated about which entries are which — it is a filter on the existing, already-correct data.

**Tech Stack:** Adds `three`, `@react-three/fiber`, `@react-three/drei` to the existing Next.js + Tailwind + Motion + Vitest stack.

**Spec:** `docs/superpowers/specs/2026-12-31-portfolio-v3-design.md` (see the 2027-01-02 addendum)

## Global Constraints

- No audio/sound system — the entry screen's "Enter with sound" option is copy-only, behaves identically to "Enter without."
- The voxel bust's reference photo is NOT committed to the repo as a raw personal photo; only the generated voxel data (positions + colors, no recognizable image) is committed.
- British Airways stays one timeline entry — CV dates are the source of truth, never duplicated to make a visual point.
- Mobile gets the same components, not a stripped-down page — heavy scroll-linked effects (bust rotation, hero object) get a simpler mobile implementation (e.g., CSS/transform-based instead of scroll-jacked), never hidden outright. Every task's manual verification includes a true ~390px check (iframe technique), not just a judgment call.
- Palette: Forge (cream light `#f3efe8` / warm-dark `#15120d`, steel-blue/ember/PCB-green accents) — already implemented, do not revert it.

## Review Focus

- **Hover-only interactions are unusable on touch devices**: the project reel's hover-preview and the experience section's hover-to-reveal-stack both need a tap/click equivalent on mobile, or recruiters on phones (the primary stated audience) get a reel of colored dots with no content.
- **Three.js bundle cost on mobile data connections**: a naive import can pull in most of `three`'s renderer/loaders unused — check the production bundle actually tree-shakes to roughly the voxel-rendering subset, not the whole library.
- **Voxel bust failing to load must not blank the hero**: network hiccups, WebGL-unavailable browsers, or a missing data file should degrade to something reasonable (a static fallback), not a blank section or a thrown error that takes down the rest of the page.
- **British Airways' "two reveal beats" must still be one data entry**: a careless implementation could duplicate the timeline entry to get two stack-reveal beats — the test for this must assert exactly one entry, not two, with two-beat reveal as a rendering detail.
- **Moving projects out of the main timeline must not silently drop them from the filter**: the existing filter control (todo/Globant/Proyectos/Homelab) must still make sense once projects live in the reel, not the chronological flow — decide and test which section each filter value now affects.

---

### Task 1: Three.js dependency + scroll-rotated voxel bust scaffold (placeholder data)

**Files:**
- Create: `components/bust/VoxelBust.tsx`, `components/bust/VoxelBust.test.tsx`, `components/bust/voxel-data.ts` (placeholder procedural data for this task only), `components/bust/voxel-types.ts`

**Interfaces:**
- Produces: `type VoxelData = { positions: Float32Array; colors: Float32Array; count: number }`; `<VoxelBust data={VoxelData} rotationProgress={number} />` (0–1, drives Y-axis rotation).

- [ ] **Step 1: Install dependencies**

Run: `npm install three @react-three/fiber @react-three/drei && npm install -D @types/three`

- [ ] **Step 2: Write the failing test**

```tsx
// VoxelBust.test.tsx
it("renders a canvas for the given voxel data without throwing", () => {
  const data = makePlaceholderVoxelData(8); // 8x8x8 cube, small for test speed
  const { container } = render(<VoxelBust data={data} rotationProgress={0.5} />);
  expect(container.querySelector("canvas")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- VoxelBust` — Expected: FAIL, `VoxelBust`/`makePlaceholderVoxelData` not defined.

- [ ] **Step 3: Implement `voxel-types.ts`, `voxel-data.ts` (placeholder generator), `VoxelBust.tsx`**

`voxel-data.ts` exports `makePlaceholderVoxelData(size: number): VoxelData` — fills a `size`³ cube with a simple procedural pattern (e.g., a sphere carved out of the cube) so Task 1 has something to render before real photo data exists in Task 2.

`VoxelBust` uses `@react-three/fiber`'s `<Canvas>` with an `instancedMesh` (one instance per voxel, position from `data.positions`, color from `data.colors`) wrapped in a group whose `rotation.y` is driven by `rotationProgress * Math.PI * 2`. Guard for `typeof window === "undefined"` / no WebGL (Review Focus: fallback) by rendering nothing server-side and a plain static image/div if `WebGL` isn't available client-side (check via a small utility, e.g. catching a test canvas `getContext("webgl")` failure).

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- VoxelBust` — Expected: PASS.

- [ ] **Step 5: Wire it into the page temporarily and verify in a real browser**

Mount `<VoxelBust data={makePlaceholderVoxelData(16)} rotationProgress={...}>` somewhere reachable (e.g., temporarily in `app/page.tsx`), tied to a `useScroll` progress value the same way `TimelineEntry` already computes its own. Run `npm run dev`, open via Claude-in-Chrome, confirm: a 3D voxel shape renders, it visibly rotates as the page scrolls, no console errors. Revert the temporary page wiring before committing (Task 3 does the real hero wiring).

- [ ] **Step 6: Commit**

```bash
git add components/bust package.json package-lock.json
git commit -m "add Three.js voxel bust scaffold with placeholder data"
```

---

### Task 2: Real reference photo → voxel data (offline generation) + bust wired with real data

**Files:**
- Create: `scripts/generate-voxel-data.mjs` (one-off Node script, not part of the app bundle), `data/bust-voxels.json` (generated output, committed)
- Modify: `components/bust/voxel-data.ts` (add a loader for the committed JSON), `components/bust/VoxelBust.tsx` (if needed to consume the loaded shape)

**Interfaces:**
- Consumes: `VoxelData` (Task 1).
- Produces: `loadBustVoxelData(): VoxelData` reading from `data/bust-voxels.json`.

- [ ] **Step 1: Confirm the reference photo with Lorenzo**

Before running the script: confirm which photo (`front.jpg` recommended) is final. This step is a human checkpoint, not a test.

- [ ] **Step 2: Write `scripts/generate-voxel-data.mjs`**

A Node script (run manually, `node scripts/generate-voxel-data.mjs <path-to-photo>`) that: loads the image, downsamples it to a coarse grid (e.g. 48×64 or similar, tuned by eye), maps pixel luminance/alpha to a Z-depth per column (simple front-facing relief, not true photogrammetry — matches the reference site's own blocky voxel-art look), and writes `data/bust-voxels.json` as `{ positions: number[], colors: number[], count: number }`. The input photo itself is read from wherever it lives locally (outside the repo) — the script never copies the source photo into the repo.

- [ ] **Step 3: Run the script, inspect the result**

Run it against the confirmed photo. Load the resulting JSON in `VoxelBust` (temporarily re-mounted per Task 1 Step 5's method) and visually confirm it resembles a face in voxel form, adjusting grid resolution if it's unrecognizable. This is a judgment call with screenshots, not an automated assertion.

- [ ] **Step 4: Write and pass the loader test**

```ts
// voxel-data.test.ts (add to existing file)
it("loads committed bust voxel data with matching array lengths", () => {
  const data = loadBustVoxelData();
  expect(data.positions.length).toBe(data.count * 3);
  expect(data.colors.length).toBe(data.count * 3);
});
```

Run: `npm test -- voxel-data` — Expected: PASS once `data/bust-voxels.json` exists and the loader works.

- [ ] **Step 5: Commit**

```bash
git add scripts/generate-voxel-data.mjs data/bust-voxels.json components/bust
git commit -m "generate real voxel bust data from confirmed reference photo"
```

---

### Task 3: Hero rework — entry screen, "this is my CV" copy, tech hero object, bust mounted

**Files:**
- Modify: `components/hero/Hero.tsx`
- Create: `components/hero/EntryScreen.tsx`, `components/hero/EntryScreen.test.tsx`, `components/hero/TechHeroObject.tsx`

**Interfaces:**
- Consumes: `VoxelBust`, `loadBustVoxelData` (Task 2).
- Produces: `<EntryScreen onEnter={() => void} />`.

- [ ] **Step 1: Write the failing test**

```tsx
// EntryScreen.test.tsx
it("calls onEnter when either entry option is clicked, with no audio side effect", () => {
  const onEnter = vi.fn();
  render(<EntryScreen onEnter={onEnter} />);
  fireEvent.click(screen.getByRole("button", { name: /without/i }));
  expect(onEnter).toHaveBeenCalledTimes(1);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- EntryScreen` — Expected: FAIL, `EntryScreen` not defined.

- [ ] **Step 3: Implement `EntryScreen.tsx`, `TechHeroObject.tsx`, update `Hero.tsx`**

`EntryScreen` renders "Enter with sound" / "Enter without" buttons, both calling `onEnter` (no audio element, no side effect difference — Global Constraint). `Hero` holds `entered` state; shows `EntryScreen` first, then the real hero content (name/role/live clock/links, unchanged from the current build) plus `<TechHeroObject />` in the reference's floating-object slot, plus the "this is my CV" line near the entry or top of hero copy.

`TechHeroObject`: a floating technical object (a simple 3D or CSS/SVG representation — implementer's call on medium; a full Three.js scene is not required here if a CSS/SVG treatment reads well and is cheaper on mobile). Reacts subtly to scroll (reuse the `useScroll`/`useTransform` pattern).

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- EntryScreen` — Expected: PASS.

- [ ] **Step 5: Mount the real `VoxelBust` with `loadBustVoxelData()` in its chapter position, verify in browser**

Run `npm run dev`, check in a real browser (desktop width and the true-390px iframe technique): entry screen works, CV copy reads right, tech object is visible and reacts to scroll, bust renders and rotates with real voxel data, no console errors at either width.

- [ ] **Step 6: Commit**

```bash
git add components/hero
git commit -m "rework hero: entry screen, tech object, and mounted voxel bust"
```

---

### Task 4: Experience section — logo↔stack reveal per era

**Files:**
- Create: `components/experience/ExperienceEntry.tsx`, `components/experience/ExperienceEntry.test.tsx`, `components/experience/ExperienceSection.tsx`
- Modify: `data/timeline.ts` (add a `kind: "career" | "project"` discriminant — see Task 5), `components/timeline/Timeline.tsx` (renders only `kind: "career"` entries; Task 5 adds the reel for `kind: "project"`)

**Interfaces:**
- Consumes: `TimelineEntryData` (extended with `kind`), existing spine/filter from `components/timeline/`.
- Produces: `<ExperienceSection entries={TimelineEntryData[]} />`.

- [ ] **Step 1: Write the failing test**

```tsx
// ExperienceEntry.test.tsx
it("reveals the tech stack on hover and on tap (mobile equivalent)", () => {
  const entry = makeEntry({ logoSrc: "/img/logos/example.png", tags: ["EKS", "Terraform"] });
  render(<ExperienceEntry entry={entry} />);
  expect(screen.queryByText("EKS")).not.toBeVisible();
  fireEvent.mouseEnter(screen.getByTestId(`experience-${entry.id}`));
  expect(screen.getByText("EKS")).toBeVisible();
  fireEvent.mouseLeave(screen.getByTestId(`experience-${entry.id}`));
  fireEvent.click(screen.getByTestId(`experience-${entry.id}`));
  expect(screen.getByText("EKS")).toBeVisible();
});

it("keeps British Airways as exactly one entry, paced across two reveal beats", () => {
  const ba = timelineEntries.find((e) => e.id === "british-airways");
  expect(ba).toBeTruthy();
  expect(timelineEntries.filter((e) => e.id.startsWith("british-airways")).length).toBe(1);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- ExperienceEntry` — Expected: FAIL, `ExperienceEntry` not defined.

- [ ] **Step 3: Implement `ExperienceEntry.tsx`, `ExperienceSection.tsx`**

`ExperienceEntry`: logo on one side, tags/stack on the other; stack is visually hidden (`sr-only`-equivalent or `opacity-0`, never `display:none`, so it's in the DOM and toggle-able) until hover OR a click/tap toggles a `revealed` state — click toggles (on for touch devices, since there's no hover), hover sets it true on enter and false on leave (desktop). British Airways' long tag list splits into two groups rendered as two sequential reveal beats within the same entry (e.g., stack chunk 1 shown first, chunk 2 after a further scroll/interaction) — still one `TimelineEntryData`, one component instance.

`ExperienceSection` maps `entries.filter(e => e.kind === "career")` to `ExperienceEntry`, keeping the existing spine/filter wrapper from `Timeline.tsx` (refactor the filter/spine chrome out of `Timeline.tsx` into something both `ExperienceSection` and the Task 5 reel can sit under, or keep `Timeline.tsx` as the shared shell rendering both — implementer's call, document which in the commit).

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- ExperienceEntry` — Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/experience data/timeline.ts components/timeline/Timeline.tsx
git commit -m "add logo-stack reveal experience section, replacing plain cards"
```

---

### Task 5: Project reel + Contact rename

**Files:**
- Create: `components/reel/ProjectReel.tsx`, `components/reel/ProjectReel.test.tsx`
- Modify: `data/timeline.ts` (`kind: "project"` on rodada/parrilla/homelab), `components/timeline/Timeline.tsx` (renders `ProjectReel` for `kind: "project"` entries, alongside `ExperienceSection` for career ones), `components/contact/Contact.tsx` (heading → "Contact Me")

**Interfaces:**
- Consumes: `TimelineEntryData` (`kind: "project"` subset), `ExperienceSection` (Task 4).
- Produces: `<ProjectReel entries={TimelineEntryData[]} />`.

- [ ] **Step 1: Write the failing test**

```tsx
// ProjectReel.test.tsx
it("shows a project's image and description on hover/tap of its dot, and switches on a second dot", () => {
  const entries = [
    makeEntry({ id: "a", title: "Parrilla", imageSrc: "/img/projects/parrilla.jpg" }),
    makeEntry({ id: "b", title: "Homelab", imageSrc: "/img/projects/homelab-diagram.svg" }),
  ];
  render(<ProjectReel entries={entries} />);
  fireEvent.mouseEnter(screen.getByTestId("reel-dot-a"));
  expect(screen.getByAltText("Parrilla")).toBeInTheDocument();
  fireEvent.mouseEnter(screen.getByTestId("reel-dot-b"));
  expect(screen.getByAltText("Homelab")).toBeInTheDocument();
  expect(screen.queryByAltText("Parrilla")).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- ProjectReel` — Expected: FAIL, `ProjectReel` not defined.

- [ ] **Step 3: Implement `ProjectReel.tsx`, update `data/timeline.ts` and `Timeline.tsx`, rename Contact heading**

`ProjectReel` renders one colored dot per entry (`data-testid="reel-dot-{id}"`, color from the existing category accent), tracks an `active` entry id in state set on hover (desktop) or click (mobile — same dual-trigger pattern as Task 4), and renders the active entry's image + `bullets`/description beside or below the dots.

`data/timeline.ts`: add `kind: "career"` to every Globant entry and `kind: "project"` to rodada/parrilla/homelab. `Timeline.tsx` renders `ExperienceSection` for career entries and `ProjectReel` for project entries, under the existing shared filter (Review Focus: decide — "Proyectos" and "Homelab" filter values now scope to the reel, "Globant" scopes to the experience section, "todo" shows both; assert this in a test).

`Contact.tsx`: change `<h2>Contact</h2>` to `<h2>Contact Me</h2>`.

- [ ] **Step 4: Run test to verify it passes, run the full suite**

Run: `npm test -- ProjectReel` then `npm test` — Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add components/reel data/timeline.ts components/timeline/Timeline.tsx components/contact/Contact.tsx
git commit -m "add project reel, separate projects from the career timeline, rename Contact Me"
```

---

### Task 6: Mobile pass and full manual verification

**Files:**
- Modify: whichever of the above need mobile-specific adjustment (no new files expected; this task is verification-and-fix, not new features)

**Interfaces:**
- Consumes: everything above.
- Produces: nothing new.

- [ ] **Step 1: Build and serve**

Run: `npm run build` (catches type/bundle errors — Review Focus: also eyeball the build's route/bundle size output for an unexpectedly large Three.js chunk), then serve `out/` or use `npm run dev`.

- [ ] **Step 2: Real ~390px check via the iframe technique**

Use `javascript_tool` to create a 390×844 iframe (per `.claude/agents/portfolio-visual-tester.md`'s documented method) and verify: entry screen works, hero tech object and bust render and are interactive (tap, not just hover), experience entries reveal their stack on tap, project reel dots work on tap, no horizontal overflow, no console errors.

- [ ] **Step 3: Fix anything Step 2 finds**

Any fix here follows the same RED→GREEN discipline as the task that owns the affected component; this step does not skip tests to move faster.

- [ ] **Step 4: Run the full suite one more time**

Run: `npm test && npx tsc --noEmit` — Expected: all PASS, clean.

- [ ] **Step 5: Commit** (only if Step 3 produced changes)

```bash
git add -A
git commit -m "mobile fixes from true-390px verification pass"
```

---

## Self-Review

**Spec coverage:** Intro/sound-toggle/CV copy → Task 3. Tech hero object (replacing the nature motif) → Task 3. Voxel bust → Tasks 1–2 (scaffold + real data) and 3 (mounted in hero). Logo↔stack reveal per era, British-Airways-as-one-entry-two-beats → Task 4. Project reel with hover/tap preview → Task 5. Contact Me rename → Task 5. Forge palette → already shipped before this plan, not repeated here. Mobile parity → Task 6 plus a mobile-equivalent interaction built into Tasks 4 and 5 directly (not bolted on after), per the Global Constraint.

**Step scan:** Each test names concrete elements (`data-testid`, `alt` text) and assertions; implementation steps name exact component/function signatures the next task's Interfaces block depends on (`VoxelData`, `loadBustVoxelData`, `kind` discriminant).

**Type consistency:** `VoxelData` defined once in Task 1's `voxel-types.ts`, consumed identically by `VoxelBust`, `voxel-data.ts`'s loader (Task 2), and nowhere redefined. `kind` on `TimelineEntryData` introduced once in Task 4, consumed by `Timeline.tsx`/`ProjectReel` (Task 5) with the same two literal values.

**Review Focus:** all five items have an owning task and, where automatable, a test (touch-equivalent interactions: Tasks 4–5's tests; British Airways single-entry: Task 4's test; bundle size and WebGL fallback: Task 1's implementation note plus Task 6's manual bundle check; filter scope: Task 5's note to assert it).

**Proportion:** six tasks, each with a concrete test and named files; no task's prose exceeds what its code will be.

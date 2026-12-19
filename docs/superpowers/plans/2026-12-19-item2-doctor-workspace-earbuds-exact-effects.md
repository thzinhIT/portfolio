# Item 02 (`Doctor Workspace`) — 1:1 `diegogomes.nl` (`#case-earbuds` & `reel--er`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans (or `dispatching-parallel-agents` when chosen by the user) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade Item 02 (`Doctor Workspace`) across its Selected Work reel, `100svh` Hero reel, and Case Detail page (`/version-3?case=doctor-workspace` & `/version-3/work/doctor-workspace`) to match `#case-earbuds` and `reel--er` on `https://diegogomes.nl/` 1:1 using official `doctorworkspace.com` vector brand geometry and 5 cropped desktop UI screenshots.

**Architecture:** Extract the official 15-path `doctorworkspace.com` SVG logo into a pure, unit-tested vector geometry module (`dw-brand-geometry.ts`) alongside 5 cropped `16:10` desktop UI PNGs (`public/work/dw-show-1..5.png`) and numeric results metrics (Task 1). In parallel/disjoint files, append exact `#case-earbuds` & `.reel--er` styles to `v3.css` (Task 2), upgrade `DoctorWorkspaceReel` in `v3-work-reels.tsx` + `v3-case-detail.tsx` with the `14.8s` GSAP choreography, 3D tilt, Hold-to-Dive speed boost, and bottom `.vs-num-bar -> The result` layout (Task 3), and rebuild `showcase-doctor-workspace.tsx` with all 5 `#case-earbuds` interactive figures `FIG. 02.1`–`02.5` (Task 4).

**Tech Stack:** Next.js 16.4.6 (`output: "export"`), React 19, TypeScript (strict), GSAP 3.15, Canvas 2D (`Path2D`), SVG Bezier physics, existing `soundEngine` & `useCaseScrollFrame`.

**Spec:** `docs/superpowers/specs/2026-12-19-item2-doctor-workspace-earbuds-exact-effects-design.md`

## Global Constraints

- Zero new dependencies in `package.json`.
- Works identically in both `mode="overlay"` (`V3WorkModal` internal `rootRef` scroller) and `mode="page"` (`/version-3/work/doctor-workspace` `window` scroller).
- Obey `soundEngine.isEnabled()` — never auto-unmute audio.
- Pause offscreen rAF/GSAP loops via `IntersectionObserver` / `useCaseScrollFrame` and kill all GSAP timelines, tweens, and timers on unmount.
- Mobile `375px` safe (`overflow-x: clip`, zero horizontal document overflow) and `prefers-reduced-motion: reduce` compliant (`.er-build.is-still`, instant `.er-fix` snap, static front `.er-show`).
- Must pass all `node --test` suites, `npx eslint` (0 errors, 0 warnings), and `npm run build` (Next.js 16 TypeScript + 13/13 static SSG pages).

## Review Focus

- **Non-finite, zero, or extreme off-screen pointer deltas during `.er-fix` anchor drag:** Pulling any of the 12 anchors with `(0, 0)`, `NaN`/`Infinity`, or `±10000px` must never emit `NaN` in SVG `d` attributes or leave points displaced after `resetDwModel`; `deformDwModel` bounds displacement via `hyperbolicPull(dx, dy, 120)` + `gaussianFalloff(distSq, 5200)`. (Pinned by unit test in Task 1.)
- **SVG command conversion (`M`, `L`, `H`, `V`, `C`, `Z`) on the official `Dw` monogram:** Converting `D`-arch and `w`-mark paths into `{ a, b, c1?, c2? }` segments must keep every coordinate finite, preserve closed contours (`...Z`), and align with the 13-letter wordmark transform `translate(-108.53 -117.73) scale(1.3245)`. (Pinned by unit test in Task 1.)
- **Full-bleed `380svh` `.er-build` sticky behavior across overlay & standalone page scrollers:** `.er-build` must span `100%` width without `overflow: hidden` ancestors, scrub smoothly via `useCaseScrollFrame` `stickyProgress`, and collapse to `.er-build.is-still` (`aspect-ratio: 16 / 9`, drawn at `progress = 1`) when `prefers-reduced-motion: reduce` is active. (Pinned in Task 2 & Task 4.)
- **Rapid pointer sweep across `.er-cols--flood` swatches:** Sweeping rapidly across all 4 colour columns must stack `clip-path: circle()` layers cleanly, commit the base background color and prune `.erfl-l` child layers only when the newest tween completes, and `overwrite: true` the WCAG ratio tween so contrast readout and ground color never drift out of sync. (Pinned in Task 4.)
- **Hero `DOCTOR WORKSPACE` title legibility over `reel--er`:** In `variant="hero"`, `.er-field svg` frames into the upper half of the stage and `.er-type` uses `#0E0E10` dark ground (`#F6F4F1` ink) so the bottom-left hero title stays legible on both `375px` mobile and `1440px` desktop. (Pinned in Task 2 & Task 3.)

---

### Task 1: Official `Doctor workspace` Vector Geometry Module, Numeric Metrics & 5 Cropped Desktop UI PNGs

**Files:**
- Create: `app/version-3/components/dw-brand-geometry.ts`
- Test: `app/version-3/components/dw-brand-geometry.test.mjs`
- Modify: `app/version-3/data/v3-case-studies.ts`
- Modify: `app/version-3/data/v3-case-studies.test.mjs`
- Create: `public/work/dw-show-1.png`, `public/work/dw-show-2.png`, `public/work/dw-show-3.png`, `public/work/dw-show-4.png`, `public/work/dw-show-5.png`

**Interfaces:**
- Consumes: `hyperbolicPull`, `gaussianFalloff`, `clamp` from `app/version-3/components/case-detail/case-motion.ts`
- Produces:
  - `export interface DwPoint { x: number; y: number; hx: number; hy: number }`
  - `export interface DwSegment { a: DwPoint; b: DwPoint; c1?: DwPoint; c2?: DwPoint }`
  - `export interface DwContour { id: "d-arch" | "w-mark"; segs: readonly DwSegment[] }`
  - `export interface DwBrandMarkModel { contours: readonly [DwContour, DwContour]; anchors: readonly DwPoint[]; handles: readonly DwPoint[]; all: readonly DwPoint[] }`
  - `export const DW_MARK_RADIUS = 78`
  - `export const DW_WORDMARK_TRANSFORM = { tx: -108.53, ty: -117.73, scale: 1.3245 } as const`
  - `export const DW_LOCKUP_VIEWBOX = "-76 -86 472 188"`
  - `export const DW_LOCKUP_CENTER_X = 159`
  - `export const DW_WORDMARK_PATHS: readonly string[]` (13 official `logo-light.svg` wordmark paths sorted row-by-row left-to-right: 5 `o-c-t-o-r` paths then 8 `o-r-k-s-p-a-c-e` paths)
  - `export const DW_STATIC_MARK_PATHS: readonly [string, string]`
  - `export function createDwBrandMarkModel(): DwBrandMarkModel`
  - `export function contourToSvgPath(contour: DwContour): string`
  - `export function modelToSvgPaths(model: DwBrandMarkModel): [string, string]`
  - `export function modelToHandleLinesPath(model: DwBrandMarkModel): string`
  - `export function traceDwContourOnCanvas(ctx: Pick<CanvasRenderingContext2D, "moveTo" | "lineTo" | "bezierCurveTo" | "closePath">, contour: DwContour): void`
  - `export function deformDwModel(model: DwBrandMarkModel, anchorIdx: number, rawDx: number, rawDy: number, strength?: number, maxPull?: number, sigmaSq?: number): { pulledX: number; pulledY: number; anchorX: number; anchorY: number }`
  - `export function resetDwModel(model: DwBrandMarkModel): void`
  - `export function formatSignedCoord(val: number): string`

- [ ] **Step 1: Write failing unit tests in `app/version-3/components/dw-brand-geometry.test.mjs` and update `app/version-3/data/v3-case-studies.test.mjs`**

```js
import test from "node:test";
import assert from "node:assert/strict";
import {
  DW_MARK_RADIUS,
  DW_WORDMARK_PATHS,
  DW_STATIC_MARK_PATHS,
  createDwBrandMarkModel,
  deformDwModel,
  formatSignedCoord,
  modelToHandleLinesPath,
  modelToSvgPaths,
  resetDwModel,
} from "./dw-brand-geometry.ts";

test("createDwBrandMarkModel builds 2 closed contours, 12 anchors, Bezier handles, and 13 sorted wordmark paths", () => {
  const model = createDwBrandMarkModel();
  assert.equal(model.contours.length, 2);
  assert.equal(model.anchors.length, 12);
  assert.ok(model.handles.length >= 16);
  assert.ok(model.all.length > model.anchors.length);
  assert.equal(DW_WORDMARK_PATHS.length, 13);

  for (const pt of model.all) {
    assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y));
    assert.equal(pt.x, pt.hx);
    assert.equal(pt.y, pt.hy);
    assert.ok(Math.abs(pt.x) <= DW_MARK_RADIUS + 2);
    assert.ok(Math.abs(pt.y) <= DW_MARK_RADIUS + 2);
  }

  const [dPath, wPath] = modelToSvgPaths(model);
  assert.equal(dPath, DW_STATIC_MARK_PATHS[0]);
  assert.equal(wPath, DW_STATIC_MARK_PATHS[1]);
  assert.ok(dPath.startsWith("M") && dPath.endsWith("Z"));
  assert.ok(wPath.startsWith("M") && wPath.endsWith("Z"));
  assert.ok(!dPath.includes("NaN") && !wPath.includes("NaN"));
});

test("deformDwModel bounds extreme/non-finite pulls and resetDwModel restores exact home paths", () => {
  const model = createDwBrandMarkModel();
  const res = deformDwModel(model, 3, 5000, -5000, 1, 120, 5200);
  assert.ok(Math.hypot(res.pulledX, res.pulledY) <= 120.01);
  const [deformedD, deformedW] = modelToSvgPaths(model);
  assert.notEqual(deformedD, DW_STATIC_MARK_PATHS[0]);
  assert.ok(!deformedD.includes("NaN") && !deformedW.includes("NaN"));
  assert.ok(modelToHandleLinesPath(model).startsWith("M"));

  deformDwModel(model, 3, Number.NaN, Number.POSITIVE_INFINITY);
  const [nanD] = modelToSvgPaths(model);
  assert.ok(!nanD.includes("NaN"));

  resetDwModel(model);
  assert.deepEqual(modelToSvgPaths(model), [...DW_STATIC_MARK_PATHS]);
});

test("formatSignedCoord formats signed 5-char zero-padded coordinates safely", () => {
  assert.equal(formatSignedCoord(0), "+000.0");
  assert.equal(formatSignedCoord(78), "+078.0");
  assert.equal(formatSignedCoord(-12.34), "-012.3");
  assert.equal(formatSignedCoord(Number.NaN), "+000.0");
});
```

And in `app/version-3/data/v3-case-studies.test.mjs`, assert `doctor.metrics` has `["9", "0ms", "3 Steps", "99.9%"]` with `Queue Switch Reload: 0ms` as `isKey: true`.

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test app/version-3/components/dw-brand-geometry.test.mjs app/version-3/data/v3-case-studies.test.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `dw-brand-geometry.ts` and metric assertion mismatch).

- [ ] **Step 3: Implement `app/version-3/components/dw-brand-geometry.ts` and update `doctor-workspace` metrics in `app/version-3/data/v3-case-studies.ts`**

Parse the two official `Dw` monogram paths from `scratch\dw-logo-light.svg` (`D` arch `M72.7841 30...Z` and `w` monogram `M113.774 142.676...Z`) using `(x - 81.94) * 1.3245` and `(y - 88.89) * 1.3245` (sharing vertex `DwPoint` instances between consecutive segments so dragging deforms connected segments seamlessly!), pick 12 evenly distributed landmark anchor vertices (7 on `D` arch, 5 on `w` monogram), and export the 13 sorted wordmark paths from `logo-light.svg` (`o-c-t-o-r` row 1, `o-r-k-s-p-a-c-e` row 2). Update `doctor-workspace` `metrics` in `v3-case-studies.ts` to:
1. `{ label: "Integrated Clinical Tools", value: "9" }`
2. `{ label: "Queue Switch Reload", value: "0ms", isKey: true }`
3. `{ label: "Smart Booking Flow", value: "3 Steps" }`
4. `{ label: "Enterprise Uptime SLA", value: "99.9%" }`

- [ ] **Step 4: Run unit tests to verify they pass**

Run: `node --test app/version-3/components/dw-brand-geometry.test.mjs app/version-3/data/v3-case-studies.test.mjs`
Expected: PASS (0 failures).

- [ ] **Step 5: Crop and export 5 verified PNG desktop UI screens `public/work/dw-show-1.png` .. `dw-show-5.png` from `scratch\dw\`**

Using `.NET System.Drawing` in PowerShell, crop strictly the `app.doctorworkspace.com` desktop UI window rectangle (excluding external slide numbers/copy) from:
1. `scratch\dw\s5.png` (right UI window -> `public/work/dw-show-1.png`: Analytics & Overview Dashboard with official `Dw` sidebar icon)
2. `scratch\dw\s1.jpg` (right UI window -> `public/work/dw-show-2.png`: Live EMR Patient Registry & Queue)
3. `scratch\dw\c4.jpg` (right UI window -> `public/work/dw-show-3.png`: Consultation Schedule Calendar)
4. `scratch\dw\s4.jpg` (left UI window -> `public/work/dw-show-4.png`: Split-View EMR Record & Lab PDF Report)
5. `scratch\dw\s7.jpg` (right UI window -> `public/work/dw-show-5.png`: EMR Treatment & National e-Prescription Sync)
Verify all 5 files exist, are non-empty, and start with PNG magic bytes `89 50 4E 47`.

---

### Task 2: Append Exact `#case-earbuds` & `.reel--er` Styles to `app/version-3/v3.css`

**Files:**
- Modify: `app/version-3/v3.css`

**Interfaces:**
- Consumes: Existing `--v3-void`, `--v3-canvas`, `--v3-lavender`, `--v3-mute`, `.cd-hd`, `.vs-k` CSS tokens in `v3.css`
- Produces: Scoped `#case-earbuds` & `.reel--er` CSS classes consumed by Task 3 (`v3-work-reels.tsx`) and Task 4 (`showcase-doctor-workspace.tsx`):
  - `.reel--er`, `.reel--er.is-hero`, `.er-cam`, `.er-s`, `.er-field`, `.er-grid`, `.er-pal`, `.er-sw`, `.er-sw.is-light`, `.er-sw-t`, `.er-type`, `.er-type-in`, `.er-type-w`, `.er-f`, `.er-o`, `.er-a`, `.er-an`, `.er-l`, `.er-pen`, `.reel-label`
  - `.er-build`, `.er-build.is-still`, `.erb-sticky`, `.erb-k`, `.erb-steps` (`li`, `li.is-done`, `li.is-on`), `.erb-zoom`, `.erb-hint`, `.erb-bar`
  - `.er-fix`, `.er-fix.is-pull`, `.er-fix.is-used`, `.erf-svg`, `.erf-guides`, `.erf-m`, `.erf-o`, `.erf-hl`, `.erf-hd`, `.erf-a`, `.erf-hit`, `.erf-dot`, `.erf-state`, `.er-hint`, `.er-read`
  - `.er-tiles`, `.er-tile`, `.er-t-dark`, `.er-t-light`, `.er-t-ink`, `.er-t-blue`, `.er-lock`, `.er-app`, `.er-scale`
  - `.er-flood`, `.erfl-l`, `.erfl-on`, `.erfl-r`, `.er-cols`, `.er-cols--flood`, `.er-c`, `.er-c-b`, `.er-hex`
  - `.er-typo`, `.er-tn`, `.er-aa`, `.er-spec`, `.er-sample`, `.er-sub`, `.er-ws`, `.er-w`, `.er-w.is-on`, `.er-glyphs`
  - `.er-show`, `.ers-cam`, `.ers-dev`, `.ers-screen`, `.ers-tag`

- [ ] **Step 1: Append exact `#case-earbuds` and `.reel--er` CSS rules (desktop + `@media (max-width: 760px)` + `@media (prefers-reduced-motion: reduce)`) to `app/version-3/v3.css`**

Match `dg-style.css` proportions, transitions (`cubic-bezier(0.16, 1, 0.3, 1)`), container queries (`container-type: size` on `.reel--er`), hero top-offset rules (`.reel--er.is-hero .er-field svg` and `.reel--er.is-hero .er-type` dark `#0E0E10` ground so the hero `<h1>` stays high-contrast), `.er-build` (`height: 380svh` desktop / `320svh` mobile; `.is-still` `height: auto; aspect-ratio: 16 / 9`), `.er-fix` (`aspect-ratio: 15 / 8; max-height: 76svh; background: #2A4FFB`), `.er-tiles` (`3fr 3fr 2fr 3fr` desktop / `1fr 1fr` mobile), `.er-flood` + `.er-cols--flood` flush border connection, `.er-typo` (`5fr : 6fr`, `clamp(120px, 24vw, 400px)` `.er-aa`), and `.er-show` (`width: min(100%, 150vh); aspect-ratio: 16 / 9; border-radius: clamp(14px, 1.8vw, 28px)`; `1 / 1` edge-to-edge on mobile).

- [ ] **Step 2: Verify `v3.css` has balanced braces and zero syntax errors via Next.js / PostCSS build check**

---

### Task 3: Upgrade `DoctorWorkspaceReel` (`reel--er` GSAP Choreography) & `V3CaseDetail` Hero/Bottom-Outcome Wiring

**Files:**
- Modify: `app/version-3/components/v3-work-reels.tsx`
- Modify: `app/version-3/components/case-detail/v3-case-detail.tsx`

**Interfaces:**
- Consumes: `createDwBrandMarkModel`, `contourToSvgPath`, `DW_STATIC_MARK_PATHS`, `DW_WORDMARK_PATHS`, `DW_WORDMARK_TRANSFORM`, `DW_LOCKUP_CENTER_X` from `app/version-3/components/dw-brand-geometry.ts`; `.reel--er` CSS classes from Task 2.
- Produces:
  - `V3WorkReelProps` in `v3-work-reels.tsx` extended with optional `variant?: "card" | "hero"` and `diving?: boolean`.

- [ ] **Step 1: Rebuild `DoctorWorkspaceReel` in `app/version-3/components/v3-work-reels.tsx` to 1:1 `fs(e)` (`reel--er`) GSAP timeline + fine-pointer 3D tilt + `diving` timeScale boost**

Implement the exact `14.8s` looping GSAP timeline (`repeat: -1`, paused when out of viewport via `IntersectionObserver` or when `prefers-reduced-motion: reduce`):
1. `0.0s -> 0.7s` (`Doctor Workspace / Logo mark`): Official `Dw` monogram (`scale: 1.75`) pops onto `#2A4FFB` Clean Blue.
2. `0.7s -> 3.05s` (`Doctor Workspace / Construction`): Cuts to `#040306` dark ground, hides solid fill, reveals `.er-grid`, dashed contour outline, and 12 anchor squares + coordinate labels (`Math.round(500 + a.x * 2)}:${Math.round(500 + a.y * 2)`), zooming/rotating `.er-view` (`scale: 1.7 -> 1, rotation: -10 -> 0, x: 70 -> 0, y: -30 -> 0`, `1.8s expo.inOut`) and tinting fill `0.17`.
3. `3.05s -> 4.75s` (`Doctor Workspace / Logo mark`): Solid fill `1`, grid/outlines hide, flashes `#F6F4F1` (card) / `#2A4FFB` (hero) -> `#2A4FFB` with `1.09 -> 1` scale punch.
4. `4.75s -> 9.1s` (`Doctor Workspace / Lockup`): Cuts to `#040306` + `.er-grid` (`0.7`), slides `.er-lockup` left (`x: -215, scale: 1.35`) while `.er-pen` sweeps across Row 1 (`Doctor`) and Row 2 (`workspace`), drawing all 13 `DW_WORDMARK_PATHS` strokes (`strokeOpacity: 1`, `stagger: 0.09`) then filling solid (`fillOpacity: 1`, `stagger: 0.035`), followed by `#F6F4F1` / `#2A4FFB` flash.
5. `9.1s -> 11.3s` (`Doctor Workspace / Colour`): 4 `.er-sw` vertical columns (`Clinical White #F6F4F1`, `Night Void #040306`, `Console Slate #0E1525`, `Clean Blue #2A4FFB`) wipe up (`yPercent: 101 -> 0`, `0.95s expo.inOut`, `stagger: 0.09`).
6. `11.3s -> 13.5s` (`Doctor Workspace / Typeface`): `.er-type` (`Aa` + `Typeface / Satoshi / Black Bold Medium Regular Light`) wipes up (`clipPath: inset(100% 0% 0% 0%) -> inset(0% 0% 0% 0%)`, `0.85s expo.inOut`).
7. `13.5s -> 14.8s`: `.er-field` (`#2A4FFB` + centered `Dw` mark) wipes up cleanly to loop seamlessly.
Add `gsap.quickTo` 3D pointer tilt (`rotationY: ±8deg, rotationX: ∓5deg`) on `.er-cam`, and tween `tl.timeScale(diving ? 1.8 : 1)` when `diving` toggles.

- [ ] **Step 2: Wire `variant="hero"` & `diving={isDiving}` in `app/version-3/components/case-detail/v3-case-detail.tsx` and render `The result` `.cd-block` right after bottom `CaseMetricsBar`**

In `v3-case-detail.tsx`:
- Pass `variant="hero"` and `diving={isDiving}` to `<V3WorkReel />` inside `.cd-hero-full-media`.
- When `study.metricsPosition === "bottom"`, render the asymmetric 12-column `04 · THE OUTCOME / The result` `.cd-block` (`lg:col-start-3 lg:col-span-6`) immediately below `<CaseMetricsBar />` so the vertical rhythm matches `#case-earbuds` (`FIG. 02.5 -> .vs-num-bar -> The result`).

- [ ] **Step 3: Lint `v3-work-reels.tsx` and `v3-case-detail.tsx`**

Run: `npx eslint app/version-3/components/v3-work-reels.tsx app/version-3/components/case-detail/v3-case-detail.tsx`
Expected: PASS (0 errors, 0 warnings).

---

### Task 4: Rebuild `ShowcaseDoctorWorkspace` (`showcase-doctor-workspace.tsx`) to 1:1 `#case-earbuds` Interactive Figures (`FIG. 02.1`–`02.5`)

**Files:**
- Modify: `app/version-3/components/case-detail/showcase-doctor-workspace.tsx`

**Interfaces:**
- Consumes:
  - `createDwBrandMarkModel`, `DW_MARK_RADIUS`, `DW_WORDMARK_PATHS`, `DW_WORDMARK_TRANSFORM`, `DW_LOCKUP_VIEWBOX`, `DW_LOCKUP_CENTER_X`, `DW_STATIC_MARK_PATHS`, `modelToSvgPaths`, `modelToHandleLinesPath`, `traceDwContourOnCanvas`, `deformDwModel`, `resetDwModel`, `formatSignedCoord` from `app/version-3/components/dw-brand-geometry.ts`
  - `/work/dw-show-1.png` .. `/work/dw-show-5.png` from Task 1
  - `#case-earbuds` CSS classes from Task 2

- [ ] **Step 1: Rebuild `ShowcaseDoctorWorkspace` with asymmetric 12-col `.cd-block`s, animated `.vs-k` bars, and all 5 `#case-earbuds` interactive showcases**

1. **Asymmetric 12-col `.cd-block` & `.vs-k` Figure Bars:**
   - `The goal` (`01 · THE GOAL / The goal`, `lg:col-start-3 lg:col-span-6`) above `FIG. 02.1`.
   - `The challenge` (`02 · THE CHALLENGE / The challenge`, `lg:col-start-6 lg:col-span-6`) between `FIG. 02.2` and `FIG. 02.3`.
   - (`The result` is rendered after `CaseMetricsBar` in `v3-case-detail.tsx` when `metricsPosition === "bottom"`, avoiding duplication.)
   - `.vs-k` bars (`IntersectionObserver` `passedAbove`-safe `.is-on` line draw + rolling numeric `<small><b>` counts matching `Kr` in `dg-late.js`).
2. **`FIG. 02.1` — Full-Bleed `380svh` `.er-build` Canvas 2D Logo Construction (`fa` parity):**
   - Full-bleed `<section ref={buildTrackRef} className={`er-build ${reducedMotion ? "is-still" : ""}`}>` -> `<div ref={buildStageRef} className="erb-sticky">` with `<canvas />`, `.erb-k` (`FIG. 02.1` + `Logo construction`), `.erb-steps` (`01 Anchors`, `02 Outline`, `03 Fill`, `04 Colour`, `05 Lockup`), `.erb-zoom` (`Zoom 750%` -> `100%`), `.erb-hint` (`Scroll to build`), and `.erb-bar` (`scaleX(0 -> 1)`).
   - Canvas renderer (`Path2D` cached for `DW_WORDMARK_PATHS`): `7.5×` initial zoom at `(-66, 17)` & `-0.5 rad` rotation -> `1.0×` centered at `p = 0.5`; dynamic `10/50px` white grid; dashed `Dw` contours + Bezier tangent lines & `2.2px` handle dots; screen-space crisp anchor squares + `JetBrains Mono` `500+x*2:500+y*2` callouts; `#262628 -> #F6F4F1` fill (`0.50 -> 0.69`); radial `#2A4FFB` Clean Blue flood (`0.69 -> 0.82`); camera pan to `DW_LOCKUP_CENTER_X` (`0.80 -> 0.94`) while stroking and filling all 13 `DW_WORDMARK_PATHS` letters (`0.85 -> 0.995`).
3. **`FIG. 02.2` — `.er-fix` (`#2A4FFB` Bezier Anchor Artboard) + `.er-tiles` (4 Brand Tiles):**
   - `.vs-k`: `FIG. 02.2` `Restore` `<small><b>12</b> anchors / restored <b>00</b> ×</small>`.
   - `.er-fix`: Clean Blue `#2A4FFB` artboard with 4 `.cd-hd` corner squares, `.erf-guides` (`r=78`, `r=52`, crosshairs), `#F6F4F1` filled `Dw` paths (`.erf-m`), hover/pull-revealed `#0E0E10` dashed outline (`.erf-o`), Bezier handle lines (`.erf-hl`) & handle circles (`.erf-hd`), and 12 draggable `.erf-a` anchor squares (`clientToSvgPoint` via `getScreenCTM().inverse()`).
   - Dragging calls `deformDwModel(model, idx, dx, dy, 1, 120, 5200)`, sets `.is-pull.is-used`, status `Broken`, and live `.er-read` `x +000.0  y +000.0`; pointer release tweens `strength: 1 -> 0` (`0.95s expo.out`), status `Restoring` -> `Restored`, plays `soundEngine.playDrop()`, and increments `restored 00 ×`. Includes 1-time `IntersectionObserver` (`threshold: 0.55`) auto-demo pull on anchor `#7` `(34, 52)` if untouched.
   - `.er-tiles`: 4 tiles immediately below `.er-fix`:
     1. `.er-t-dark` (`Lockup / on Night Black`): full `Doctor workspace` vector SVG lockup.
     2. `.er-t-light` (`Lockup / on Bone White`): full `Doctor workspace` vector SVG lockup.
     3. `.er-t-ink` (`App icon`): `#2A4FFB` `22.5%`-radius squircle `.er-app` containing white `Dw` monogram.
     4. `.er-t-blue` (`16 – 128 px`): `.er-scale` rendering `Dw` monogram crisp at `16`, `32`, `64`, `128` px with mono labels.
4. **`FIG. 02.3` — `.er-flood` + `.er-cols--flood` (Centered Lockup Radial Flood + 4 Expanding Primaries):**
   - `.vs-k`: `FIG. 02.3` `Colour` `<small><b>04</b> primaries / click to copy</small>`.
   - `.er-flood`: Centers full `Doctor workspace` vector lockup (`className="er-lock"`), `.erfl-on` (`Clinical White on Clean Blue`, etc.), and `.erfl-r` (`Contrast 5.3 : 1` + bordered `AA` / `AAA` grade). Hovering/focusing/clicking any `.er-c` appends a `clip-path: circle(0px at ${v}px 100%) -> circle(${maxR}px at ${v}px 100%)` (`0.95s expo.out`) flood layer inside `.erfl-l` (pruning completed layers when the newest tween finishes) and rolls WCAG contrast (`0.7s power3.out`, `overwrite: true`).
   - `.er-cols--flood`: 4 attached buttons (`Primary 01..04`, giant uppercase Satoshi `900` name, `#HEX` -> `Copied` for `1400ms` on click + clipboard copy, and role caption).
5. **`FIG. 02.4` — `.er-typo` (`#F6F4F1` Bone White Specimen, `400px` `Aa` & 5 Satoshi Weights `900..300`):**
   - `.vs-k`: `FIG. 02.4` `Typography` `<small>Satoshi / <b>05</b> weights</small>`.
   - `.er-typo` (`--w` CSS var): `.er-tn` (`Typeface / Satoshi`), giant `.er-aa` (`Aa`), `.er-spec` with `.er-sample` (`Zero-reload triage?`), `.er-sub` (`Unified clinical console for live patient queues and EMR.`), 5 `.er-w` weight buttons (`900 Black`, `700 Bold`, `500 Medium`, `400 Regular`, `300 Light`) updating `--w` on `pointerenter`/`focus`/`click` with `soundEngine.playClick()` on click, and `.er-glyphs`.
6. **`FIG. 02.5` — `.er-show` (Rounded `16:9` 3D Cinema Stage + 5 Cropped `app.doctorworkspace.com` Desktop Screens):**
   - `.vs-k`: `FIG. 02.5` `Clinical console` `<small><b>05</b> moments / click for the next shot</small>`.
   - `.er-show` (`role="button"`, `tabIndex={0}`, `data-cursor="Next shot"`): scroll-linked entrance scale `0.86 + 0.14 * (1 - (1 - t)^2)` via `useCaseScrollFrame`.
   - 5 continuous GSAP 3D camera shots (`01 Three quarter`, `02 Front`, `03 From above`, `04 Turn`, `05 Rise`) matching `_o` in `dg-late.js` (`from -> to` drift over `[4.1, 4.0, 4.1, 4.1, 4.4]` seconds), paired with stage backdrop cuts `[#2A4FFB, #040306, #0E1525, #2A4FFB, #0E0E10]` and the 5 real cropped `app.doctorworkspace.com` PNGs (`/work/dw-show-1..5.png`) gently panning inside `.ers-dev` (`16:10`), plus click / `Enter` / `Space` to cut immediately to the next shot and update `.ers-tag` (`01 Three quarter` .. `05 Rise`).

- [ ] **Step 2: Lint `showcase-doctor-workspace.tsx`**

Run: `npx eslint app/version-3/components/case-detail/showcase-doctor-workspace.tsx`
Expected: PASS (0 errors, 0 warnings).

---

### Task 5: Whole-Branch Code Review & Full Verification

**Files:**
- Verify: all created & modified files from Tasks 1–4.

- [ ] **Step 1: Run all Node unit test suites**

Run: `node --test app/version-3/components/dw-brand-geometry.test.mjs app/version-3/components/cc-carousel-math.test.mjs app/version-3/components/case-detail/case-motion.test.mjs app/version-3/data/v3-case-studies.test.mjs app/version-3/components/signature-sound.test.mjs app/version-2/components/audio-engine.test.mjs`
Expected: PASS (0 failures across all 6 test files).

- [ ] **Step 2: Run ESLint on all touched TypeScript/React/test files**

Run: `npx eslint app/version-3/components/dw-brand-geometry.ts app/version-3/components/dw-brand-geometry.test.mjs app/version-3/components/v3-work-reels.tsx app/version-3/components/case-detail/v3-case-detail.tsx app/version-3/components/case-detail/showcase-doctor-workspace.tsx app/version-3/data/v3-case-studies.ts app/version-3/data/v3-case-studies.test.mjs`
Expected: PASS (exit code 0, 0 errors, 0 warnings).

- [ ] **Step 3: Run full Next.js 16 production static export build**

Run: `npm run build`
Expected: PASS (`Compiled successfully`, `Finished TypeScript` with 0 errors, `Generating static pages (13/13)` including `/version-3/work/doctor-workspace`).

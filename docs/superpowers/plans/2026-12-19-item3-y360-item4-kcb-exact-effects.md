# Item 03 (`Y360`) & Item 04 (`KCB Portal`) — 1:1 `diegogomes.nl` (`#case-fabio` & `#case-explore`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans (or `dispatching-parallel-agents` when chosen by the user) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade Item 03 (`Y360` — `https://y360.vn/`) and Item 04 (`KCB Portal` — `https://thongtinkcb.gov.vn/`) across their Selected Work reels, `100svh` Hero reels, and Case Detail showcases to match `#case-fabio` / `reel--fabio` and `#case-explore` / `reel--explore` on `https://diegogomes.nl/` 1:1 using real captured & downloaded brand assets.

**Architecture:** Build a pure, Node-testable geometry/motion math module (`showcase-media-math.ts`) alongside all verified local PNG/SVG assets captured from `https://y360.vn/`, Y360 App Store (`id1538090091`), and `https://thongtinkcb.gov.vn/` (Task 1). Then execute four strictly disjoint implementation tasks in parallel: scoped `#case-fabio` & `#case-explore` CSS in `v3.css` (Task 2), `Y360BrowserReel` & `KcbMultiDeviceReel` GSAP reels in `v3-work-reels.tsx` (Task 3), `ShowcaseY360` (`FIG. 03.1`–`03.3`) in `showcase-y360.tsx` (Task 4), and `ShowcaseKcb` (`FIG. 04.1`–`04.3`) in `showcase-kcb.tsx` (Task 5), followed by parallel `code-reviewer`/`ui-reviewer` audits and full verification (Task 6).

**Tech Stack:** Next.js 16.4.6 (`output: "export"`), React 19, TypeScript (strict), GSAP 3.15, SVG/CSS 3D transforms, existing `soundEngine` & `useCaseScrollFrame`.

**Spec:** `docs/superpowers/specs/2026-12-19-item3-y360-item4-kcb-exact-effects-design.md`

## Global Constraints

- Zero new dependencies in `package.json`.
- Works identically in both `mode="overlay"` (`V3WorkModal` internal `rootRef` scroller) and `mode="page"` (`/version-3/work/y360`, `/version-3/work/kcb-portal` `window` scroller).
- Obey `soundEngine.isEnabled()` — never auto-unmute audio.
- Pause offscreen rAF/GSAP loops via `IntersectionObserver` / `useCaseScrollFrame` and kill all GSAP timelines, tweens, observers, and timers on unmount.
- Mobile `375px` safe (`overflow-x: clip`, zero horizontal document overflow) and `prefers-reduced-motion: reduce` compliant (`.fb-tt.is-still`, `.ex-road.is-still`, static front `.fb-show`, static dome, static `50%` split slider).
- Must pass all `node --test` suites, `npx eslint` (0 errors, 0 warnings), and `npm run build` (Next.js 16 TypeScript + 13/13 static SSG pages).

## Review Focus

- **Turntable pointer seam wrap & non-finite angular velocity (`FIG. 03.2` `.fb-tt`):** Dragging across the `-180° / +180°` `atan2` boundary or passing `NaN`/`Infinity` deltas must never cause a `360°` jump or `NaN` CSS `rotate(...)`; `wrapAngleDeltaDeg` clamps step deltas to `[-180, 180]` and sanitizes non-finite input. (Pinned by unit test in Task 1.)
- **3D Spherical Dome tile distribution & mobile frustum culling (`FIG. 03.3` `.fg-gal`):** `buildDomeTiles` must produce deterministic, finite spherical positions across all 9 latitude bands (`[-64..+64]`) with valid image indices `[0..15]`, and `isDomeTileVisible` must wrap `yaw` across `±180°` cleanly without hiding front-facing tiles at `0° / 360°`. (Pinned by unit test in Task 1.)
- **SVG Roadmap progress clamping & portrait/landscape geometry (`FIG. 04.3` `.ex-road`):** `sampleRoadmapProgress` must return finite coordinates, bounded `dashProgresses` (`[0, 1]`), exact `0` / `maxCount` endpoints, and safe fallbacks for `< 0`, `> 1`, and `NaN` scroll progress in both landscape (`1200×640`) and portrait (`640×1000`) layouts. (Pinned by unit test in Task 1.)
- **Split comparison slider bounds & scroll-handoff (`FIG. 04.2` `.ex-cmp`):** Dragging beyond container bounds or passing non-finite fractions must clamp `--pos` to `[0%, 100%]` and `Fidelity` to `[000%, 100%]`, and once the user drags/clicks/presses Arrow keys, scroll auto-wipe must permanently yield to user control. (Pinned by unit test in Task 1 & verified in Task 5.)
- **Tailwind v4 `@layer utilities` vs unlayered `v3.css` spacing & mobile bleed:** Root wrappers in `ShowcaseY360` and `ShowcaseKcb` must use `flex w-full flex-col gap-20 sm:gap-28 lg:gap-36` (never `space-y-*`) so unlayered `.fb-tt { margin: 0 }` / `.ex-road { margin: 0 }` cannot collapse section gaps, and `.fb-show` / `.ex-flow` mobile bleeds must match `px-5` (`<640px`) and `sm:px-11` (`640px–760px`) with zero horizontal overflow at `375px`. (Pinned in Tasks 2, 4, 5.)

---

### Task 1: Pure Motion/Geometry Math (`showcase-media-math.ts`), Case Metadata Update & Verified Local Y360 + KCB Portal Assets

**Files:**
- Create: `app/version-3/components/case-detail/showcase-media-math.ts`
- Test: `app/version-3/components/case-detail/showcase-media-math.test.mjs`
- Modify: `app/version-3/data/v3-case-studies.ts`
- Modify: `app/version-3/data/v3-case-studies.test.mjs`
- Create: `public/work/y360/` (`y360-logo.png`, `y360-web-1..5.png`, `y360-cme-1..9.png`, `y360-gal-1..16.png`)
- Create: `public/work/kcb/` (`moh-logo.svg`, `kcb-screen-1..6.png`, `kcb-cmp-real.png`, `kcb-cmp-wire.png`)

**Interfaces:**
- Consumes: none (100% self-contained pure TS module so Node 24 native test runner executes without extension conflicts)
- Produces:
  - `export interface DomeTileSpec { id: number; yawDeg: number; pitchDeg: number; zPx: number; assetIdx: number }`
  - `export interface RoadmapNodeCoord { x: number; y: number }`
  - `export interface RoadmapSample { progress: number; dashProgresses: readonly number[]; openStates: readonly boolean[]; glowX: number; glowY: number; percent: number; countValue: number; isDone: boolean }`
  - `export const ROADMAP_LANDSCAPE_POINTS: readonly RoadmapNodeCoord[]` (`[[110,450],[310,250],[520,420],[700,210],[900,400],[1090,200]]`)
  - `export const ROADMAP_PORTRAIT_POINTS: readonly RoadmapNodeCoord[]` (`[[170,150],[470,290],[190,440],[460,590],[180,740],[450,880]]`)
  - `export function wrapAngleDeltaDeg(deltaDeg: number): number`
  - `export function buildDomeTiles(assetCount: number, liteScale?: number): DomeTileSpec[]`
  - `export function isDomeTileVisible(tileYawDeg: number, tilePitchDeg: number, currentYawDeg: number, fovHalfDeg: number): boolean`
  - `export function buildHexPoints(radius: number): string`
  - `export function buildRoadmapCurves(points: readonly RoadmapNodeCoord[], isPortrait: boolean): string[]`
  - `export function sampleRoadmapProgress(rawProgress: number, points: readonly RoadmapNodeCoord[], maxCount?: number): RoadmapSample`
  - `export function computeFidelityPercent(pos01: number): number`
  - `export function computeScrollSplitPos(viewportProgress: number): number`

- [ ] **Step 1: Write failing unit tests in `app/version-3/components/case-detail/showcase-media-math.test.mjs` and update `app/version-3/data/v3-case-studies.test.mjs`**

Test all 7 exported pure functions against normal, boundary (`0`, `1`, `±180°`, `360°`), and non-finite (`NaN`, `Infinity`) inputs; update `v3-case-studies.test.mjs` to assert `y360.liveUrl === "https://y360.vn/"`.

- [ ] **Step 2: Run tests to verify expected RED failure**

Run: `node --test app/version-3/components/case-detail/showcase-media-math.test.mjs app/version-3/data/v3-case-studies.test.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND` on `showcase-media-math.ts` and `y360.liveUrl` assertion mismatch).

- [ ] **Step 3: Implement `app/version-3/components/case-detail/showcase-media-math.ts` and update `y360.liveUrl` in `app/version-3/data/v3-case-studies.ts`**

Implement self-contained pure math matching `dg-late.js` `Da` (dome), `Ha` (turntable angle wrap), `Ma` (split slider), and `ka` (roadmap SVG Bezier + hexagon polygon + progress sampling). Update `y360.liveUrl` in `v3-case-studies.ts` to `"https://y360.vn/"`.

- [ ] **Step 4: Run unit tests to verify GREEN pass**

Run: `node --test app/version-3/components/case-detail/showcase-media-math.test.mjs app/version-3/data/v3-case-studies.test.mjs`
Expected: PASS (0 failures).

- [ ] **Step 5: Fetch, capture, and visually verify real local assets for `public/work/y360/` and `public/work/kcb/`**

1. **Y360 (`public/work/y360/`):**
   - Download official `y360-logo.png`, 6 CME course covers (`course_104`, `course_32`, `course_86`, `course_44`, `course_77`, `course_21`), 6 broadcast/event visuals (`Thang-12-CCP_broadcast.jpg`, `Artboard-1.png`, `Thang-12-PMT_broadcast.jpg`, `broadcast-1.png`, `Demo-Thumbnail-2.png`, `hoi-thao-truc-tuyen-1.png`), verified doctor portraits, and official App Store screenshots (`id1538090091`) -> normalize via `.NET System.Drawing` into genuine PNGs (`y360-cme-1..9.png` square `480×480` for turntable labels, `y360-gal-1..16.png` `480×600` portrait/cover for dome).
   - Capture 5 crisp `1440×900` desktop web sections from live `https://y360.vn/` (Hero, CME Courses, Broadcasts/Webinars, Expert Faculty, App Download/Footer) using headless `msedge.exe` -> `public/work/y360/y360-web-1..5.png`.
2. **KCB Portal (`public/work/kcb/`):**
   - Download official Ministry of Health SVG emblem `https://thongtinkcb.gov.vn/assets/images/Ministry_of_Health_Logo.svg` -> `public/work/kcb/moh-logo.svg`.
   - Capture live mobile (`390×844` @ `2x`) & desktop views from `https://thongtinkcb.gov.vn/` via headless `msedge.exe` (evaluating what public routes render and cropping/generating 6 crisp `660×1423` mobile screens `kcb-screen-1..6.png`, `kcb-cmp-real.png`, and its exact-aligned structural blueprint `kcb-cmp-wire.png`!).
   - Verify PNG magic bytes (`89 50 4E 47`) / SVG header and visually inspect key captures via `read_file` (`MediaResolution: "low"`).

---

### Task 2: Append Scoped `#case-fabio` & `#case-explore` CSS Rules to `app/version-3/v3.css`

**Files:**
- Modify: `app/version-3/v3.css`

**Interfaces:**
- Consumes: Existing `--v3-void`, `--v3-canvas`, `--v3-lavender`, `--v3-mute`, `--v3-line`, `.cd-hd`, `.vs-k`, `.er-show`, `.er-build`, `.erb-sticky` tokens in `v3.css`.
- Produces: Scoped Stage 11 (`Item 03 Y360 — #case-fabio & .reel--fabio`) and Stage 12 (`Item 04 KCB Portal — #case-explore & .reel--explore`) classes:
  - `.reel--fabio`, `.reel--fabio.is-hero`, `.rd-cam`, `.rd-rig`, `.rd-win`, `.rd-bar`, `.rd-title`, `.rd-view`, `.rd-page`, `.fb-show`
  - `.fb-tt`, `.fb-tt.is-still`, `.fb-tt.is-on`, `.fb-tt.is-playing`, `.fb-tt.is-held`, `.ftt-sticky`, `.ftt-stage`, `.ftt-shadow`, `.ftt-deck`, `.ftt-top`, `.ftt-glare`, `.ftt-front`, `.ftt-logo`, `.ftt-strobe`, `.ftt-platter`, `.ftt-rec`, `.ftt-disc`, `.ftt-lblw`, `.ftt-lbl`, `.ftt-pin`, `.ftt-sheen`, `.ftt-pivot`, `.ftt-ball`, `.ftt-rest`, `.ftt-arm`, `.ftt-cw`, `.ftt-rod`, `.ftt-head`, `.ftt-copy`, `.ftt-k`, `.ftt-title`, `.ftt-ctl`, `.ftt-b`, `.ftt-pp`, `.ftt-ic-pause`, `.ftt-ic-play`, `.ftt-sp`
  - `.fg-gal`, `.fg-gal.is-drag`, `.fg-gal.is-lite`, `.fg-gal.is-focus`, `.fg-cam`, `.fg-dome`, `.fg-t`, `.fg-k`, `.fg-focus`
  - `.reel--explore`, `.reel--explore.is-hero`, `.rx-cam`, `.rx-rig`, `.rx-ph`, `.rx-ph--l`, `.rx-ph--c`, `.rx-ph--r`, `.rx-scr`, `.rx-s`, `.rx-pop`, `.rx-pop--a`, `.rx-pop--b`
  - `.ex-flow`, `.ex-cmp`, `.ex-cmp.is-drag`, `.exc-ph`, `.exc-rd`, `.exc-wf`, `.exc-line`, `.exc-k`, `.exc-l`, `.exc-r`
  - `.ex-road`, `.ex-road.is-done`, `.ex-road.is-still`, `.exr-sticky`, `.exr-map`, `.exr-track`, `.exr-route`, `.exr-hex`, `.exr-ic`, `.exr-lock`, `.exr-open`, `.exr-lbl`, `.exr-glow`, `.exr-hud`, `.exr-ring`, `.exr-pts`, `.exr-done`

- [ ] **Step 1: Append exact `#case-fabio` & `#case-explore` CSS (desktop, `640px–760px`, `<=760px`, `761px–1100px`, `@container (orientation: portrait)`, `prefers-reduced-motion`) to `app/version-3/v3.css`**

Verify balanced braces and zero PostCSS syntax errors.

---

### Task 3: Rebuild `Y360BrowserReel` (`reel--fabio`) & `KcbMultiDeviceReel` (`reel--explore`) in `app/version-3/components/v3-work-reels.tsx`

**Files:**
- Modify: `app/version-3/components/v3-work-reels.tsx`

**Interfaces:**
- Consumes: `public/work/y360/y360-web-1..5.png`, `public/work/kcb/kcb-screen-1..4.png`, `public/work/kcb/moh-logo.svg`; `.reel--fabio` & `.reel--explore` CSS from Task 2; existing `V3WorkReelProps` (`variant?: "card" | "hero"`, `diving?: boolean`).
- Produces: Upgraded `Y360BrowserReel` and `KcbMultiDeviceReel` wired in `V3WorkReel` dispatcher with `variant` and `diving` forwarded cleanly.

- [ ] **Step 1: Rebuild `Y360BrowserReel` to 1:1 `reel--fabio` GSAP 3D browser rig (`us(e)` parity)**

`.rd-cam > .rd-rig > .rd-win` (`--ww: min(80cqw, 118cqh)`, macOS bar `"Y360 · y360.vn"`, crossfading/panning real `y360-web-1..5.png`), entrance pop (`yPercent: 24, rotateX: 34, z: -300`), `14s` `rotateY: -16 ↔ -7` sway, fine-pointer `quickTo` 3D tilt (`±12deg / ∓7deg`), Hold-to-Dive straighten (`rotationY: 11.5, rotationX: -9`), `aria-hidden="true"` on `.rd-cam`, and clean GSAP disposal.

- [ ] **Step 2: Rebuild `KcbMultiDeviceReel` to 1:1 `reel--explore` GSAP 3D 3-phone fan (`ps(e)` parity)**

`.rx-cam > .rx-rig` with `.rx-ph--l`, `.rx-ph--c` (4 real `kcb-screen-1..4.png` cycling via `0.75s expo.inOut` horizontal slide), `.rx-ph--r`, and 2 bobbing elevated `.rx-pop--a` / `.rx-pop--b` KPI cards (`z: 120`, `63+ Provinces` MOH badge & `99.8% Verified` audit meter), `ResizeObserver` portrait/landscape fan offsets, `rotateY: -12 ↔ +12` sway, fine-pointer 3D tilt (`±16deg / ∓9deg`), Hold-to-Dive camera pitch (`rotationX: -6`), and live caption (`KCB Portal / Trang chủ` .. `Xác thực`).

- [ ] **Step 3: Run ESLint on `v3-work-reels.tsx`**

Run: `npx eslint app/version-3/components/v3-work-reels.tsx`
Expected: PASS (0 errors, 0 warnings).

---

### Task 4: Rebuild `ShowcaseY360` (`FIG. 03.1`–`03.3`) in `app/version-3/components/case-detail/showcase-y360.tsx`

**Files:**
- Modify: `app/version-3/components/case-detail/showcase-y360.tsx`

**Interfaces:**
- Consumes: `buildDomeTiles`, `isDomeTileVisible`, `wrapAngleDeltaDeg` from `app/version-3/components/case-detail/showcase-media-math.ts`; `public/work/y360/` assets from Task 1; `#case-fabio` CSS from Task 2.
- Produces: `export function ShowcaseY360({ study, scrollContainerRef })` matching `#case-fabio` 1:1.

- [ ] **Step 1: Rebuild `ShowcaseY360` with `flex w-full flex-col gap-20 sm:gap-28 lg:gap-36`, asymmetric `.cd-block`s, rolling `.vs-k` headers, and 3 bespoke figures**

1. `The goal` `.cd-block` -> **`FIG. 03.1`** `.er-show.fb-show` (5-angle 3D cinema stage showcasing `y360-web-1..5.png`, scroll entrance scale with dirty-check, click/`Enter`/`Space`/arrow cut, pause-on-focus) -> `The challenge` `.cd-block` (shifted right) -> **`FIG. 03.2`** `.fb-tt` (`260svh` sticky 3D turntable deck with 9 real Y360 CME modules `y360-cme-1..9.png`, scroll drop-in `0 -> 50%`, rotary angle drag-to-scrub with `wrapAngleDeltaDeg` + velocity-gated `soundEngine.playKey()` ticks, tonearm swing, `Prev` / `Play-Pause` / `Next` & `1× / 1.5×` speed buttons, keyboard controls, `.is-still` reduced-motion fallback) -> **`FIG. 03.3`** `.fg-gal` (`Galería` 3D spherical dome of 16 real Y360 visuals `y360-gal-1..16.png`, drag inertia, mouse parallax, arrow keys, mobile `is-lite` frustum culling, click-to-lightbox `.fg-focus` + `Escape` close) -> `The result` `.cd-block`.

- [ ] **Step 2: Run ESLint on `showcase-y360.tsx`**

Run: `npx eslint app/version-3/components/case-detail/showcase-y360.tsx`
Expected: PASS (0 errors, 0 warnings).

---

### Task 5: Rebuild `ShowcaseKcb` (`FIG. 04.1`–`04.3`) in `app/version-3/components/case-detail/showcase-kcb.tsx`

**Files:**
- Modify: `app/version-3/components/case-detail/showcase-kcb.tsx`

**Interfaces:**
- Consumes: `ROADMAP_LANDSCAPE_POINTS`, `ROADMAP_PORTRAIT_POINTS`, `buildHexPoints`, `buildRoadmapCurves`, `sampleRoadmapProgress`, `computeFidelityPercent`, `computeScrollSplitPos` from `app/version-3/components/case-detail/showcase-media-math.ts`; `public/work/kcb/` assets from Task 1; `#case-explore` CSS from Task 2.
- Produces: `export function ShowcaseKcb({ study, scrollContainerRef })` matching `#case-explore` 1:1.

- [ ] **Step 1: Rebuild `ShowcaseKcb` with `flex w-full flex-col gap-20 sm:gap-28 lg:gap-36`, asymmetric `.cd-block`s, rolling `.vs-k` headers, and 3 bespoke figures**

1. `The goal` `.cd-block` -> **`FIG. 04.1`** `.ex-flow` (6-screen numbered flow strip `kcb-screen-1..6.png` with horizontal green/MOH connector line, desktop lift-on-hover, `<=1100px` snap carousel) -> `The challenge` `.cd-block` (shifted right) -> **`FIG. 04.2`** `.ex-cmp` (accessible `role="slider"` comparing `kcb-cmp-wire.png` vs `kcb-cmp-real.png` with live `Fidelity 008% -> 100%` readout, scroll-linked initial reveal `92% -> 50%` yielding immediately on user drag/click/Arrow keys, 4 `.cd-hd` corner handles) -> **`FIG. 04.3`** `.er-build.ex-road` (`300svh` full-bleed sticky `#0B0B0C` SVG Bezier roadmap with responsive landscape/portrait coordinates, 6 hexagonal nodes `4 stops + 2 MOH milestones`, `.exr-glow` screen-mapped halo, `.exr-ring` `0% -> 100%` SVG ring, rolling facility count `000 -> 521`+, `.exr-done` completion banner, `.is-still` reduced-motion fallback, dirty-check on scroll progress) -> `The result` `.cd-block`.

- [ ] **Step 2: Run ESLint on `showcase-kcb.tsx`**

Run: `npx eslint app/version-3/components/case-detail/showcase-kcb.tsx`
Expected: PASS (0 errors, 0 warnings).

---

### Task 6: Parallel Code/UI Review & Full Verification

**Files:**
- Verify: all created & modified files across Tasks 1–5.

- [ ] **Step 1: Dispatch `code-reviewer` and `ui-reviewer` in parallel, verify and apply any genuine fixes**
- [ ] **Step 2: Run all 7 Node unit test suites**

Run: `node --test app/version-3/components/case-detail/showcase-media-math.test.mjs app/version-3/components/dw-brand-geometry.test.mjs app/version-3/components/cc-carousel-math.test.mjs app/version-3/components/case-detail/case-motion.test.mjs app/version-3/data/v3-case-studies.test.mjs app/version-3/components/signature-sound.test.mjs app/version-2/components/audio-engine.test.mjs`
Expected: PASS (0 failures).

- [ ] **Step 3: Run ESLint across all touched files**

Run: `npx eslint app/version-3/components/case-detail/showcase-media-math.ts app/version-3/components/case-detail/showcase-media-math.test.mjs app/version-3/components/v3-work-reels.tsx app/version-3/components/case-detail/showcase-y360.tsx app/version-3/components/case-detail/showcase-kcb.tsx app/version-3/data/v3-case-studies.ts app/version-3/data/v3-case-studies.test.mjs`
Expected: PASS (exit code 0, 0 errors, 0 warnings).

- [ ] **Step 4: Run full Next.js 16 production static export build**

Run: `npm run build`
Expected: PASS (`Compiled successfully`, `Finished TypeScript` 0 errors, `Generating static pages (13/13)` including `/version-3/work/y360` and `/version-3/work/kcb-portal`).

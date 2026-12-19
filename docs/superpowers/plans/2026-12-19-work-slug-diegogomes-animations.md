# `diegogomes.nl` Per-Slug Motion & Animation Parity Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Execute via `dispatching-parallel-agents`, `subagent-driven-development`, or `executing-plans` as chosen by the user. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the shared Case Detail shell and all 5 Work Case Study showcases (`youmed`, `doctor-workspace`, `y360`, `kcb-portal`, `ecommerce-ai`) with authentic `diegogomes.nl` scroll-scrubbed canvas/SVG builds, physics inertia wheels/domes/turntables, radial `clip-path: circle()` colour floods, and 3D tilt/camera choreography.

**Architecture:** Extract pure scroll-progress, sticky-progress, smoothstep, hyperbolic/Gaussian anchor physics, and WCAG 2.1 contrast math into `app/version-3/components/case-detail/case-motion.ts` (unit-tested via `node --test`) plus a thin React hook `useCaseScroll` supporting both `.cv-scroll` overlay scrolling and `window` page scrolling. Thread `scrollContainerRef` from `v3-case-detail.tsx` into all 5 independent `showcase-*.tsx` components so each slug owns its exact `diegogomes.nl` motion sequence with zero cross-file coupling.

**Tech Stack:** Next.js 16.4.6 (`output: "export"`), React 19, TypeScript (strict), Tailwind CSS v4, GSAP 3.15, Canvas 2D, SVG, existing `soundEngine`, Node 24 `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-19-work-slug-diegogomes-animations-design.md`

## Global Constraints

- Zero new dependencies in `package.json`.
- Works identically in BOTH `mode="overlay"` (internal `.cv-scroll` container) and `mode="page"` (`window` scroll) with zero `ScrollTrigger` scroller conflicts.
- Every rAF/canvas/physics loop MUST pause when out of viewport (`IntersectionObserver`) and clean up completely on unmount.
- Respect `prefers-reduced-motion: reduce`: sticky scroll stages render at their completed interactive state (`progress = 1`), auto-camera/drift/parallax loops stay off, while all interactive controls (restore, copy, play, slider, switcher) remain usable.
- Preserve deferred `setPointerCapture` (`> 6px` drag threshold) so child button clicks never break, and keep `touch-pan-y` on vertical stages so mobile `375px` scrolling is never trapped.
- Must pass `node --test`, `npx tsc --noEmit`, scoped `npx eslint`, and `npm run build` (13/13 static pages).

## Review Focus

- **Overlay vs Standalone Page scroller mismatch:** Using `window.scrollY` directly breaks inside `V3WorkModal` (`.cv-scroll`), while assuming an element scroller breaks `/version-3/work/[slug]`. `computeStickyProgress` and `useCaseScroll` must handle `scroller: HTMLElement | null` seamlessly. (Pinned in Task 1 tests.)
- **Sticky stage trapped or zero-height on short/mobile viewports:** `el.offsetHeight <= viewportHeight` would cause division by zero or `NaN` scroll progress. `computeStickyProgress` must clamp safely to `[0, 1]` and return `1` when travel distance `<= 0`. (Pinned in Task 1 tests.)
- **Canvas DPI scaling & resize thrash (`er-build`, `lua-build`):** Sticky full-viewport canvases must scale by `Math.min(window.devicePixelRatio || 1, 2)` and guard zero width/height without leaking resize listeners. (Pinned in Tasks 4 & 7.)
- **High-velocity pointer drag / `dt` spike after background tab switch:** Frame deltas in physics inertia loops (`.vs-ring`, `.fg-dome`, `.fb-tt`, `.vs-bend`) MUST clamp `dt = Math.min(0.05, rawDt)` so switching tabs never explodes angles to `Infinity`/`NaN`. (Pinned in Tasks 3, 5, 6.)
- **Reduced-motion sticky height bloat:** Under `prefers-reduced-motion: reduce`, `240vh–300vh` sticky scroll stages should collapse to `h-auto` / compact height at `progress = 1` instead of forcing users to scroll through empty pinned space. (Pinned in Tasks 4, 5, 6, 7.)

---

### Task 1: Dual-Scroller Motion Math Engine & Unit Tests + Shared CSS Helpers

**Files:**
- Create: `app/version-3/components/case-detail/case-motion.ts`
- Create: `app/version-3/components/case-detail/case-motion-hooks.ts`
- Test: `app/version-3/components/case-detail/case-motion.test.mjs`
- Modify: `app/version-3/v3.css`

**Interfaces:**
- Produces from `case-motion.ts` (100% pure TS, zero DOM/React imports, directly runnable by `node --test`):
  - `clamp(value: number, min: number, max: number): number`
  - `clamp01(value: number): number`
  - `smoothstep(edge0: number, edge1: number, x: number): number`
  - `easeInOutCubic(t: number): number`
  - `computeStickyProgressFromRect(rectTop: number, containerTop: number, elHeight: number, viewportHeight: number): number`
  - `computeViewportProgressFromRect(rectTop: number, rectHeight: number, containerTop: number, viewportHeight: number): number`
  - `hyperbolicPull(dx: number, dy: number, maxPull?: number): { x: number; y: number }`
  - `gaussianFalloff(distSq: number, sigmaSq?: number): number`
  - `wcagContrastRatio(hexA: string, hexB: string): { ratio: number; grade: "AAA" | "AA" | "AA Large" | "Low" }`
  - `formatCounterValue(template: string, progress: number): string` (smoothly interpolates numeric tokens like `"< 1.1s"`, `"63+ Provinces"`, `"0ms"`, `"99.8%"`, `"5+"` from `0` to target!)
- Produces from `case-motion-hooks.ts` (`"use client"`):
  - `usePrefersReducedMotion(): boolean`
  - `useCaseScrollFrame(targetRef: RefObject<HTMLElement | null>, scrollContainerRef: RefObject<HTMLDivElement | null> | undefined, onFrame: (frame: { dt: number; scrollTop: number; scrollDelta: number; stickyProgress: number; viewportProgress: number; inView: boolean }) => void, active?: boolean): void`
- Adds helper CSS animations/utilities to `app/version-3/v3.css`:
  - `.cd-metric-key.is-counted .cd-hd` spring pop (`scale(0) -> scale(1)` with `cubic-bezier(0.34, 1.56, 0.64, 1)` staggered `0ms, 50ms, 100ms, 150ms`).
  - `.cd-tilt-sheen` radial specular sheen overlay + `.cd-spotlight-guides` CSS radial-mask variables (`--gx`, `--gy`, `--gr`) for LUA reticle.
  - `.cd-flood-layer` positioning for radial `clip-path: circle()` colour washes.

- [ ] **Step 1: Write failing unit tests in `app/version-3/components/case-detail/case-motion.test.mjs`**
  Test `clamp01`, `smoothstep`, `computeStickyProgressFromRect` (including `elHeight <= viewportHeight` zero-travel guard and `NaN` inputs), `computeViewportProgressFromRect`, `hyperbolicPull` (approaches `maxPull` asymptotically, zero vector -> `{0,0}`), `gaussianFalloff`, `wcagContrastRatio` (`#040306` vs `#F6F4F1` -> `AAA` > 18, `#2A4FFB` vs `#F6F4F1` -> `AA` > 4.5, invalid hex fallback), and `formatCounterValue` (`"< 1.1s"`, `"63+ Provinces"`, `"0ms"`, `"2-WAY"` non-numeric stays intact).
- [ ] **Step 2: Run `node --test app/version-3/components/case-detail/case-motion.test.mjs` to observe RED failure**
- [ ] **Step 3: Implement `case-motion.ts`, `case-motion-hooks.ts`, and `v3.css` additions**
- [ ] **Step 4: Run `node --test`, `npx tsc --noEmit`, and scoped `npx eslint` to verify GREEN**

---

### Task 2: Shared `V3CaseDetail` Motion Upgrades (Hero Parallax, Hold-to-Dive, Metric Counter Roll-Up, Scroll Reveals & `scrollContainerRef` Prop)

**Files:**
- Modify: `app/version-3/components/case-detail/v3-case-detail.tsx`

**Interfaces:**
- Consumes: `formatCounterValue`, `clamp01` from `./case-motion`, `usePrefersReducedMotion` from `./case-motion-hooks`.
- Produces: Passes `scrollContainerRef` (`RefObject<HTMLDivElement | null>`) as an optional prop to all 5 showcase components (`{ study, scrollContainerRef }`), while keeping `scrollContainerRef?: RefObject<HTMLDivElement | null>` optional so Tasks 3–7 compile cleanly in parallel!
- Adds:
  1. **Hero Scroll Parallax (`translate3d(0, scroll * 0.32, 0) scale(1.04 + p * 0.06)`)** on the Hero visual stage, auto-paused past `1.2 * vh` and disabled under reduced motion.
  2. **Hero "Hold to Dive" (`240ms` press)** smoothly zooming the hero visual (`scale(1.06)`) and fading hero caption/overlay (`opacity: 0.12`) while held, with a subtle `"Hold visual to inspect"` mono hint.
  3. **Metric Counter Roll-Up + Figma Handle Spring Pop**: `IntersectionObserver` (`threshold: 0.2`) animates numeric metrics from `0 -> target` (`0.95s power3.out`, staggered `0.12s`) via `formatCounterValue`, then sets `.is-counted` so `.cd-metric-key` border and its 4 `.cd-hd` handles pop in with spring bounce!
  4. **Editorial Scroll Reveals**: GSAP subtle rise (`y: 28 -> 0, opacity: 0 -> 1`) on Intro lede, Inspector hairline rows, Architecture nodes, and Deliverables when scrolled into view (instant under reduced motion).

---

### Task 3: Slug 01 (`youmed`) — Vetsocial Motion Parity

**Files:**
- Modify: `app/version-3/components/case-detail/showcase-youmed.tsx`

**Interfaces:**
- Signature: `export function ShowcaseYouMed({ study, scrollContainerRef }: { study: V3CaseStudyDetail; scrollContainerRef?: RefObject<HTMLDivElement | null> })`
- Implements exact Vetsocial motion:
  1. **`FIG. 01.1` Scroll-Parallax Depth Grid (`.vs-depth`)**: Upgrades from stacked click deck to a 4-column editorial portrait card grid (`2-col` on mobile, `4-col` on desktop) with `IntersectionObserver` `y: 90 -> 0, rotateX: -22 -> 0` stagger entrance, continuous scroll-driven opposing column parallax (`[-0.28, 0.42, -0.1, 0.52]` damped smoothly), pointer hover 3D tilt (`±14deg`) + specular radial sheen + sibling dim (`scale: 0.965, opacity: 0.4`) + click-to-inspect detail drawer!
  2. **`FIG. 01.2` Scroll-Coupled Opposing Bend Strips (`.vs-bend`)**: Replaces static CSS marquee with a `useCaseScrollFrame` rAF loop combining **continuous drift (`38 * dt * brake`) + scroll delta velocity (`scrollDelta * 0.75 * (0.35 + 0.65 * brake)`)** in opposing directions (`+1` / `-1`), smoothly braking `brake -> 0` when hovering any card and lighting up Figma corner handles on the hovered card!
  3. **`FIG. 01.3` Physics 3D Orbital Wheel (`.vs-ring`)**: Upgrades drag-snap ring with viewport fan-open entrance (`k: 0 -> 1` + initial `0.85 rad/s` spin impulse), circular wheel geometry with radial card tilt & `sin^6` apex scale peak, **exponential velocity inertia decay (`exp(-dt * 1.1)`) settling into `0.07 rad/s` ambient spin (pausing smoothly on hover)**, scroll-delta rotation coupling, live **`000°–359°`** hub degree telemetry, and deferred `setPointerCapture` so card clicks work cleanly!

---

### Task 4: Slug 02 (`doctor-workspace`) — Earbuds Restore Motion Parity

**Files:**
- Modify: `app/version-3/components/case-detail/showcase-doctor-workspace.tsx`

**Interfaces:**
- Signature: `export function ShowcaseDoctorWorkspace({ study, scrollContainerRef }: { study: V3CaseStudyDetail; scrollContainerRef?: RefObject<HTMLDivElement | null> })`
- Implements exact Earbuds Restore motion:
  1. **`FIG. 02.1` Sticky Scroll-Scrubbed Canvas Blueprint Build (`.er-build`)**: `260vh` sticky `min-h-[82vh]` `<canvas>` (collapses to single viewport at `p = 1` under reduced motion) driven by `stickyProgress ∈ [0, 1]`: `0.00–0.50` zooms out from rotated macro blueprint (`4.8x -> 1x`) drawing grid + dashed cross emblem contours + coordinate anchors (`492:500`); `0.50–0.68` fills solid emblem & shifts to Clinical White; `0.68–0.82` expands radial `#2A4FFB` Clean Blue flood; `0.82–1.00` slides lockup left & reveals `DOCTOR WORKSPACE` wordmark + live 5-step progress rail + zoom `XXX%` badge!
  2. **`FIG. 02.2` Interactive SVG Bezier Anchor Physics (`.er-fix`)**: Interactive SVG medical cross emblem with 12 draggable anchor squares; pulling any anchor applies `hyperbolicPull` resistance + `gaussianFalloff` deformation to neighboring anchors in real time, triggers an automatic gentle demo pull on first intersection, snaps back elastically (`0.9s expo.out`) on release with `soundEngine.playDrop()`, tracks `Broken → Restoring → Restored` status, live `X/Y` delta, and `restored 0X ×` counter (plus clickable workflow quick-fix pills below for keyboard/touch users!).
  3. **`FIG. 02.3` Radial `clip-path: circle()` Colour Flood (`.er-flood`)**: Hover/focus/click on any of the 4 swatch columns expands its flex (`1 -> 1.65`), animates a GSAP `clip-path: circle(0px at swatchX 100%) -> circle(Rpx)` wash across a dedicated flood stage, rolls the live **WCAG 2.1 contrast ratio** (`wcagContrastRatio`) + `AAA`/`AA` grade, and copies HEX safely on click!
  4. **`FIG. 02.4` Typography Hover/Focus Scrub (`.er-typo`)**: `pointerenter` / `focus` / `click` immediately scrubs weight live on `Aa`, clinical headline, and glyphs while sliding the active row `+10px` with an animated `#2A4FFB` indicator bar.
  5. **`FIG. 02.5` 3D Camera Keyframe Console (`.er-show`)**: Scroll-in scale (`0.88 -> 1`) + GSAP looping 5-angle 3D camera rig (`Three quarter`, `Front`, `From above`, `Turn`, `Rise` on `rotateX/Y/Z` + `scale`) pausing on hover/reduced-motion + click-to-cut shot switcher!

---

### Task 5: Slug 03 (`y360`) — Fabio Capri Motion Parity

**Files:**
- Modify: `app/version-3/components/case-detail/showcase-y360.tsx`

**Interfaces:**
- Signature: `export function ShowcaseY360({ study, scrollContainerRef }: { study: V3CaseStudyDetail; scrollContainerRef?: RefObject<HTMLDivElement | null> })`
- Implements exact Fabio Capri motion:
  1. **`FIG. 03.1` 3D Camera Keyframe Browser (`.fb-show`)**: Scroll-in scale (`0.88 -> 1`) + GSAP looping 5-angle 3D camera choreography (`Three quarter`, `Front`, `From above`, `Turn`, `Rise`) pausing on hover/reduced-motion + click-to-cut moment switcher!
  2. **`FIG. 03.2` Sticky Scroll-Driven 3D Turntable / Consult Deck (`.fb-tt`)**: `220vh` sticky `min-h-[84vh]` 3D tilted studio deck (`perspective: 1400px, rotateX(40deg)` on desktop, flatter on mobile; collapses cleanly under reduced motion):
     - Scroll `0.00 -> 0.48`: physically drops the telemetry disc from `translateZ(300px) rotateX(-24deg)` onto the platter (`0`) and swings the tonearm (`4deg -> 27deg`, `cubic-bezier(.65,0,.25,1)`).
     - Scroll `0.48 -> 0.68`: reveals session controls & tracklist (`opacity: 0 -> 1, y: 24 -> 0`).
     - Physics RPM velocity ramp (`lerp` angular velocity smoothly to `33` or `45` RPM) + **interactive polar-angle (`atan2(dy, dx)`) disc scratching** directly on the disc with velocity-reactive waveform & subtle audio ticks (`soundEngine.playKey()` throttled)!
  3. **`FIG. 03.3` 3D Spherical Dome Gallery (`.fg-dome`)**: Upgrades flat 1D strip to a multi-ring 3D spherical dome (`rotateY` × `rotateX` × `translateZ`) driven by 2-axis pointer drag + exponential angular inertia (`vy *= 0.95`, `vp *= 0.92`) settling into gentle ambient drift, pointer camera look (`±7° / ±5°`), deferred `setPointerCapture` so clicking any tile opens a zoomed blurred lightbox inspector (plus `←`/`→` keyboard focus support)!

---

### Task 6: Slug 04 (`kcb-portal`) — Explore Motion Parity

**Files:**
- Modify: `app/version-3/components/case-detail/showcase-kcb.tsx`

**Interfaces:**
- Signature: `export function ShowcaseKcb({ study, scrollContainerRef }: { study: V3CaseStudyDetail; scrollContainerRef?: RefObject<HTMLDivElement | null> })`
- Implements exact Explore motion:
  1. **`FIG. 04.1` 6-Screen Flow with 3D Entrance + Hover Tilt & Sibling Dim**: `y: 70 -> 0, rotateX: -18 -> 0` staggered entrance, hover 3D tilt + spotlight sheen + sibling dim (`0.45`) on desktop fine pointers.
  2. **`FIG. 04.2` Scroll-Scrubbed Auto-Wipe Fidelity Slider (`.ex-cmp`)**: Automatically smoothstep-scrubs fidelity from **`92% → 50%`** as the comparison enters the viewport (`useCaseScrollFrame`) until the user drags, moves the range slider, clicks a snap preset, or uses `ArrowLeft`/`ArrowRight` (`±5%`) directly on the stage!
  3. **`FIG. 04.3` Sticky Scroll-Driven SVG Cubic-Bezier Route Roadmap (`.ex-road`)**: `240vh` sticky `min-h-[82vh]` SVG cubic-Bezier path connecting 6 hexagonal GovTech pipeline nodes (`01 Province Query` → `02 RxJS Debounce` → `03 switchMap Cancel` → `04 PrimeNG Virtual Grid` → `05 License Audit` → `06 MOH Verified Registry`, collapses cleanly under reduced motion). Scroll progress draws the SVG path via **`strokeDashoffset`**, unlocks each hexagonal node as the curve reaches it, glides a **glowing radial beacon** smoothly along `path.getPointAtLength(len * p)`, fills a circular HUD progress ring (`000% → 100%`), rolls the province counter (`00 → 63+`), and reveals the verified completion badge at `100%` (while keeping every node clickable for detailed inspection)!

---

### Task 7: Slug 05 (`ecommerce-ai`) — LUA Motion Parity

**Files:**
- Modify: `app/version-3/components/case-detail/showcase-ecommerce-ai.tsx`

**Interfaces:**
- Signature: `export function ShowcaseEcommerceAi({ study, scrollContainerRef }: { study: V3CaseStudyDetail; scrollContainerRef?: RefObject<HTMLDivElement | null> })`
- Implements exact LUA motion:
  1. **`FIG. 05.1A` Sticky Scroll-Scrubbed 4-Slice Canvas Identity Build (`.lua-build`)**: `220vh` sticky `min-h-[80vh]` `<canvas>` (collapses to `p = 1` under reduced motion): `0.00–0.28` wipes 4 vertical palette columns (`Void`, `Midnight`, `Lavender`, `Canvas`) upward staggered with contrast-inverted `VISION.AI` typography; `0.40–0.82` collapses the 3 right columns sequentially rightward into full Void; `0.82–1.00` blooms a radial lavender aura behind the scaled mark (`1.00 -> 1.08`)!
  2. **`FIG. 05.1B` Pointer-Tracked Radial Spotlight Reticle (`.lua-logo`)**: Entrance draws concentric dashed SVG reticle rings via `strokeDashoffset: 1 -> 0` + masked wordmark slice rise; moving the pointer drives a **`210px` CSS radial spotlight** (`--gx, --gy`) illuminating technical construction guides, bounding-box vision tokens, and live X/Y coordinate readouts!
  3. **`FIG. 05.2` Radial `clip-path: circle()` Palette Flood (`.lua-flood`)**: Hover/focus/click expands swatch flex (`1 -> 1.65`), triggers a GSAP `clip-path: circle()` wash across the flood preview stage, rolls live **WCAG 2.1 contrast ratio** (`wcagContrastRatio`) + grade, and copies HEX safely on click!
  4. **`FIG. 05.3` Asymmetric 3D Tilt Split Showcase (`.lua-posts`)**: `y: 90 -> 0, rotateX: -20 -> 0` entrance + hover `quickTo` 3D tilt (`±12deg`), specular `.cd-tilt-sheen` radial light, sibling dim (`0.48`), and subtle opposing scroll parallax across the interactive Visual Search Photo Picker & Synced Socket.io Chat cards!

---

### Task 8: Final Integration, Code + UI Review & Full Verification

- Verify all 5 showcases receive `scrollContainerRef` from `V3CaseDetail` and work cleanly in both overlay and `/version-3/work/[slug]` standalone modes.
- Run:
  1. `node --test app/version-3/components/case-detail/case-motion.test.mjs app/version-3/data/v3-case-studies.test.mjs app/version-3/components/signature-sound.test.mjs app/version-2/components/audio-engine.test.mjs`
  2. `npx tsc --noEmit`
  3. Scoped `npx eslint` on all modified/created files
  4. `npm run build` (confirming all 13/13 static pages build with exit code 0)
- Run focused `code-reviewer` check on motion loops, pointer captures, and cleanup before reporting completion.

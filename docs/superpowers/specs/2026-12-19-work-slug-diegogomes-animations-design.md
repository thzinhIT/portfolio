# `diegogomes.nl` Per-Slug Motion & Animation Parity Design

**Date:** 2026-12-19
**Scope:** Shared Case View motion engine + all 5 Version 3 Work Case Study showcases (`case-motion.ts`, `v3-case-detail.tsx`, `showcase-youmed.tsx`, `showcase-doctor-workspace.tsx`, `showcase-y360.tsx`, `showcase-kcb.tsx`, `showcase-ecommerce-ai.tsx`, `v3.css`)
**Size:** Project

## Intent & Why

Elevate the 5 Version 3 Work Case Study detail pages from static click/CSS widgets to full `diegogomes.nl`-grade scroll-driven, physics-driven, and 3D-choreographed interactive animations — matching the exact signature motion language of each counterpart on `diegogomes.nl` (`Vetsocial → youmed`, `Earbuds Restore → doctor-workspace`, `Fabio Capri → y360`, `Explore → kcb-portal`, `LUA → ecommerce-ai`) while working identically in both overlay mode (`/version-3?case=<slug>`) and standalone route mode (`/version-3/work/[slug]`).

## Goals, Non-Goals & Anti-Goals

### Goals
- **Unified Dual-Scroller Motion Engine (`case-motion.ts`):** Pure scroll-progress, sticky-scrub, hyperbolic/Gaussian spring math, and real WCAG contrast calculation helpers that work identically whether scrolling inside `.cv-scroll` (`mode="overlay"`) or `window` (`mode="page"`), pausing off-screen via `IntersectionObserver`.
- **Shared Case View Motion (`v3-case-detail.tsx`):**
  - Hero scroll parallax (`translate3d(0, scroll * 0.38, 0)` + gentle zoom `1.06 -> 1.12`) and "Hold to dive" long-press hero focus zoom.
  - Scroll-triggered metric counter roll-up (`0 -> target`) + spring-popping Figma `.cd-hd` corner handles (`cubic-bezier(.34,1.56,.64,1)` stagger) on `.cd-metric-key`.
  - Scroll-reveal animations on narrative blocks and Figma Inspector hairline rows.
- **Slug 01 — `youmed` (Vetsocial motion parity):**
  - `FIG. 01.1` **4-Col Scroll-Parallax Depth Grid (`.vs-depth`)**: `y: 120 -> 0, rotateX: -26 -> 0` entrance, opposing column scroll parallax (`[-0.35, 0.55, -0.1, 0.8]`), hover 3D tilt (`±14deg`) + spotlight sheen + sibling dim (`0.38`).
  - `FIG. 01.2` **Scroll-Coupled Opposing Bend Strips (`.vs-bend`)**: continuous frame-loop drift + scroll-delta velocity boost in opposing directions, smoothly braking to `0` on hover with Figma selection handles.
  - `FIG. 01.3` **3D Physics Orbital Wheel (`.vs-ring`)**: viewport fan-open (`k: 0 -> 1`) with initial angular impulse, circular wheel geometry (`cos/sin`, radial rotation, `sin^6` apex scale peak), pointer drag + exponential inertia decay settling into `0.07 rad/s` ambient spin (stopping smoothly on hover) + scroll-delta rotation + live `000°–359°` degree hub readout.
- **Slug 02 — `doctor-workspace` (Earbuds Restore motion parity):**
  - `FIG. 02.1` **Sticky Scroll-Scrubbed Canvas Blueprint Build (`.er-build`)**: `280vh` sticky `100vh` `<canvas>` scrubbed by scroll `0 -> 1` (macro rotated blueprint zoom-out `5x -> 1x` with dynamic grid & dashed Bezier contours → solid emblem fill → radial `#2A4FFB` Clean Blue flood → lockup pan + wordmark reveal + 5-step sidebar & zoom `%`).
  - `FIG. 02.2` **Interactive SVG Bezier Anchor Physics (`.er-fix`)**: 12 draggable anchor nodes with hyperbolic pull resistance and Gaussian neighbor field deformation (`exp(-distSq / 5200)`), auto-demo pull on first view, `expo.out` spring snap-back, live `X/Y` telemetry, and restore counter.
  - `FIG. 02.3` **Radial `clip-path: circle()` Colour Flood (`.er-flood`)**: hover/focus/click expands swatch flex (`1 -> 1.7`), expands circular colour wash from swatch center (`0.95s expo.out`), and rolls live WCAG 2.1 contrast ratio (`XX.X:1` + `AAA`/`AA` badge).
  - `FIG. 02.4` **Hover/Focus Typography Scrub (`.er-typo`)**: `pointerenter`/`focus`/`click` sweeps weight live across `Aa`, headline, and glyphs with row slide `+10px` and accent bar scale.
  - `FIG. 02.5` **3D Camera Keyframe Console (`.er-show`)**: scroll-in scale (`0.86 -> 1`) + looping 5-angle GSAP 3D camera rig (`Three quarter`, `Front`, `From above`, `Turn`, `Rise`) + click-to-cut shots.
- **Slug 03 — `y360` (Fabio Capri motion parity):**
  - `FIG. 03.1` **3D Camera Keyframe Browser (`.fb-show`)**: scroll-in scale (`0.86 -> 1`) + looping 5-angle GSAP 3D camera choreography + click-to-cut moments.
  - `FIG. 03.2` **Sticky Scroll-Driven 3D Turntable / Consult Deck (`.fb-tt`)**: `230vh` sticky `100vh` 3D tilted deck (`rotateX(46deg)`): scroll `0 -> 0.5` drops the disc from `translateZ(340px) rotateX(-26deg)` onto the platter, swings tonearm `4deg -> 27deg`, ramps RPM angular velocity smoothly with inertia, reveals session copy (`0.5 -> 0.65`), and supports direct polar-angle (`atan2`) disc scratching with audio ticks.
  - `FIG. 03.3` **3D Spherical Dome Gallery (`.fg-dome`)**: multi-row 3D spherical tile dome with 2-axis pointer drag + exponential angular inertia settling into gentle ambient drift, hover camera look (`±7° / ±5°`), and click-to-zoom blurred lightbox.
- **Slug 04 — `kcb-portal` (Explore motion parity):**
  - `FIG. 04.1` **6-Screen Flow with 3D Entrance + Hover 3D Tilt & Sibling Dim**.
  - `FIG. 04.2` **Scroll-Scrubbed Auto-Wipe Fidelity Slider (`.ex-cmp`)**: automatically smoothstep-scrubs `92% -> 50%` on scroll entry until user drags, uses range input, or presses `ArrowLeft`/`ArrowRight` (`±5%`).
  - `FIG. 04.3` **Sticky Scroll-Driven SVG Cubic-Bezier Route Roadmap (`.ex-road`)**: `250vh` sticky `100vh` SVG cubic-Bezier path connecting hexagonal MOH nodes — scroll draws path via `strokeDashoffset`, unlocks nodes sequentially, moves a radial beacon along `getPointAtLength()`, fills circular HUD progress ring (`000% -> 100%`), rolls province/accuracy counter, and reveals verified completion banner at `100%`.
- **Slug 05 — `ecommerce-ai` (LUA motion parity):**
  - `FIG. 05.1A` **Sticky Scroll-Scrubbed 4-Slice Canvas Identity Build (`.lua-build`)**: `230vh` sticky `100vh` `<canvas>` where 4 vertical palette slices wipe upward staggered with contrast-inverted `VISION.AI` wordmark, collapse sequentially rightward (`0.42–0.84`) into full Void, and bloom a lavender aura (`scale 1.00 -> 1.08`).
  - `FIG. 05.1B` **Pointer-Tracked Radial Spotlight Reticle (`.lua-logo`)**: entrance draws dashed concentric SVG reticle circles via `strokeDashoffset` + masked wordmark slice rise, while pointer movement drives a `210px` radial spotlight revealing technical construction guides & live X/Y coordinates.
  - `FIG. 05.2` **Radial `clip-path: circle()` Palette Flood (`.lua-flood`)**: circular wash + live WCAG contrast ratio counter + click-to-copy HEX.
  - `FIG. 05.3` **Asymmetric 3D Tilt Split Cards (`.lua-posts`)**: `y: 110, rotateX: -22` entrance + hover `quickTo` 3D tilt (`±14deg`), `z: 60`, radial sheen, sibling dimming (`0.42`), and scroll parallax across Visual Search & Socket.io Chat cards.

### Non-Goals
- No new npm dependencies (use existing GSAP 3.15, Canvas 2D, SVG, CSS 3D, Web Audio `soundEngine`).
- Do not break standalone static routes `/version-3/work/[slug]` or existing unit tests.
- Do not sacrifice mobile `375px` usability or `prefers-reduced-motion: reduce` accessibility (every sticky scroll stage gracefully collapses to its completed interactive state under reduced motion).

### Anti-Goals
- Always-running 60fps rAF loops when off-screen (every animation loop MUST pause when outside viewport via `IntersectionObserver`).
- ScrollTrigger scroller conflicts breaking overlay scroll or main page Lenis.
- Broken clicks during pointer drags (keep deferred `setPointerCapture` after `> 6px` drag threshold!).

## Constraints
- Next.js 16.4.6 (`output: "export"`), React 19, TypeScript strict, Tailwind CSS v4, GSAP 3.15.
- Zero new entries in `package.json`.
- Pure motion math (`case-motion.ts`) unit-tested via Node 24's `node --test`.
- Must pass `node --test`, `npx tsc --noEmit`, scoped `npx eslint`, and `npm run build`.

## Approaches Considered
1. **Shared Dual-Scroller Motion Engine (`case-motion.ts`) + Per-Slug Animation Upgrades (Chosen):** Pass `scrollContainerRef` from `V3CaseDetail` into all 5 showcases and use a lightweight `IntersectionObserver`-gated rAF/scroll engine + GSAP tweens. Zero ScrollTrigger scroller conflicts, works identically in overlay & standalone pages, cleanly parallelizable across the 5 showcase files.
2. **Nested GSAP ScrollTrigger with `scroller` prop (Rejected):** Frequently conflicts with Lenis smooth scroll and requires teardown/re-refresh races on modal open/close/resize.
3. **Pure CSS scroll-driven `animation-timeline: view()` (Rejected):** Incomplete cross-browser support (Safari/Firefox edge cases) and cannot drive canvas blueprints, physics inertia, or polar-angle disc scratching.

# Version 3 Instant Pre-Paint Loading & Seamless Intro Handoff — Design Spec

## 1. Intent & Why

On `/version-3`, static HTML export (`output: "export"`) currently renders `introOpen = false` on initial load. Users see a brief flash/delay of the static Hero section while waiting for JavaScript bundles to download, React to hydrate, and `useEffect` to mount `V3Intro` — after which fonts and key intro images (`/Firefly_RemoveBackground.png`, `/avatar.jpg`) may still be decoding.

The goal is to match `https://diegogomes.nl/` (`html.intro-pending` pre-paint boot gate): render an editorial dark-grid Figma loading frame at **frame 0** (before first paint of Hero), preload critical intro images and fonts behind it with live `00% → 100%` progress telemetry, and hand off seamlessly into Beat 1 of `V3Intro` so the motion film starts immediately with zero Hero flash and zero asset hitching (*"vô xong là được luôn"*).

## 2. Goals, Non-Goals, Anti-Goals

### Goals
- **Zero Hero Flash on Fresh Visit:** Synchronous inline `<script>` runs before first paint of `/version-3` content and activates `html.v3-intro-pending`, displaying `#v3-boot-gate` immediately at `z-index: 130`.
- **1:1 Editorial Loader Visuals:** `#v3-boot-gate` shares the exact dark void `#040306`, `.v3-bg-grid`, `.v3-intro-radial`, `.v3-intro-vignette`, dashed Figma guides, `184×124` (`sm:220×136`) selection box, corner handles, `Text / Hero — Satoshi Black` label, `W 184 × H 120` badge, and footer telemetry layout of `V3Intro` Beat 1.
- **Bounded Critical Asset Preloading:** Preload `/Firefly_RemoveBackground.png`, `/avatar.jpg`, and `document.fonts.ready` with high priority (`fetchpriority="high"`), bounded by a `2200ms` max wait so slow networks never stall.
- **Seamless Beat 1 Handoff (`warmStart`):** When handing off from `#v3-boot-gate` at `100%`, `V3Intro` starts with Beat 1's Figma box already at `scale: 1, opacity: 1` (`0.56s` timeline position) so it flows directly into the `0.76s` stretch and `0.95s` `HELLO.` cut without re-animating the same box twice.
- **Smart Bypasses & Safety Nets:**
  - Bypass loader & intro when `?case=<valid-slug>`, `?nointro`, non-top `#hash`, `sessionStorage.getItem("v3_intro_seen") === "1"`, or `prefers-reduced-motion: reduce`.
  - Allow `Skip intro →` (and `Escape` / `Space`) to dismiss the loader immediately **both before React hydrates and while assets are preloading**.
  - Fail-safe safety net removes `v3-intro-pending` on module script load error or if React has not marked `html.v3-booted` within `4000ms` after `DOMContentLoaded`.

### Non-Goals
- No changes to `/`, `/version-2`, or Selected Work case study detail showcases.
- No external npm dependencies.

### Anti-Goals
- Never trap the user on an infinite loading screen if an image 404s, fonts hang, `sessionStorage` throws, or JS fails to load.
- Never cause React 19 hydration mismatch warnings on `<html>` or `/version-3`.
- Never play intro audio if the user clicked `Skip intro →` during loading.

## 3. Constraints

- Next.js `16.2.1` App Router with `output: "export"` and `images: { unoptimized: true }` (`13/13` static pages must build cleanly).
- React `19.2.4` strict hydration rules (`suppressHydrationWarning` on `<html ...>` in `app/layout.tsx` for pre-paint `html.v3-intro-pending` / `html.v3-booted` classes).
- Default audio behavior preserved: intro starts with `Sound on` (`soundEngine.setEnabled(true, false)`) unless skipped early.

## 4. Approaches Considered

1. **Pre-Paint SSR Boot Gate + Synchronous Inline Script + Bounded Asset Preloader (Selected):**
   - Renders `#v3-boot-gate` in `app/version-3/layout.tsx` + synchronous inline boot `<script>` that sets `html.v3-intro-pending` before first paint, injects `<link rel="preload" as="image" fetchpriority="high">`, supports pre-hydration skip + fail-safe timeout, and hands off at `100%` into `<V3Intro warmStart />`.
   - *Pros:* True frame-0 coverage (zero Hero flash), SSG-compatible, zero hydration mismatch, instant film playback once `100%` completes.
2. **Client-Only React State Loader inside `Version3Page` (Rejected):**
   - Cannot run until JS bundles download and React hydrates, leaving the initial Hero flash and blank delay unsolved.

## 5. Architecture & File Breakdown

- `app/version-3/lib/v3-boot-preloader.ts` (+ `.test.mjs`):
  - Single source of truth for `V3_CRITICAL_INTRO_IMAGES`, `shouldShowIntroOnBoot()`, `buildV3PrePaintBootScript()`, and `runV3IntroPreload()`.
- `app/version-3/components/v3-boot-gate.tsx`:
  - Static markup for `#v3-boot-gate` + inline `<script>` rendered at the top of `Version3Layout`.
- `app/layout.tsx` & `app/version-3/layout.tsx` & `app/version-3/v3.css`:
  - `suppressHydrationWarning` on `<html>`; `.v3-boot-gate` and `html.v3-intro-pending` styling & crossfade handoff (`html.v3-boot-handoff`).
- `app/version-3/components/v3-intro.tsx` & `app/version-3/page.tsx`:
  - `warmStart?: boolean` prop on `V3Intro` + `runV3IntroPreload` orchestration in `Version3Page`.

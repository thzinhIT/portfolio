# Version 3 Work Case Study Detail Pages Design (`diegogomes.nl` Parity)

**Date:** 2026-12-19
**Scope:** Version 3 Work detail experience (`app/version-3/components/case-detail/*`, `app/version-3/components/v3-work-modal.tsx`, `app/version-3/work/[slug]/page.tsx`, `app/version-3/data/v3-case-studies.ts`, `app/version-3/v3.css`, `app/version-3/page.tsx`)
**Size:** Project

## Intent & Why

Upgrade the Version 3 Work detail experience from a basic text modal (`v3-work-modal.tsx`) into full-screen, editorial case study pages modeled directly after `https://diegogomes.nl/`'s Case View (`#case-view`). Each of Thanh Vinh's 5 projects (`youmed`, `doctor-workspace`, `y360`, `kcb-portal`, `ecommerce-ai`) becomes an interactive visual showcase with a cohesive magazine-grade shell, stair-curtain transitions, Figma Inspector metadata, impact metrics with Figma handles, bespoke interactive chapters tailored to each project's domain, and shareable direct URLs.

## Goals, Non-Goals & Anti-Goals

### Goals
- **Signature `diegogomes.nl` Case View Shell:**
  - 10-bar staggered stair-curtain wipe (`.cv-stairs`) on open, close, and Next Case transitions (skipped gracefully under `prefers-reduced-motion: reduce`).
  - Fixed floating top-right controls: **Close `[Esc]`** (or **Back to Work** on standalone route) and **Sound on / Sound off** synced with `soundEngine`.
  - Smooth scrollable full-screen stage with reading progress bar, `Escape` keyboard close, body scroll lock while overlay is open, and automatic scroll-to-top when switching cases.
  - Shared editorial structure: full-bleed Hero (`FIG. 0X — Category` + giant uppercase display title + live hero showcase visual), asymmetric 2-column Intro (`cd-lede` + Figma Inspector `<dl>` + magnetic `Live Project ↗` CTA), 4-column Impact Metrics strip (with 1 Figma-handled key metric `.vs-key`), narrative chapters (*The Goal / The Challenge / The Result*), Architecture Flow & Key Deliverables, and Next Case Study footer curtain.
- **5 Bespoke Project Showcases (1:1 parity with `diegogomes.nl`'s 5 work items):**
  1. **`youmed` (Vetsocial pattern):** 4-col Performance Metrics (`< 1.1s` FCP key metric) -> `FIG. 01.1` 3D Depth Stack of patient booking views -> `FIG. 01.2` Dual Opposing Curved/Tilted UI Screen Strips -> `FIG. 01.3` Interactive Drag-to-Spin 3D Orbital Module Ring.
  2. **`doctor-workspace` (Earbuds Restore pattern):** `FIG. 02.1` Scroll/Toggle Blueprint-to-Solid Clinical Console Build -> `FIG. 02.2` Interactive "Restore 06 Anchors" clinical workflow tiles (click/tap to snap broken states into zero-reload state with live counter) -> `FIG. 02.3` Full-Bleed 4-Col Colour System Flood (click/tap to copy HEX) -> `FIG. 02.4` Interactive Satoshi Typography Specimen (weight switcher + glyph strip) -> `FIG. 02.5` Multi-Shot Console Showcase (click/tap for next shot) -> Impact Metrics (`0ms` queue switch reload).
  3. **`y360` (Fabio Capri pattern):** `FIG. 03.1` 3D Tilted Browser Showcase (click/tap for next moment) -> `FIG. 03.2` Interactive Telehealth & CME Deck (adapted from Fabio's turntable: interactive spinning disc / waveform dial with play/pause pulse & 5 switchable consult/course tracks) -> `FIG. 03.3` Interactive Drag/Click 3D Fanned Module Gallery with focus detail card.
  4. **`kcb-portal` (Explore pattern):** `FIG. 04.1` 6-Screen Nationwide Flow Strip (hover/click focus) -> `FIG. 04.2` Interactive Wireframe-to-Production Fidelity Slider (`000%–100%`, drag the divider line) -> `FIG. 04.3` 4-Stage Angular + RxJS + PrimeNG + MOH Registry Architecture Roadmap.
  5. **`ecommerce-ai` (LUA pattern):** `FIG. 05.1` Visual Identity & Gemini Vision Reticle Scan Stage -> `FIG. 05.2` Full-Bleed 4-Col Palette Flood (click/tap to copy HEX) -> `FIG. 05.3` Split Interactive Showcase (switch uploaded gadget photos on left to update Gemini Vision matches + synced Socket.io support thread on right).
- **Dual-Mode Access (Overlay + Shareable Static Route):**
  - Opening any project from `/version-3#work` launches the full-screen overlay immediately without losing scroll position, syncing `?case=<slug>` in the URL via `history.replaceState` (and auto-opening on page load if `?case=<slug>` is present).
  - Dedicated static route `/version-3/work/[slug]` (`generateStaticParams` for all 5 slugs) renders the exact same `V3CaseDetailView` standalone for direct shareable links and static export compatibility.
- **Audio & Design-System Cohesion:**
  - Reuse `soundEngine` (`playClick`, `playDrop`, `playKey`) gated by the global Sound toggle.
  - Preserve Version 3's `#040306` / `#140C23` / `#EDECF1` / `#B4A1FB` palette, `Satoshi` + `JetBrains Mono` typography, and `FigmaHoverOverlay` compatibility.
  - Keep screenshot slots optional (`string | null`) so real screenshots can replace code-crafted UI mockups later without layout rewrites.

### Non-Goals
- No backend CMS, database, or dynamic server rendering (`output: "export"` static export must remain unbroken).
- No fabricated external dependencies (zero new npm packages).
- Do not modify Version 1 (`/`) or Version 2 (`/version-2`) routes.

### Anti-Goals
- Wall-of-text modals that look like a generic blog post instead of an interactive exhibition.
- Broken mobile layouts (every 3D strip, orbital ring, fidelity slider, and split view must remain touch-friendly and overflow-safe on 375px viewports).
- Scroll-jank, leaked listeners/timers, or broken `Lenis` scroll trapping when opening/closing the overlay.

## Constraints
- Next.js 16.4.6 App Router with `output: "export"` (dynamic routes must export `generateStaticParams` and `await params`).
- React 19, TypeScript strict mode, Tailwind CSS v4, GSAP 3.15, existing `soundEngine`.
- Zero new entries in `package.json`.
- Pure helper/data modules must be unit-tested via Node 24's built-in `node --test`.
- Must pass `node --test`, `npx tsc --noEmit`, scoped `npx eslint`, and `npm run build` (including static generation of all 5 `/version-3/work/[slug]` routes).

## Approaches Considered

1. **Unified `V3CaseDetailView` Shell + Modular Per-Project Showcase Components + Dual-Mode Overlay & Static Route (Chosen):**
   - Build one rich editorial shell (`v3-case-detail.tsx`) with `.cv-stairs` transition, floating chrome, Hero, Intro/Inspector, Metrics, Narrative blocks, Architecture/Deliverables, and Next Case footer, plugging in 5 focused per-project interactive showcase components (`case-detail/showcase-*.tsx`) driven by structured case data (`v3-case-studies.ts`). Mount inside both `V3WorkModal` (with `?case=<slug>` sync on `/version-3`) and `/version-3/work/[slug]/page.tsx`.
   - *Trade-offs:* Clean separation of concerns (each project showcase is an independent ~150–250 line file), supports parallel implementation cleanly, zero duplicated markup between overlay and standalone URLs.
2. **Overlay-only modal inside `v3-work-modal.tsx` (Rejected):**
   - Matches `diegogomes.nl` visually, but lacks clean standalone `/version-3/work/<slug>` shareable pages and risks turning `v3-work-modal.tsx` into a 1,500-line monolith.
3. **Standalone route-only pages without overlay (Rejected):**
   - Loses `diegogomes.nl`'s instant stair-curtain overlay UX and resets main-page scroll position when returning to `#work`.

## Architecture & File Map

- `app/version-3/data/v3-case-studies.ts` (+ `.test.mjs`): Rich structured editorial data for all 5 projects (hero subtitle/accent, inspector metadata pairs, 4 impact metrics with `isKey` flag, goal/challenge/result narratives, bespoke showcase datasets, palette swatches, next-case helper `getAdjacentCaseStudy`, slug validator `getCaseStudyDetail`).
- `app/version-3/components/case-detail/showcase-youmed.tsx`: `FIG. 01.1` 3D Depth Stack, `FIG. 01.2` Dual Opposing Curved Screen Strips, `FIG. 01.3` Interactive Drag-to-Spin 3D Orbital Module Ring.
- `app/version-3/components/case-detail/showcase-doctor-workspace.tsx`: `FIG. 02.1` Blueprint-to-Solid Console Build, `FIG. 02.2` Interactive Restore 06 Anchors Tiles, `FIG. 02.3` Click-to-Copy 4-Col Colour Flood, `FIG. 02.4` Interactive Satoshi Typography Specimen, `FIG. 02.5` Multi-Shot Console Switcher.
- `app/version-3/components/case-detail/showcase-y360.tsx`: `FIG. 03.1` 3D Tilted Browser Multi-Moment Showcase, `FIG. 03.2` Interactive Telehealth & CME Deck (turntable-inspired dial + waveform + 5 tracks), `FIG. 03.3` Interactive Fanned Module Gallery with Focus Inspector.
- `app/version-3/components/case-detail/showcase-kcb.tsx`: `FIG. 04.1` 6-Screen Flow Strip, `FIG. 04.2` Interactive Wireframe-to-Production Drag Fidelity Slider (`000%–100%`), `FIG. 04.3` 4-Stage Angular/RxJS/PrimeNG Pipeline Roadmap.
- `app/version-3/components/case-detail/showcase-ecommerce-ai.tsx`: `FIG. 05.1` Gemini Vision Reticle Scan Stage, `FIG. 05.2` Click-to-Copy 4-Col Colour Flood, `FIG. 05.3` Interactive Split Showcase (Visual Search Photo Picker + Synced Live Socket.io Chat).
- `app/version-3/components/case-detail/v3-case-detail.tsx`: Shared full-screen editorial shell (10-bar `.cv-stairs` curtain transition, floating Close/Back + Sound toggle, reading progress bar, full-bleed Hero, asymmetric Intro + Figma Inspector, 4-col Metrics with Figma handles, Narrative chapters + dynamic project showcase slot, Architecture Flow & Deliverables, Next Project curtain footer).
- `app/version-3/components/v3-work-modal.tsx`: Thin overlay wrapper hosting `V3CaseDetail` with `role="dialog"`, `aria-modal="true"`, `data-lenis-prevent`, Escape handling, body overflow lock, and smooth open/close curtain choreography.
- `app/version-3/work/[slug]/page.tsx` + `app/version-3/work/[slug]/work-detail-client.tsx`: Static-exported standalone detail pages (`generateStaticParams` for all 5 slugs, `await params`, `metadata` per project).
- `app/version-3/page.tsx`: Sync `?case=<slug>` URL query parameter with `activeSlug` (read on mount + update via `history.replaceState` on open/switch/close), pass `soundOn` & `onToggleSound` into `V3WorkModal`.
- `app/version-3/v3.css`: Scoped `.cv-*` / `.cd-*` styles (10-bar stair curtain keyframes, Figma Inspector grid, `.vs-key` corner handles, curved opposing marquee tracks, mobile responsive rules, reduced-motion overrides).

## Left to the Builder
- Exact CSS keyframe durations, easing curves, and micro-spacing tuned to match Version 3's existing `v3.css` aesthetic.
- Exact copy polish for the mock UI cards inside each interactive showcase so every label reflects authentic clinical/healthcare/e-commerce domain details.

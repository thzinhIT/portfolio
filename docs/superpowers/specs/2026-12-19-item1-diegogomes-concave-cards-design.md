# Item 01 (`YouMed`) `diegogomes.nl` Concave 3D Glass Card Carousel Design

**Date:** 2026-12-19
**Scope:** Item 01 Selected Work & Case Hero card carousel (`cc-carousel-math.ts`, `v3-flex-carousel.tsx`, `v3-work-showcase.tsx`, `v3-case-detail.tsx`, `v3.css`, `public/work/youmed-1..5.png`)
**Size:** Small-to-Medium Feature Upgrade

## Intent & Why

Replace Item 01 (`YouMed`)'s low-height warped Three.js bent-mesh carousel and mixed-style 6-image set with `diegogomes.nl`'s authentic `.cc` **Concave 3D Glass-Reflection Card Cylinder** and a 100% cohesive 5-screen official YouMed image set — delivering razor-sharp native `<img>` typography, glossy floor reflections, dynamic diagonal glass sheen, peripheral depth shading, studio velvet vignettes, spring-snapping physics, and full stage height matching Projects 02–05.

## Goals, Non-Goals & Anti-Goals

### Goals
- **Authentic `.cc` Concave 3D Cylinder Geometry:** Arrange 10 `9:16` (`0.5625`) panels (the 5 cohesive official YouMed screens duplicated `2×` for a gapless panoramic arc) around a concave cylinder (`x = sin(G) * d`, `z = (1 - cos(G)) * d`, `rotateY(-G rad)`), with `perspective = round(d * 1.15)` and subtle pointer camera parallax.
- **Exact `diegogomes.nl` Card Material & Studio Lighting (`.v3-cc-*`):**
  - `12px` rounded card bezel, `1px` glass border, top inner specular highlight (`inset 0 1px rgba(255,255,255,0.18)`), deep drop shadow, and **glossy floor reflection** (`-webkit-box-reflect: below 12px linear-gradient(transparent 64%, rgba(0,0,0,0.24))`).
  - **Dynamic diagonal glass sheen (`.v3-cc-gl`)** translating across each card surface as a function of angle `G` (`(G + 0.22) * -190%`).
  - **Dynamic peripheral & sibling depth shade (`.v3-cc-sh`)** darkening outer cards smoothly and dimming siblings when hovering an active card, while the hovered card pops forward along its normal (`translateZ(hover * cardH * 0.09)`).
  - **Figma selection frame (`.v3-cc-sel`)** with 4 corner squares + dimension badge (`YouMed · Screen 0X   784 × 1392`) shown on hover in Hero mode.
  - **Velvet studio backdrop** (`#1e1336 -> #0c0815 -> #06040a`), lavender floor glow at `--cc-floor`, and deep left/right edge vignettes.
- **Signature Physics & Spring Choreography:**
  - Center-dwell breathing autoplay drift (`S * step * (0.2 + 0.8 * sin²(π * dist / step))`), entrance sweep (`-2.2 * step -> 0`) on first intersection, offscreen rAF pause via `IntersectionObserver`.
  - Deferred-capture horizontal pointer drag (`> 6px` threshold, `touch-pan-y` safe) with velocity tracking and critically damped spring snap (`34 * (target - C) - 9.5 * vel`) to the nearest card.
  - Plain click/tap (`< 6px` drag) on the Selected Work card stage opens the YouMed Case Study (`onOpenCase("youmed")`), matching Items 02–05!
- **Cohesive 5-Screen Official YouMed Dataset & Full Stage Height:**
  - Use the 5 visually unified official YouMed screens (`youmed-1.png`..`youmed-5.png`: Home Booking, Hospital Booking, Doctor Discovery, Online Video Consult, YouMed Store Pharmacy — removing the mismatched hospital satellite screens).
  - Upgrade Item 01's stage height in `V3WorkShowcase` to `h-[340px] sm:h-[410px] lg:h-[min(66vh,43vw)]` (matching Items 02–05) and reuse `<V3FlexCarousel variant="hero" />` in YouMed's Case Detail Hero stage (including Hold-to-Dive hyperspeed spin!).

### Non-Goals
- Do not modify Items 02–05 (`V3WorkReel`) or add any npm packages.

### Anti-Goals
- Blurred/warped text caused by WebGL canvas resampling.
- Trapping mobile vertical page scrolling (`touch-pan-y` + `|dx| > |dy|` drag gate required).

## Approaches Considered
1. **CSS 3D `preserve-3d` Concave Cylinder with Direct DOM rAF Physics (`diegogomes.nl` exact `.cc` architecture — Chosen):** Native browser subpixel `<img>` sharpness, real `-webkit-box-reflect` floor reflections, zero WebGL context overhead, zero React re-renders per frame, and exact visual/motion parity with `diegogomes.nl`.
2. **Keep Three.js WebGL `V3FlexCarousel` and tweak shaders (Rejected):** WebGL texture resampling softens fine UI text, cannot use CSS `-webkit-box-reflect` or crisp DOM Figma `.cc-sel` frames cleanly, and consumes an extra WebGL context on the main page.

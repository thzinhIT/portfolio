# Item 01 (`YouMed`) Case Detail Page — 1:1 `diegogomes.nl` (`#case-vetsocial`) Effects Design

**Date:** 2026-12-19
**Scope:** Item 01 (`youmed`) Case Detail page & shared editorial shell (`v3.css`, `showcase-youmed.tsx`, `v3-case-detail.tsx`, `public/work/youmed-1..8.png`)
**Size:** Medium Feature Upgrade

## Intent & Why

Make the Case Detail page of Item 01 (`YouMed`) look, feel, and animate identically to `#case-vetsocial` on `https://diegogomes.nl/` by replacing boxed/text-card placeholders with full-bleed `100svh` Hero staging, hairline giant rolling metrics, asymmetric 12-column editorial blocks, and all three real-image `9:16` motion showcases (`.vs-depth` 8-card scroll-parallax & `z: 70` 3D hover grid, `.vs-bend` edge-masked opposing scroll-velocity tracks, and `.vs-ring` giant bottom-anchored `1100px` semicircular Ferris-wheel arch with `16` radial cards and center degree hub).

## Exact Visual & Motion Parity with `#case-vetsocial`

1. **Full-Viewport `100svh` Hero Stage (`.cd-hero-full`):**
   - Full-bleed `100vw × 100svh` edge-to-edge stage (no boxed `max-w-[1320px]` frame) hosting the 3D Concave Glass Card Cylinder (`V3FlexCarousel variant="hero"`) as `.cd-hero-full-media` (`position: absolute; inset: 0`), with bottom-left `.cd-hero-full-info` (`FIG. 01` pill + giant `clamp(56px, 11.5vw, 210px)` uppercase `YOUMED` title), scroll parallax (`translate3d(0, scroll * 0.35, 0)`), and **Hold-to-Dive** long-press fading out `.cd-hero-full-info` while accelerating the cylinder with subtle audio ticks.
2. **Editorial Intro + `.vs-num` Giant Hairline Rolling Metrics:**
   - 12-column asymmetric intro (`span 7` bold lede + `col 9 / span 4` hairline Figma Inspector & `youmed.vn ↗` button).
   - `.vs-num`: hairline top & vertical dividers (no separate card boxes), `01..04` auto counter on `<dt>`, giant `clamp(40px, 5.1vw, 104px)` `<dd>` numbers rolling from `0 -> target`, and `.vs-key` popping its accent border + 4 corner `.cd-hd` squares (`cubic-bezier(0.34, 1.56, 0.64, 1)`) on `.is-counted`.
3. **Asymmetric Narrative Blocks (`.cd-block`) & Figure Bars (`.vs-k`):**
   - `The goal` and `The result` placed at `col 3 / span 6`; `The challenge` shifted to `col 6 / span 6`.
   - `.vs-k`: crisp white `FIG. 01.X` pill + title + animated `1px` rule (`scaleX(0 -> 1)` on reveal) + tabular `<small><b>08</b> screens / <b>784</b> × <b>1392</b></small>`.
4. **`FIG. 01.1` — `.vs-depth` (8-Card `4×2` Portrait `9:16` Image Grid):**
   - Uses 8 distinct official `9:16` YouMed PNGs (`youmed-1..8.png`).
   - Scroll entrance: `opacity: 0 -> 1, y: 120 -> 0, rotationX: -26 -> 0` (`1.4s expo.out`, `0.09s` stagger) + inner `img scale: 1.3 -> 1` (`1.9s expo.out`).
   - Opposing column scroll parallax: `L = [-0.35, 0.55, -0.1, 0.8]` (desktop) / `[-0.3, 0.6]` (mobile), `maxShift = min(220, vh * 0.22)`, column-varied damping `7 - col * 1.2`.
   - Fine-pointer hover (`quickTo`): `.vs-depth.is-focus` shrinks & dims all 7 siblings (`scale: 0.965, opacity: 0.38`), lifts hovered card `z: 70`, tilts `rotationX/Y: ±16deg`, scales & counter-pans inner `img` (`1.06`, `±5%`), tracks `170%` `mix-blend-mode: screen` `.dc-light` spotlight, and reveals `-7px` white `.dc-sel` Figma frame + `0X/08  784 × 1392` pill.
5. **`FIG. 01.2` — `.vs-bend` (Full-Bleed Edge-Masked Opposing `9:16` Image Tracks):**
   - Two flat, full-bleed `100vw` opposing `.vb-track` rows (`24` cards total) with `linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)` edge fade mask.
   - Driven per frame by `scrollDelta * 0.9 * (0.35 + 0.65 * brake) + 40 * dt * brake` (`+1` / `-1`), braking `brake -> 0` smoothly on hover and revealing `.vb-sel` Figma handles + `784 × 1392` pill.
6. **`FIG. 01.3` — `.vs-ring` (Giant Bottom-Anchored `1100px` Semicircular Ferris-Wheel Arch + Center Hub):**
   - `.vs-ring` (`--d: min(1100px, 76vw)` desktop / `180vw` mobile) centered at `left: 50%; top: 100%` of `.vs-ring-wrap` so the upper semicircle arches dramatically across the stage with dashed lavender inner orbit & hairline outer orbit.
   - 16 `9:16` YouMed `<img>` cards (`.vr-i`) fan open from the top apex on scroll entry (`k: 0 -> 1, 1.9s power2.inOut`, initial spin `0.9 rad/s`), placed tangentially `translate(-50%, -50%) translate(cos(b)*r, sin(b)*r) rotate(b + PI/2) translateY(-hover*r*0.06) scale(1 + 0.08*max(0,-sin(b))^6 + 0.06*hover)`.
   - Hovering a card lifts it radially outward, shows `.vr-sel` Figma frame, dims all 15 siblings (`filter: brightness(0.38) saturate(0.5)`), and brakes rotation (`exp(-dt * 4)`). Dragging injects angular inertia (`exp(-dt * 1.1)` -> `0.07 rad/s` ambient spin), scrolling rotates the arch (`scrollDelta / (r * 2.4)`), `ArrowLeft`/`ArrowRight` adds `±0.9` impulses, and `.vs-hub` displays live `000°–359°` + giant `< 1.1s` display stat!
7. **Giant Editorial Next Project Footer (`.cd-next-giant`):**
   - Full-width hairline footer with `Next project / FIG. 02`, giant `clamp(48px, 8.6vw, 164px)` uppercase title, and sliding `→` arrow (`translateX(14px)` on hover).

## Constraints
- Next.js 16.4.6 (`output: "export"`), React 19, TypeScript strict, zero new npm dependencies.
- Works identically in both overlay mode (`/version-3?case=youmed`) and standalone route mode (`/version-3/work/youmed`).
- Mobile `375px` safe and `prefers-reduced-motion: reduce` compliant.

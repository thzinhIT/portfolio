# Item 02 (`Doctor Workspace`) — 1:1 `diegogomes.nl` (`#case-earbuds` & `reel--er`) Effects Design

**Date:** 2026-12-19
**Scope:** Item 02 (`doctor-workspace`) Selected Work reel, Hero reel, Case Detail page, official brand geometry & desktop UI assets (`dw-brand-geometry.ts`, `v3-work-reels.tsx`, `v3-case-detail.tsx`, `showcase-doctor-workspace.tsx`, `v3-case-studies.ts`, `v3.css`, `public/work/dw-show-1..5.png`)
**Size:** Project Feature Upgrade

## Intent & Why

Upgrade **Item 02 — Doctor Workspace** across both the `/version-3` Selected Work card and the Case Detail page (`/version-3?case=doctor-workspace` and `/version-3/work/doctor-workspace`) so its layout, visual craft, brand geometry, and motion choreography match Item 02 (**Earbuds Restore — `#case-earbuds` / `reel--er`**) on `https://diegogomes.nl/` 1:1, powered by authentic vector brand paths and high-resolution desktop product UI screenshots from `https://doctorworkspace.com/`.

## Goals, Non-Goals & Anti-Goals

### Goals
- **Authentic Official Vector Geometry (`dw-brand-geometry.ts`):** Encode the official 15-path `doctorworkspace.com` SVG logo (`logo-light.svg`) into an exact 2-contour `Dw` geometric monogram (`D` arch + nested `w` pocket monogram) with 12 key anchor points and real cubic Bezier control handles (`c1`, `c2`), plus the 13 vector wordmark letter paths (`o-c-t-o-r` / `o-r-k-s-p-a-c-e`) sorted in left-to-right row-by-row reading order.
- **1:1 `reel--er` Brand Reel (`v3-work-reels.tsx` + `v3-case-detail.tsx`):** Replace the `setInterval` phase toggle in `DoctorWorkspaceReel` with `diegogomes.nl`'s `14.8s` looping GSAP timeline (`Construction` zoom/rotate grid + 12 coordinate anchors -> `Logo mark` flash & scale punch -> `Lockup` slide with `.er-pen` Illustrator Pen cursor drawing & filling all 13 wordmark letters -> `Colour` 4 upward-wiping columns -> `Typeface` `Aa` Satoshi wipe -> seamless loop), fine-pointer 3D tilt (`±8deg / ∓5deg`), hero-variant top framing so the giant `DOCTOR WORKSPACE` display title never overlaps the lockup, and `Hold-to-Dive` `timeScale: 1.8` acceleration.
- **1:1 `#case-earbuds` Case Detail Sections (`showcase-doctor-workspace.tsx`, `v3.css`):**
  1. Asymmetric 12-column `.cd-block` narrative blocks (`The goal` at `col 3 / span 6`, `The challenge` `.er-alt` at `col 6 / span 6`, `The result` at `col 3 / span 6` after `.vs-num-bar`) and animated `scaleX(0 -> 1)` `.vs-k` figure bars with rolling `<small><b>` counts.
  2. **`FIG. 02.1` — `.er-build`:** Full-bleed `100vw × 380svh` (`320svh` mobile) sticky `#000` Canvas 2D scroll-scrubbed logo construction (`Zoom 750% -> 100%`, dynamic `10/50px` white hairline grid, `Dw` dashed Bezier contours + tangent handles + 12 screen-space anchor squares with `500+x*2:500+y*2` coordinate callouts, `#262628 -> #F6F4F1` fill, full-bleed radial `#2A4FFB` Clean Blue flood, and 13-letter stroke-to-fill vector wordmark reveal) with floating `.erb-k`, vertical left `.erb-steps` (`01 Anchors`..`05 Lockup`), `.erb-hint`, `.erb-zoom`, and `.erb-bar`.
  3. **`FIG. 02.2` — `.er-fix` + `.er-tiles`:** Vivid Clean Blue (`#2A4FFB`) `15:8` (`17:15` mobile) interactive Bezier artboard with `.cd-hd` corner handles, subtle white `.erf-guides`, `#F6F4F1` `Dw` mark, hover/pull-revealed `#0E0E10` dashed Bezier outline + control-handle lines/dots + 12 draggable anchors (`scale(1.8)` on hover/grab), hyperbolic pull (`maxPull = 120`) + Gaussian spatial falloff (`sigmaSq = 5200`), `0.95s expo.out` elastic snap-back, `Restored / Broken / Restoring` status indicator, `Pull a point. It restores.`, live `x +000.0  y +000.0` coordinates, first-scroll auto-demo pull, and live `restored 00 ×` header counter — followed immediately by the 4-tile `.er-tiles` grid (`Lockup / on Night Black`, `Lockup / on Bone White`, `#2A4FFB` squircle `App icon`, and `16 – 128 px` pixel-scale proof).
  4. **`FIG. 02.3` — `.er-flood` + `.er-cols--flood`:** Flush-connected stage centering the full `Doctor workspace` vector lockup (`width: min(44%, 520px)`), spawning radial `clip-path: circle(0px at ${v}px 100%) -> circle(${maxR}px at ${v}px 100%)` (`0.95s expo.out`) upward from the horizontal center of each hovered/focused/clicked swatch column (`Clinical White #F6F4F1`, `Night Void #040306`, `Console Slate #0E1525`, `Clean Blue #2A4FFB`), rolling WCAG 2.1 contrast (`Contrast X.X : 1 [AA/AAA]`), and expanding hovered swatch columns (`flex-grow: 1 -> 1.7`) with click-to-copy `"Copied"` feedback.
  5. **`FIG. 02.4` — `.er-typo`:** Editorial `#F6F4F1` Bone White Satoshi specimen (`5fr : 6fr`, `align-items: end`) with top-left `Typeface / Satoshi`, massive `clamp(120px, 24vw, 400px)` `Aa`, clinical headline & subheadline, 5 Satoshi weight rows (`900 Black`, `700 Bold`, `500 Medium`, `400 Regular`, `300 Light`) with `9×9px` `#2A4FFB` active square indicator & `translateX(10px)` slide, and live glyph strip.
  6. **`FIG. 02.5` — `.er-show`:** Rounded `16:9` (`1:1` mobile) cinema stage (`scale 0.86 -> 1.00` on scroll) cycling backdrop colors (`[#2A4FFB, #040306, #0E1525, #2A4FFB, #0E0E10]`) while `.ers-dev` (`60%` width `16:10` dark bezel, `transformPerspective: 1500`) drifts continuously across all 5 cinema camera shots (`01 Three quarter`, `02 Front`, `03 From above`, `04 Turn`, `05 Rise`), displaying 5 pure cropped `app.doctorworkspace.com` desktop UI PNGs (`/work/dw-show-1..5.png`) with subtle vertical pan and click/keyboard (`Enter`/`Space`) instant cut-to-next-shot + bottom-left `.ers-tag`.
  7. **Authentic Rolling Numeric Results Bar (`.vs-num-bar`):** Keep `Queue Switch Reload: 0ms` (`isKey: true`) and pair with authentic numeric metrics from `doctorworkspace.com` (`9` Integrated Clinical Tools, `3 Steps` Smart Booking Flow, `99.9%` Enterprise Uptime SLA) so all 4 columns animate cleanly as giant tabular numerals before `The result`.

### Non-Goals & Anti-Goals
- **No 205 MB video bundle:** Do not bundle the 205 MB external promotional MP4 into `public/work/`; use crisp cropped official `16:10` desktop UI PNGs (`/work/dw-show-1..5.png`) inside `.ers-dev`.
- **No marketing slide clutter inside `.ers-dev`:** Crop strictly to the `app.doctorworkspace.com` desktop UI window rectangle so `.ers-dev` looks like a real clinical console monitor, not a slide deck.
- **No boxed wrappers breaking full-bleed sticky tracks:** `.er-build` must span edge-to-edge `100vw` with no ancestor `overflow: hidden` breaking `position: sticky`.

## Approaches Considered

1. **Full 1:1 `#case-earbuds` & `reel--er` Parity + Official `doctorworkspace.com` Vector Logo & Cropped Desktop UI PNGs (Approved & Chosen):**
   - *Pros:* Exact visual, structural, and motion parity with `diegogomes.nl` across both the Work showcase reel, Hero reel, and all 5 Case Detail figures, grounded in 100% real Doctor Workspace brand geometry and product screens.
   - *Trade-offs:* Requires extracting exact cubic Bezier segments from `logo-light.svg` and cropping 5 clean desktop UI PNGs.
2. **Keep Coded HTML Tables Inside `FIG. 02.5` & Generic Medical Cross Vector Mark:**
   - *Rejected:* Lacks authentic Doctor Workspace brand identity (`Dw` monogram) and looks synthetic compared to Item 01's real YouMed screens.
3. **Embed 205 MB Remote/Local MP4 Inside `FIG. 02.5`:**
   - *Rejected:* Bloats static export or introduces third-party CDN latency/failure risk.

## Constraints

- Next.js 16.4.6 (`output: "export"`), React 19, TypeScript strict, GSAP 3.15, zero new `package.json` dependencies.
- Identical behavior in `mode="overlay"` (`V3WorkModal` internal `rootRef` scroller) and `mode="page"` (`/version-3/work/doctor-workspace` `window` scroller).
- Obey `soundEngine.isEnabled()` (never auto-unmute).
- Mobile `375px` safe (zero horizontal overflow) and `prefers-reduced-motion: reduce` compliant (`.er-build.is-still` renders final `p = 1` lockup cleanly; `.er-fix` skips auto-demo & snaps immediately; `.er-show` holds static front shot).

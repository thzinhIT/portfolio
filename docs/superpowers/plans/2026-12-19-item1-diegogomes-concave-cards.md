# Item 01 (`YouMed`) `diegogomes.nl` Concave 3D Glass Card Carousel Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Execute via `dispatching-parallel-agents`, `subagent-driven-development`, or `executing-plans` as chosen by the user. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Item 01 (`YouMed`)'s card showcase to match `diegogomes.nl`'s exact `.cc` Concave 3D Glass-Reflection Card Cylinder using 5 cohesive official YouMed screens (`10`-panel seamless ring), full stage height matching Projects 02–05, and shared Hero reuse inside YouMed's Case Detail view.

**Architecture:** Extract pure cylinder layout, angle wrapping, visibility culling, sheen/shade calculation, and center-dwell drift math into `app/version-3/components/cc-carousel-math.ts` (unit-tested via `node --test`). Add `diegogomes.nl`'s `.v3-cc-*` studio lighting, floor reflection, diagonal sheen, and Figma selection CSS to `app/version-3/v3.css`. Upgrade `V3FlexCarousel` to a direct-DOM rAF CSS 3D concave cylinder component and wire it at full stage height into `V3WorkShowcase` and `V3CaseDetail`.

**Tech Stack:** Next.js 16.4.6 (`output: "export"`), React 19, TypeScript (strict), CSS 3D (`preserve-3d`, `-webkit-box-reflect`), existing `soundEngine`, Node 24 `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-19-item1-diegogomes-concave-cards-design.md`

## Global Constraints

- Zero new dependencies in `package.json`.
- Direct-DOM rAF style updates inside `V3FlexCarousel` (zero per-frame React state churn; pause rAF offscreen via `IntersectionObserver`).
- Respect `prefers-reduced-motion: reduce` (zero autoplay drift / entrance sweep while preserving drag/click usability).
- Mobile `375px` safe (`touch-pan-y` + horizontal drag intent check `|dx| > |dy|` so vertical scrolling is never blocked).
- Must pass `node --test`, `npx tsc --noEmit`, scoped `npx eslint`, and `npm run build`.

## Review Focus

- **Zero-width / zero-height container on initial mount or hidden tab:** `computeCylinderLayout` must return safe non-zero fallbacks (`totalSpan > 0`, `radius >= 1`) so modulo wrapping never divides by zero or produces `NaN` transforms. (Pinned in Task 1 tests.)
- **File format vs extension mismatch on `youmed-5.png`:** Google Play serves JPEG bytes even when saved as `.png`; convert `gp-5.png` via `.NET System.Drawing` into genuine PNG bytes at `public/work/youmed-5.png` and remove `public/work/youmed-6.png`. (Pinned in Task 1.)
- **Click-to-open Case Study vs Horizontal Drag on Selected Work Item 01:** Dragging horizontally (`> 6px`) spins the cylinder and suppresses the click; a clean tap/click (`<= 6px`) on Item 01's stage opens the YouMed Case Study (`onOpenCase("youmed")`), matching Items 02–05. (Pinned in Task 3.)
- **Back-of-cylinder card overlap:** Cards wrapped beyond `|angle| >= 1.32 rad` or behind the camera focal plane must be culled (`visibility: "hidden"`) exactly like `diegogomes.nl`'s `me` visibility check so rear panels never peek through the front arc. (Pinned in Task 1 tests & Task 3.)
- **Hold-to-Dive in YouMed Case Detail Hero:** Long-pressing in `variant="hero"` ramps `--cc-dive` and spins smoothly through cards with throttled `soundEngine.playKey()` ticks without breaking parent Hold-to-Dive state. (Pinned in Task 3.)

---

### Task 1: Pure Concave Cylinder Math (`cc-carousel-math.ts` + Unit Tests) & Cohesive 5-Screen YouMed PNG Assets

**Files:**
- Create: `app/version-3/components/cc-carousel-math.ts`
- Test: `app/version-3/components/cc-carousel-math.test.mjs`
- Modify/Clean: `public/work/youmed-5.png` (convert `gp-5` to genuine PNG), delete `public/work/youmed-6.png`

**Interfaces:**
- Exported from `app/version-3/components/cc-carousel-math.ts` (100% pure TS, zero DOM/React imports):
  - `interface CylinderLayout { cardW: number; cardH: number; gap: number; radius: number; perspective: number; centerY: number; floorY: number; angles: readonly number[]; totalSpan: number; stepAngle: number }`
  - `computeCylinderLayout(stageW: number, stageH: number, panelCount: number, aspect?: number, isHero?: boolean): CylinderLayout`
  - `wrapCylinderAngle(angle: number, totalSpan: number): number`
  - `findNearestPanel(offset: number, angles: readonly number[], totalSpan: number): { index: number; delta: number }`
  - `computePanelVisuals(params: { deltaAngle: number; stageW: number; cardW: number; cardH: number; radius: number; hoverWeight: number; anyHoverWeight: number; diveProgress: number }): { visible: boolean; x: number; z: number; rotateYRad: number; popZ: number; sheenPercent: number; shadeOpacity: number }`
  - `computeCenterDwellSpeed(nearestDelta: number, stepAngle: number, baseSpeed: number): number`

- [ ] **Step 1: Write failing unit tests in `app/version-3/components/cc-carousel-math.test.mjs`** covering normal desktop/mobile dimensions, zero-dimension fallbacks, angle wrap symmetry, back-of-cylinder visibility culling (`|deltaAngle| >= 1.32`), center vs edge shade/sheen/concave `z > 0`, and center-dwell speed minimum at `nearestDelta = 0`.
- [ ] **Step 2: Run `node --test app/version-3/components/cc-carousel-math.test.mjs` (confirm RED)**
- [ ] **Step 3: Implement `cc-carousel-math.ts` and convert `gp-5.png` to genuine PNG `public/work/youmed-5.png` + remove `public/work/youmed-6.png`**
- [ ] **Step 4: Run `node --test` and `npx eslint` on `cc-carousel-math.*` (confirm GREEN)**

---

### Task 2: `diegogomes.nl` `.v3-cc` Studio Backdrop, Floor Reflection, Diagonal Sheen & Figma Selection CSS

**Files:**
- Modify: `app/version-3/v3.css`

**Interfaces:**
- Appends scoped `.v3-cc*` styles to `app/version-3/v3.css`:
  - `.v3-cc` (`radial-gradient(75% 65% at 50% 42%, #1e1336, #0c0815 60%, #06040a)`, `:before` lavender floor glow at `top: var(--cc-floor, 80%)`, `:after` left/right `#06040a` vignettes + radial vignette, `.is-hero` extra bottom scrim).
  - `.v3-cc-stage` (`position: absolute; left: 50%; transform-style: preserve-3d`).
  - `.v3-cc-p` (`position: absolute; left: 0; top: 0; backface-visibility: hidden; will-change: transform`).
  - `.v3-cc-f` (`position: absolute; inset: 0; border-radius: 12px; overflow: hidden; background: #06040a; box-shadow: 0 0 0 1px rgba(237, 236, 241, 0.14), 0 30px 60px rgba(0, 0, 0, 0.55); -webkit-box-reflect: below 12px linear-gradient(transparent 64%, rgba(0, 0, 0, 0.24))`, `:after` top inner rim `box-shadow: inset 0 1px rgba(255, 255, 255, 0.2)`).
  - `.v3-cc-gl` (`linear-gradient(102deg, transparent 36%, rgba(255, 255, 255, 0.16), transparent 64%)`) & `.v3-cc-sh` (`background: #06040a; opacity: 0`).
  - `.v3-cc-sel` (`position: absolute; inset: -7px; border: 1px solid var(--v3-canvas); opacity: 0; transform: scale(1.025); transition: opacity 0.25s, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)`) + `.v3-cc-p.is-on .v3-cc-sel` + `.v3-cc-dims` pill above top-left corner (`YouMed · Screen 01   784 × 1392`).
  - `@media (prefers-reduced-motion: reduce)` transitions cleanup.

- [ ] **Step 1: Append `.v3-cc*` CSS rules to `app/version-3/v3.css`**

---

### Task 3: Concave 3D `V3FlexCarousel` Engine + Full-Height `V3WorkShowcase` & `YouMed` Case Hero Integration

**Files:**
- Modify: `app/version-3/components/v3-flex-carousel.tsx`
- Modify: `app/version-3/components/v3-work-showcase.tsx`
- Modify: `app/version-3/components/case-detail/v3-case-detail.tsx`

**Interfaces:**
- `V3FlexCarouselProps`:
  - `slides: FlexCarouselSlide[]`
  - `accentColor?: string`
  - `hovered?: boolean`
  - `variant?: "card" | "hero"` (default `"card"`)
  - `diving?: boolean` (for `variant="hero"` Hold-to-Dive hyperspeed spin)
  - `onActiveChange?: (index: number) => void`
  - `onCardClick?: (index: number) => void`

- [ ] **Step 1: Rewrite `app/version-3/components/v3-flex-carousel.tsx` using CSS 3D `preserve-3d` + `cc-carousel-math.ts` (removing Three.js WebGL dependency from this component)**
  - Expand non-null `slides` to at least `10` panels (`2×` repeat of the 5 YouMed slides) while mapping `panelIdx % slides.length` back to `0..4` for `onActiveChange` and `.v3-cc-dims`.
  - Direct-DOM rAF loop gated by `IntersectionObserver` (`ResizeObserver` updates `computeCylinderLayout`): entrance sweep `-2.2 * stepAngle -> 0`, center-dwell drift, pointer drag (`touch-pan-y`, `|dx| > |dy|` touch gate, deferred `setPointerCapture`), spring-damped snap (`34 * (target - C) - 9.5 * vel`), hover `translateZ` pop + `.v3-cc-sel` highlight, `diving` hyperspeed acceleration with throttled `soundEngine.playKey()` ticks, and clean click forwarding (`onCardClick`) when `!didDrag`.
- [ ] **Step 2: Update `app/version-3/components/v3-work-showcase.tsx`**
  - Update `WORK_GALLERY_IMAGES.youmed` to the 5 cohesive PNG paths `["/work/youmed-1.png", "/work/youmed-2.png", "/work/youmed-3.png", "/work/youmed-4.png", "/work/youmed-5.png"]` with descriptive slide labels (*Home & Quick Triage*, *Hospital Booking*, *Doctor Discovery*, *Video Tele-Consult*, *YouMed Store*).
  - Upgrade Item 01's container to `h-[340px] w-full sm:h-[410px] lg:h-[min(66vh,43vw)]` (matching Items 02–05!), wire `onCardClick={() => { onSoundClick?.(); onOpenCase(project.slug); }}`, and style the bottom-left caption pill cleanly (`YouMed / screen 0X of 05`) just like `diegogomes.nl`'s `.reel-label`!
- [ ] **Step 3: Update `app/version-3/components/case-detail/v3-case-detail.tsx`**
  - Replace `YouMedHeroVisual` in `youmed`'s Hero stage with `<V3FlexCarousel slides={YOUMED_HERO_SLIDES} variant="hero" diving={isDiving} />` so opening YouMed's Case Detail displays the exact same interactive 3D concave card cylinder at hero scale with Figma hover selection frames and Hold-to-Dive hyperspeed spin!
- [ ] **Step 4: Run full verification suite**
  - `node --test app/version-3/components/cc-carousel-math.test.mjs app/version-3/components/case-detail/case-motion.test.mjs app/version-3/data/v3-case-studies.test.mjs app/version-3/components/signature-sound.test.mjs app/version-2/components/audio-engine.test.mjs`
  - `npx tsc --noEmit`
  - Scoped `npx eslint` on all modified/created files
  - `npm run build`

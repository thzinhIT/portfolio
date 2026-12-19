# Item 01 (`YouMed`) Case Detail — 1:1 `diegogomes.nl` (`#case-vetsocial`) Effects Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Execute via `dispatching-parallel-agents`, `subagent-driven-development`, or `executing-plans` as chosen by the user. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Item 01 (`YouMed`) Case Detail page and shared Hero/Metrics/Next-Footer framing to match `#case-vetsocial` on `https://diegogomes.nl/` 1:1 — full-viewport `100svh` 3D card-cylinder Hero, giant hairline rolling metrics, 8-card `9:16` scroll-parallax & 3D hover `.vs-depth` grid, edge-masked opposing scroll-velocity `.vs-bend` tracks, and giant bottom-anchored `1100px` semicircular `.vs-ring` arch of 16 real YouMed `9:16` image cards.

**Architecture:** Prepare 8 distinct official `9:16` YouMed PNGs (`public/work/youmed-1..8.png`) and append exact `#case-vetsocial` `.vs-*` / `.cd-hero-full` / `.cd-next-giant` CSS rules in `v3.css` (Task 1). Simultaneously rebuild `showcase-youmed.tsx` to use real `9:16` `<img>` cards with `diegogomes.nl`'s exact `os`, `rs`, and `ss` physics/GSAP animations (Task 2), and upgrade `v3-case-detail.tsx` with the full-bleed `100svh` Hero, hairline `.vs-num` giant rolling metrics, and giant `.cd-next-giant` footer (Task 3). All 3 tasks touch 100% disjoint files!

**Tech Stack:** Next.js 16.4.6 (`output: "export"`), React 19, TypeScript (strict), GSAP 3.15 (`quickTo`, `expo.out`), CSS 3D, existing `soundEngine` & `useCaseScrollFrame`.

**Spec:** `docs/superpowers/specs/2026-12-19-item1-detail-vetsocial-exact-effects-design.md`

## Global Constraints

- Zero new dependencies in `package.json`.
- Works identically in BOTH `mode="overlay"` (`.cv-scroll`) and `mode="page"` (`window` scroll).
- Pause all rAF loops offscreen via `IntersectionObserver` (`useCaseScrollFrame`) and clean up all GSAP tweens/quickTo/timers on unmount.
- Respect `prefers-reduced-motion: reduce` (skip entrance offsets, scroll parallax, drift, and ambient wheel spin while keeping all 8/16 images and controls accessible).
- Mobile `375px` responsive (`2-col` `.vs-depth`, `--d: 180vw` `.vs-ring-wrap`, `touch-pan-y` drag safety, zero horizontal page overflow).
- Must pass `node --test`, `npx tsc --noEmit`, scoped `npx eslint`, and `npm run build` (13/13 static pages).

## Review Focus

- **Scroll-reveal cards stuck invisible:** `.vs-depth` `IntersectionObserver` MUST check `passedAbove` (`entry.rootBounds !== null && entry.boundingClientRect.bottom < entry.rootBounds.top`) and clear inline opacity/transform on unmount cleanup so cards never freeze at `opacity: 0`. (Pinned in Task 2.)
- **Zero half-track width `f` before images layout in `.vs-bend`:** Because `.vb-t` has explicit CSS `width: var(--w)` and `height: calc(var(--w) * 16 / 9)`, `ResizeObserver` immediately measures exact non-zero half-track width `f = children[half].offsetLeft - children[0].offsetLeft` even before `<img>` network decode completes; guard `if (f > 0)` before modulo wrap. (Pinned in Task 2.)
- **Giant `.vs-ring` (`1100px` / `180vw`) causing horizontal page overflow:** `.vs-ring-wrap` MUST have `overflow: hidden` and `width: 100%` so the `180vw` mobile wheel is cleanly clipped inside its masked arch stage without widening `documentElement`. (Pinned in Task 1 & Task 2.)
- **Full-bleed `100svh` Hero Hold-to-Dive vs Drag conflict:** In `v3-case-detail.tsx`, Hold-to-Dive triggers after `220ms` stationary press and cancels immediately if pointer moves `> 8px` so horizontal dragging on `<V3FlexCarousel variant="hero" />` works effortlessly, and releasing pointer anywhere (`window` `pointerup`/`pointercancel`/`blur`) exits dive mode cleanly. (Pinned in Task 3.)

---

### Task 1: 8 Distinct Official YouMed PNGs & Exact `#case-vetsocial` `.vs-*` / `.cd-hero-full` CSS

**Files:**
- Create: `public/work/youmed-6.png`, `public/work/youmed-7.png`, `public/work/youmed-8.png` (converted via `System.Drawing` as genuine PNGs from `scratch\ym\gp-1.png`, `gp-2.png`, `gp-4.png`, joining existing `youmed-1..5.png`)
- Modify: `app/version-3/v3.css`

- [ ] **Step 1: Convert `gp-1.png`, `gp-2.png`, `gp-4.png` into lossless PNGs `public/work/youmed-6.png`, `youmed-7.png`, `youmed-8.png` and verify `89 50 4E 47` magic bytes on all 8 `youmed-1..8.png`**
- [ ] **Step 2: Append exact `#case-vetsocial` CSS rules to `app/version-3/v3.css`:**
  - `.cd-hero-full`, `.cd-hero-full-media`, `.cd-hero-full-info`, `.cd-hero-full.is-diving .cd-hero-full-info` (`100svh` edge-to-edge hero stage + bottom scrim + giant `clamp(52px, 11vw, 200px)` display title + mobile responsive adjustments).
  - `.vs-num-bar` (`4-col` desktop / `2-col` mobile hairline `<dl>` with `counter-reset`, `"0" counter(vs)` on `<dt>::after`, giant `clamp(38px, 5vw, 102px)` `<dd>`, `.vs-key` accent border + 4 spring `.cd-hd` handles).
  - `.vs-k` (`FIG. 01.X` white pill + title + `flex: 1` `1px` hairline rule with `scaleX(0 -> 1)` `.is-on` reveal + tabular `<small>`).
  - `.vs-depth`, `.dc`, `.dc-in`, `.dc-light` (`170%` `mix-blend-mode: screen` radial spotlight), `.dc-sel` / `.dc-tag` (`-7px` white Figma selection border + 4 `.cd-hd` squares + bottom `0X/08  784 × 1392` pill), `.vs-depth.is-focus .dc:not(.is-on)` (`scale: 0.965`, `.dc-in { opacity: 0.38 }`).
  - `.vs-bend` (`overflow: hidden; mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)`), `.vb-track`, `.vb-t` (`--w: clamp(150px, 16vw, 285px); width: var(--w); height: calc(var(--w) * 16 / 9); border-radius: 12px`), `.vb-sel` / `.vb-dims`.
  - `.vs-ring-wrap` (`--d: min(1100px, 76vw); --w: calc(var(--d) * 0.175); --hub-y: 0.13; height: calc((var(--d) / 2 + var(--w) * 8 / 9) / 0.88); overflow: hidden; mask-image: linear-gradient(transparent, #000 6%, #000 88%, transparent)`; mobile `<= 760px`: `--d: 180vw; --hub-y: 0.1`), `.vs-ring` (`position: absolute; left: 50%; top: 100%; width: var(--d); aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%`, `::before` dashed lavender inner ring, `::after` faint outer ring), `.vr-i` (`position: absolute; left: 50%; top: 50%; width: var(--w); aspect-ratio: 9 / 16`), `.vs-ring.is-hover .vr-i:not(.is-on) img { filter: brightness(0.38) saturate(0.5); }`, `.vr-sel` / `.vr-dim`, and `.vs-hub` / `.vs-hub-deg` / `.vs-hub-n` / `.vs-hub-c`.
  - `.cd-next-giant` (`clamp(44px, 8.6vw, 160px)` uppercase next title + sliding `→` arrow `translateX(14px)` on hover).

---

### Task 2: Rebuild `ShowcaseYouMed` (`showcase-youmed.tsx`) to 1:1 `#case-vetsocial` Real-Image Effects

**Files:**
- Modify: `app/version-3/components/case-detail/showcase-youmed.tsx`

- [ ] **Step 1: Replace all text-card mockups in `ShowcaseYouMed` with the 8 real `9:16` YouMed PNGs (`/work/youmed-1.png`..`/work/youmed-8.png`) and exact `#case-vetsocial` layout & animations:**
  - **12-column editorial narrative `.cd-block` rhythm**: `The goal` (`lg:col-start-3 lg:col-span-6`), `The challenge` (`lg:col-start-6 lg:col-span-6`), `The result` (`lg:col-start-3 lg:col-span-6`).
  - **`.vs-k` Figure Headers** with animated `1px` rule reveal (`FIG. 01.1` `08 screens / 784 × 1392`, `FIG. 01.2` `24 screens / 784 × 1392`, `FIG. 01.3` `16 screens / drag to spin`).
  - **`FIG. 01.1` — `.vs-depth` (`os` parity)**:
    - 8 `<figure className="dc">` cards (`youmed-1..8.png`) in `4×2` desktop / `2×4` mobile grid.
    - Per-card `IntersectionObserver` (`passedAbove`-safe) revealing `opacity: 0 -> 1, y: 120 -> 0, rotationX: -26 -> 0` (`1.4s expo.out`, `0.09s` stagger) + inner `img scale: 1.3 -> 1` (`1.9s expo.out`).
    - `useCaseScrollFrame` column-indexed opposing parallax (`[-0.35, 0.55, -0.1, 0.8]` desktop / `[-0.3, 0.6]` mobile, `Math.min(220, vh * 0.22)`, damping `7 - col * 1.2`) applied via `card.style.translate = "0 Xpx"` so it composes cleanly with GSAP `rotationX`/`rotationY`/`z`!
    - Fine-pointer GSAP `quickTo` hover: `.vs-depth.is-focus` + `.dc.is-on.is-hot`, `z(70)`, `rotationX(-ny * 16)`, `rotationY(nx * 16)`, `img` `scale(1.06)` + counter-pan `(-nx * w * 0.05, -ny * h * 0.05)`, `.dc-light` spotlight `(nx * w, ny * h)`, and `-7px` `.dc-sel` Figma handles + `0X/08  784 × 1392` tag (`240ms` debounced focus clear on `pointerleave`, matching `dg-late.js`!).
  - **`FIG. 01.2` — `.vs-bend` (`rs` parity)**:
    - Two full-bleed edge-masked `.vs-bend` rows (`dir = +1` and `dir = -1`), each `.vb-track` holding `12` `.vb-t` `9:16` image cards (`6` unique + `6` seamless duplicate = `24` cards across the 2 tracks).
    - `useCaseScrollFrame` rAF loop advancing `offset += (scrollDelta * 0.9 * (0.35 + 0.65 * brake) + 40 * dt * brake) * dir` modulo half-track width `f`, damping `brake` toward `0` when hovering any `.vb-t` card and lighting up its `.vb-sel` Figma frame + `784 × 1392` badge!
  - **`FIG. 01.3` — `.vs-ring` (`ss` parity)**:
    - Giant bottom-anchored `.vs-ring-wrap` > `.vs-ring` (`role="group"`, `tabIndex={0}`, `data-cursor="Drag"`) holding **16 `.vr-i` `9:16` YouMed image cards** (`youmed-1..8.png × 2`) + `.vs-hub` (`000°` degree counter + `< 1.1s` giant stat with lavender square + `Core booking & sync · Next.js + Socket.io`).
    - `IntersectionObserver` (`rootMargin: "0px 0px -25% 0px"`, `passedAbove`-safe) tweens `fanK: 0 -> 1` (`1.9s power2.inOut`) with initial velocity `0.9 rad/s`.
    - Frame loop (`useCaseScrollFrame`): radial tangential transform `translate(-50%, -50%) translate(cos(b)*r, sin(b)*r) rotate(b + PI/2 rad) translateY(-hover*r*0.06) scale(1 + 0.08*max(0,-sin(b))^6 + 0.06*hover)`, horizontal pointer drag (`touch-pan-y` safe) + exponential inertia decay (`1 - exp(-dt * (hover ? 4 : 1.1))`) settling to `0.07 rad/s` ambient spin + scroll-delta rotation (`clamp(scrollDelta, -120, 120) / (r * 2.4)`) + `ArrowLeft`/`ArrowRight` `±0.9` velocity kicks + `.is-hover` `brightness(0.38) saturate(0.5)` sibling dim + `.vr-sel` Figma handles + live `000°–359°` DOM readout!
- [ ] **Step 2: Run `npx eslint app/version-3/components/case-detail/showcase-youmed.tsx`**

---

### Task 3: Full-Viewport `100svh` Hero, `.vs-num` Giant Hairline Rolling Metrics & Giant `.cd-next-giant` Footer in `V3CaseDetail`

**Files:**
- Modify: `app/version-3/components/case-detail/v3-case-detail.tsx`

- [ ] **Step 1: Upgrade `V3CaseDetail` (`v3-case-detail.tsx`) to match `diegogomes.nl` `#case-view` Hero, Metrics & Next Footer:**
  - **Full-Bleed `100svh` Hero Stage (`.cd-hero-full`)**:
    - Replace the boxed `max-w-[1320px] pt-24` hero wrapper with a true edge-to-edge `100svh` `<header className="cd-hero-full">` where `.cd-hero-full-media` (`position: absolute; inset: 0`) renders `<V3FlexCarousel slides={YOUMED_HERO_SLIDES} accentColor={study.accent} variant="hero" diving={isDiving} />` for `youmed` (and `<V3WorkReel ... />` full-bleed for items 02–05!).
    - Overlay `.cd-hero-full-info` at bottom-left (`FIG. 0X` dark pill with `<DecryptedText />` + giant uppercase `<h1>` title) and keep Hold-to-Dive (`220ms` stationary press, cancelled on `> 8px` move so dragging cards works freely, cleared on `window` `pointerup`/`pointercancel`/`blur`) adding `.is-diving` to fade out `.cd-hero-full-info` while diving into the reel!
    - Apply smooth scroll parallax `translate3d(0, scrollTop * 0.34, 0)` on `.cd-hero-full-media` while in the top viewport.
  - **`.vs-num-bar` Giant Hairline Metrics**:
    - Upgrade `CaseMetricsBar` to `diegogomes.nl`'s hairline 4-column `<dl>` layout (`01..04` auto-numbered `<dt>`, giant `clamp(38px, 5vw, 102px)` rolling `<dd>`, `.vs-key` accent border + 4 spring `.cd-hd` handles popping on `.is-counted`, and muted mono footnote).
  - **`.cd-next-giant` Next Project Footer**:
    - Upgrade the bottom Next Project section to `diegogomes.nl`'s bold full-width editorial `.cd-next-giant` (`Next project / FIG. 0X` + giant `clamp(44px, 8.6vw, 160px)` uppercase next title + sliding `→` arrow + subtle secondary `← Prev` link).
- [ ] **Step 2: Run `npx eslint app/version-3/components/case-detail/v3-case-detail.tsx`**

---

### Task 4: Final Code Review & Full Verification

- Run `node --test` (all 5 test files, 35 tests), `npx eslint` on all changed files, and `npm run build` (full Next.js TypeScript + 13/13 static pages).
- Verify zero horizontal overflow on `375px` mobile and clean reduced-motion behavior.

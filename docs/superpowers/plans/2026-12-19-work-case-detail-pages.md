# Version 3 Work Case Study Detail Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Execute via `dispatching-parallel-agents`, `subagent-driven-development`, or `executing-plans` as chosen by the user. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `diegogomes.nl`-inspired full-screen interactive case study detail pages for all 5 Version 3 portfolio projects (`youmed`, `doctor-workspace`, `y360`, `kcb-portal`, `ecommerce-ai`), accessible both via a stair-curtain overlay synced with `?case=<slug>` on `/version-3` and via standalone static routes at `/version-3/work/[slug]`.

**Architecture:** Separate rich structured case data (`app/version-3/data/v3-case-studies.ts`) and scoped CSS (`app/version-3/v3.css`) from five independent per-project interactive showcase components (`app/version-3/components/case-detail/showcase-*.tsx`). Compose them inside a single shared editorial shell (`v3-case-detail.tsx`) rendered both by the full-screen overlay (`v3-work-modal.tsx`) and by statically exported Next.js 16 dynamic pages (`app/version-3/work/[slug]/page.tsx`).

**Tech Stack:** Next.js 16.4.6 (`output: "export"`, async `params`), React 19, TypeScript (strict), Tailwind CSS v4, GSAP 3.15, existing `soundEngine` Web Audio API, Node 24 built-in test runner (`node --test`).

**Spec:** `docs/superpowers/specs/2026-12-19-work-case-detail-pages-design.md`

## Global Constraints

- Zero new runtime or dev dependencies in `package.json`.
- Next.js 16 static export compatibility (`output: "export"`): `app/version-3/work/[slug]/page.tsx` MUST export `generateStaticParams()` covering all 5 slugs and `await params`.
- Reuse Version 3 visual tokens (`#040306`, `#140C23`, `#EDECF1`, `#A4A2A9`, `#B4A1FB`), `Satoshi` + `JetBrains Mono` (`.v3-mono`), and `FigmaHoverOverlay` (`data-cursor`, `data-magnetic`).
- All audio feedback MUST go through `soundEngine` (`playClick`, `playDrop`, `playKey`) and obey the global Sound on/off toggle (never auto-unmute).
- Respect `prefers-reduced-motion: reduce` (skip 10-bar stair wipe delays, disable auto-spinning animations/marquees while keeping interactive controls usable).
- Do not touch Version 1 (`/`) or Version 2 (`/version-2`) pages/components.
- Mobile responsive down to `375px` width with zero horizontal page overflow.
- All new/modified code must pass `node --test`, `npx tsc --noEmit`, scoped `npx eslint`, and `npm run build` (producing all 5 `/version-3/work/[slug]` static pages).

## Review Focus

- **Unknown, malformed, or empty `?case=` query param or `/version-3/work/<bad-slug>`:** `parseCaseSlugFromSearch` and `getCaseStudyDetail` must return `null` without throwing; invalid dynamic route slugs must call `notFound()`. (Pinned in Task 1 tests & Task 8 route.)
- **Switching directly to Next Project while scrolled halfway down a case study:** scroll container MUST reset `scrollTop = 0`, trigger the stair-curtain transition cleanly without leaving the curtain stuck blocking clicks, and update `?case=<nextSlug>` (or navigate to `/version-3/work/<nextSlug>`). (Pinned in Task 8.)
- **Drag interactions (3D orbital ring in YouMed, fidelity slider in KCB Portal, gallery drag in Y360) on touch & desktop:** pointer capture release, zero-width container guard, and clamping (`0..100%` fidelity) must prevent `NaN` transforms or stuck drag states. (Pinned in Tasks 3, 5, 6.)
- **Clipboard copy failure (non-HTTPS or blocked permissions) on HEX colour flood swatches (`doctor-workspace`, `ecommerce-ai`):** `navigator.clipboard.writeText` must be wrapped in `try/catch` with graceful UI feedback and cleared timeout on unmount. (Pinned in Tasks 4 & 7.)
- **Overlay scroll locking & `Lenis` isolation:** opening `V3WorkModal` must lock `document.body.style.overflow = "hidden"`, restore the previous overflow value on unmount/close, keep `data-lenis-prevent` on the scrollable viewport, and handle `Escape` cleanly without fighting rapid open/close clicks. (Pinned in Task 8.)

---

### Task 1: Structured Case Study Data & Navigation Helpers

**Files:**
- Create: `app/version-3/data/v3-case-studies.ts`
- Test: `app/version-3/data/v3-case-studies.test.mjs`

**Interfaces:**
- Consumes: none (pure TypeScript data module so `node --test` runs it directly with zero Next/React imports; mirrors all 5 slugs from `CASE_STUDIES` in `app/version-2/data/v2-portfolio.ts`: `"youmed" | "doctor-workspace" | "y360" | "kcb-portal" | "ecommerce-ai"`).
- Produces (exported from `app/version-3/data/v3-case-studies.ts`):
  - `type CaseStudySlug = "youmed" | "doctor-workspace" | "y360" | "kcb-portal" | "ecommerce-ai"`
  - `ALL_CASE_SLUGS: readonly CaseStudySlug[]`
  - `interface CaseMetric { label: string; value: string; isKey?: boolean }`
  - `interface CaseInspectorItem { label: string; value: string }`
  - `interface CaseSwatch { name: string; hex: string; role: string; light: boolean }`
  - `interface CaseDiagramNode { label: string; sublabel: string }`
  - `interface V3CaseStudyDetail`:
    - `slug: CaseStudySlug`
    - `index: number` (`1..5`)
    - `figLabel: string` (e.g. `"FIG. 01 — Healthcare · Patient Portal"`)
    - `shortTitle: string`
    - `title: string`
    - `category: string`
    - `accent: string`
    - `surfaceTint: string`
    - `liveUrl?: string`
    - `liveLabel?: string`
    - `lede: string`
    - `inspector: readonly CaseInspectorItem[]`
    - `metrics: readonly CaseMetric[]` (4 items, exactly 1 with `isKey: true`)
    - `metricsFootnote: string`
    - `metricsPosition: "top" | "bottom"` (`"top"` for `youmed` like Vetsocial; `"bottom"` for `doctor-workspace` like Earbuds Restore; `"top"` for others)
    - `goal: string`
    - `challenge: string`
    - `result: string`
    - `deliverables: readonly string[]`
    - `stack: readonly string[]`
    - `diagramNodes: readonly CaseDiagramNode[]`
    - `swatches?: readonly CaseSwatch[]`
  - `V3_CASE_STUDIES: readonly V3CaseStudyDetail[]`
  - `isCaseStudySlug(value: string): value is CaseStudySlug`
  - `getCaseStudyDetail(slug: string | null | undefined): V3CaseStudyDetail | null`
  - `getNextCaseStudy(slug: CaseStudySlug): V3CaseStudyDetail`
  - `getPrevCaseStudy(slug: CaseStudySlug): V3CaseStudyDetail`
  - `parseCaseSlugFromSearch(search: string): CaseStudySlug | null`

- [ ] **Step 1: Write the failing unit tests in `app/version-3/data/v3-case-studies.test.mjs`**

```js
import test from "node:test";
import assert from "node:assert/strict";
import {
  ALL_CASE_SLUGS,
  V3_CASE_STUDIES,
  getCaseStudyDetail,
  getNextCaseStudy,
  getPrevCaseStudy,
  isCaseStudySlug,
  parseCaseSlugFromSearch,
} from "./v3-case-studies.ts";

test("exports all 5 portfolio case studies in order with valid metrics and inspector data", () => {
  assert.deepEqual(ALL_CASE_SLUGS, [
    "youmed",
    "doctor-workspace",
    "y360",
    "kcb-portal",
    "ecommerce-ai",
  ]);
  assert.equal(V3_CASE_STUDIES.length, 5);

  V3_CASE_STUDIES.forEach((study, idx) => {
    assert.equal(study.index, idx + 1);
    assert.equal(study.metrics.length, 4);
    assert.equal(study.metrics.filter((m) => m.isKey).length, 1);
    assert.ok(study.inspector.length >= 4);
    assert.ok(study.deliverables.length >= 4);
    assert.ok(study.diagramNodes.length === 4);
  });
});

test("getCaseStudyDetail resolves valid slugs and returns null safely for invalid input", () => {
  assert.equal(getCaseStudyDetail("youmed")?.index, 1);
  assert.equal(getCaseStudyDetail("ecommerce-ai")?.index, 5);
  assert.equal(getCaseStudyDetail("non-existent"), null);
  assert.equal(getCaseStudyDetail(""), null);
  assert.equal(getCaseStudyDetail(null), null);
  assert.equal(getCaseStudyDetail(undefined), null);
  assert.equal(isCaseStudySlug("y360"), true);
  assert.equal(isCaseStudySlug("bad"), false);
});

test("getNextCaseStudy and getPrevCaseStudy wrap around cleanly", () => {
  assert.equal(getNextCaseStudy("youmed").slug, "doctor-workspace");
  assert.equal(getNextCaseStudy("ecommerce-ai").slug, "youmed");
  assert.equal(getPrevCaseStudy("youmed").slug, "ecommerce-ai");
  assert.equal(getPrevCaseStudy("kcb-portal").slug, "y360");
});

test("parseCaseSlugFromSearch handles valid, invalid, empty, and malformed search strings", () => {
  assert.equal(parseCaseSlugFromSearch("?case=doctor-workspace"), "doctor-workspace");
  assert.equal(parseCaseSlugFromSearch("?foo=1&case=y360&bar=2"), "y360");
  assert.equal(parseCaseSlugFromSearch("?case=unknown"), null);
  assert.equal(parseCaseSlugFromSearch("?case="), null);
  assert.equal(parseCaseSlugFromSearch(""), null);
  assert.equal(parseCaseSlugFromSearch("%%%bad%%%"), null);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test app/version-3/data/v3-case-studies.test.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 3: Implement `app/version-3/data/v3-case-studies.ts`**

Populate rich, authentic editorial data for all 5 projects (`youmed`, `doctor-workspace`, `y360`, `kcb-portal`, `ecommerce-ai`) grounded in `app/version-2/data/v2-portfolio.ts` and `app/version-3/data/v3-data.ts` (including authentic metrics, inspector pairs, colour swatches for `doctor-workspace` and `ecommerce-ai`, and pure helper functions).

- [ ] **Step 4: Run test, typecheck, and lint**

Run: `node --test app/version-3/data/v3-case-studies.test.mjs` -> PASS (4/4).
Run: `npx tsc --noEmit` -> Exit 0.
Run: `npx eslint app/version-3/data/v3-case-studies.ts app/version-3/data/v3-case-studies.test.mjs` -> Exit 0.

---

### Task 2: Case Detail Styles & 10-Bar Stair Curtain CSS

**Files:**
- Modify: `app/version-3/v3.css`

**Interfaces:**
- Consumes: existing Version 3 CSS variables (`--v3-void`, `--v3-deep`, `--v3-canvas`, `--v3-mute`, `--v3-lavender`, `--font-satoshi`, `--font-jetbrains`).
- Produces (CSS classes appended to `app/version-3/v3.css` under a clear `/* CASE STUDY DETAIL VIEW */` banner):
  - `.cv-stairs` + `.cv-stairs.is-entering` + `.cv-stairs.is-exiting` (10 vertical columns `i` with staggered `animation-delay` / `transition-delay` wiping across screen with `#0C0815` + hairline `#B4A1FB/20` border).
  - `.cv-progress` (thin 2px reading progress bar at top of viewport).
  - `.cd-inspector` (border-top/bottom hairline rows matching `diegogomes.nl` `dl.inspector`).
  - `.cd-metric-key` (highlighted key metric cell with 4 corner `.cd-hd` Figma handles in `#B4A1FB`).
  - `.cd-bend-track` & `.cd-bend-track--rev` (continuous opposing horizontal marquee tracks for `showcase-youmed.tsx`, paused on hover and disabled under `prefers-reduced-motion: reduce`).
  - `.cd-disc-spin` (smooth turntable disc rotation animation for `showcase-y360.tsx`, paused when not playing or under `prefers-reduced-motion: reduce`).
  - `@media (prefers-reduced-motion: reduce)` rules disabling stair delays, continuous marquees, and disc spin.

- [ ] **Step 1: Append the Case View & Case Detail CSS section to `app/version-3/v3.css`**

Keep all class names prefixed with `.cv-` or `.cd-` so they cannot collide with any existing Version 3 section styles.

- [ ] **Step 2: Verify build/CSS syntax**

Run: `npx tsc --noEmit`
Expected: Exit 0 (full CSS validation happens in Task 8's `npm run build`).

---

### Task 3: Project Showcase 01 — YouMed (`Vetsocial` Pattern)

**Files:**
- Create: `app/version-3/components/case-detail/showcase-youmed.tsx`

**Interfaces:**
- Consumes: `V3CaseStudyDetail` from `../../data/v3-case-studies`, `soundEngine` from `@/app/version-2/components/audio-engine`.
- Produces: exported React client component `ShowcaseYouMed({ study }: { study: V3CaseStudyDetail })`.

- [ ] **Step 1: Build `ShowcaseYouMed` with 3 interactive `diegogomes.nl` Vetsocial-style chapters interleaved with `study.goal`, `study.challenge`, `study.result`**

1. **`The Goal` block + `FIG. 01.1` — 3D Depth Stack (`Doctor Discovery & Booking Flow · 04 stacked frames`)**:
   - Interactive layered 3D stack of 4 crisp UI screen cards (Doctor Search, Verified Profile, Live Socket.io Slot Picker, Instant Confirmation) with perspective hover tilt and click-to-bring-front interaction (`soundEngine.playClick()`).
2. **`The Challenge` block + `FIG. 01.2` — Dual Opposing Curved Screen Strips (`Multi-Device Patient Flows · 12 screens / VN & EN`)**:
   - Two full-bleed opposing tilted marquee strips (`.cd-bend-track` and `.cd-bend-track--rev`) showing realistic YouMed patient UI cards (Specialty Filter, Clinic Queue, Socket Slot Alert, i18n Switch, Mobile Booking, Doctor Reviews, Lab Results, Tele-Checkin). Pauses smoothly on hover.
3. **`The Result` block + `FIG. 01.3` — Interactive Drag-to-Spin 3D Orbital Module Ring (`Core Architecture · drag to spin`)**:
   - Interactive horizontal pointer-drag 3D carousel ring of 8 YouMed architecture & feature cards orbiting a central `YOUMED / SSR + SOCKET.IO` hub badge, with pointer capture + momentum decay + fallback prev/next buttons for keyboard/touch accessibility (`soundEngine.playDrop()` when snapping active card).

- [ ] **Step 2: Typecheck and lint Task 3**

Run: `npx tsc --noEmit` and `npx eslint app/version-3/components/case-detail/showcase-youmed.tsx`
Expected: Exit 0 with zero warnings/errors.

---

### Task 4: Project Showcase 02 — Doctor Workspace (`Earbuds Restore` Pattern)

**Files:**
- Create: `app/version-3/components/case-detail/showcase-doctor-workspace.tsx`

**Interfaces:**
- Consumes: `V3CaseStudyDetail` from `../../data/v3-case-studies`, `soundEngine` from `@/app/version-2/components/audio-engine`.
- Produces: exported React client component `ShowcaseDoctorWorkspace({ study }: { study: V3CaseStudyDetail })`.

- [ ] **Step 1: Build `ShowcaseDoctorWorkspace` with 5 Earbuds-Restore-style chapters interleaved with `study.goal`, `study.challenge`, `study.result`**

1. **`The Goal` block + `FIG. 02.1` — Interactive Blueprint-to-Solid Clinical Lockup**:
   - Interactive blueprint scrub/toggle slider (`Blueprint 0%` → `Production 100%`) morphing the Doctor Workspace geometric medical cross emblem & clinical layout grid from dashed wireframe with coordinate anchors (`492:500`) into crisp solid `#2A4FFB` Clean Blue lockup.
2. **`FIG. 02.2` — Interactive "Restore 06 Anchors" Clinical Workflow Grid (`restored 00 / 06 · click tap to restore`)**:
   - 6 skewed/noisy legacy clinical workflow tiles (*Manual Queue Refresh*, *Split EMR Tabs*, *Lost Triage State*, *Slow Search Lag*, *Unclear Alert Priority*, *Broken Keyboard Flow*); clicking/tapping any tile snaps it straight into a verified zero-reload Doctor Workspace card (`soundEngine.playDrop()`), updating the live `restored 0X / 06` counter (plus a "Restore all / Reset" button).
3. **`The Challenge` block + `FIG. 02.3` — Full-Bleed 4-Column Colour System Flood (`04 primaries · click tap to copy`)**:
   - 4 tall vertical swatch columns from `study.swatches` (`Clinical White #F6F4F1`, `Night Void #040306`, `Console Slate #0E1525`, `Clean Blue #2A4FFB`). Clicking copies HEX safely (`try/catch` around `navigator.clipboard.writeText`), plays `soundEngine.playClick()`, and reveals a crisp `COPIED` badge (timeout cleaned up on unmount).
4. **`FIG. 02.4` — Interactive Satoshi Typography Specimen (`Satoshi · 04 weights`)**:
   - Large `Aa` specimen + live interactive weight selector (`Black 900`, `Bold 700`, `Medium 500`, `Regular 400`) updating the live clinical sample line and glyph character strip.
5. **`FIG. 02.5` — Multi-Shot Clinical Console Showcase (`04 screens · click tap for next shot`) + `The Result` block**:
   - Interactive framed clinical console cycling 4 detailed UI shots (*Live Patient Queue*, *Structured EMR Record*, *Consultation Timeline*, *Keyboard Quick-Triage*) on click/tap or dot navigation with `soundEngine.playClick()`.

- [ ] **Step 2: Typecheck and lint Task 4**

Run: `npx tsc --noEmit` and `npx eslint app/version-3/components/case-detail/showcase-doctor-workspace.tsx`
Expected: Exit 0 with zero warnings/errors.

---

### Task 5: Project Showcase 03 — Y360 Pharmacist Platform (`Fabio Capri` Pattern)

**Files:**
- Create: `app/version-3/components/case-detail/showcase-y360.tsx`

**Interfaces:**
- Consumes: `V3CaseStudyDetail` from `../../data/v3-case-studies`, `soundEngine` from `@/app/version-2/components/audio-engine`.
- Produces: exported React client component `ShowcaseY360({ study }: { study: V3CaseStudyDetail })`.

- [ ] **Step 1: Build `ShowcaseY360` with 3 Fabio-Capri-style chapters interleaved with `study.goal`, `study.challenge`, `study.result`**

1. **`The Goal` block + `FIG. 03.1` — 3D Tilted Browser Moments (`04 moments · click tap for next shot`)**:
   - Floating 3D-tilted browser frame (`rotateY / rotateX`) cycling 4 Y360 screens (*Live Tele-Consult Room*, *CME Course Dashboard*, *Drug Interaction Quiz*, *Pharmacist Analytics*) on click/tap (`soundEngine.playClick()`).
2. **`The Challenge` block + `FIG. 03.2` — Interactive Telehealth & CME Deck (`05 sessions · play one, switch track`)**:
   - Adapted from Fabio Capri's interactive turntable: a sleek studio console with a spinning circular telemetry/audio disc (`.cd-disc-spin` while playing), animated live equalizer waveform bars, Play/Pause toggle button (`soundEngine.playClick()` + subtle periodic `soundEngine.playDrop()` pulse only when playing AND sound is enabled), and 5 selectable clinical consult/course sessions (*RX-01 Cardiology Consult*, *RX-02 Pediatric Dosing*, *RX-03 Drug Interactions*, *RX-04 Tele-Triage SOP*, *RX-05 CME Exam Review*).
3. **`FIG. 03.3` — Interactive Fanned Module Gallery (`08 modules · drag or click a card`) + `The Result` block**:
   - Interactive horizontal fan/dome of 8 Y360 screen/module cards; clicking or dragging selects a card into an expanded focus detail bar with key technical highlights (`soundEngine.playClick()`).

- [ ] **Step 2: Typecheck and lint Task 5**

Run: `npx tsc --noEmit` and `npx eslint app/version-3/components/case-detail/showcase-y360.tsx`
Expected: Exit 0 with zero warnings/errors.

---

### Task 6: Project Showcase 04 — National Healthcare Facility Portal (`Explore` Pattern)

**Files:**
- Create: `app/version-3/components/case-detail/showcase-kcb.tsx`

**Interfaces:**
- Consumes: `V3CaseStudyDetail` from `../../data/v3-case-studies`, `soundEngine` from `@/app/version-2/components/audio-engine`.
- Produces: exported React client component `ShowcaseKcb({ study }: { study: V3CaseStudyDetail })`.

- [ ] **Step 1: Build `ShowcaseKcb` with 3 Explore-style chapters interleaved with `study.goal`, `study.challenge`, `study.result`**

1. **`The Goal` block + `FIG. 04.1` — 6-Screen Nationwide Flow Strip (`06 screens · search to license audit`)**:
   - Horizontal showcase of 6 crisp GovTech portal screens (*Province Filter*, *Debounced RxJS Search*, *PrimeNG Data Grid*, *Facility License Detail*, *Specialty Breakdown*, *MOH Verification Badge*) where clicking any card highlights it cleanly.
2. **`The Challenge` block + `FIG. 04.2` — Interactive Wireframe-to-Production Fidelity Slider (`Fidelity 000–100% · drag the line`)**:
   - Exact counterpart to Explore's `ex-cmp` divider: a side-by-side clip-path comparison frame comparing the raw schematic wireframe (dashed boxes, low-fi data structure) on the left against the polished Angular + PrimeNG + RxJS nationwide facility lookup UI on the right.
   - Smooth pointer-drag divider handle + keyboard-accessible `<input type="range" min={0} max={100}>` synchronized with a live `FIDELITY 0XX%` tabular readout (clamped safely to `0..100`, guarding `rect.width <= 0`).
3. **`FIG. 04.3` — 4-Stage Reactive Architecture Roadmap + `The Result` block**:
   - Interactive stepped pipeline strip illustrating `01 Public Portal (Angular + PrimeNG)` → `02 Reactive Layer (RxJS Streams)` → `03 Search & Filter (63 Provinces)` → `04 MOH Registry (Verified Data)` with selectable stage inspector details.

- [ ] **Step 2: Typecheck and lint Task 6**

Run: `npx tsc --noEmit` and `npx eslint app/version-3/components/case-detail/showcase-kcb.tsx`
Expected: Exit 0 with zero warnings/errors.

---

### Task 7: Project Showcase 05 — Tech Accessories & Visual Search (`LUA` Pattern)

**Files:**
- Create: `app/version-3/components/case-detail/showcase-ecommerce-ai.tsx`

**Interfaces:**
- Consumes: `V3CaseStudyDetail` from `../../data/v3-case-studies`, `soundEngine` from `@/app/version-2/components/audio-engine`.
- Produces: exported React client component `ShowcaseEcommerceAi({ study }: { study: V3CaseStudyDetail })`.

- [ ] **Step 1: Build `ShowcaseEcommerceAi` with 3 LUA-style chapters interleaved with `study.goal`, `study.challenge`, `study.result`**

1. **`The Goal` block + `FIG. 05.1` — Visual Identity & Interactive Gemini Vision Reticle Build**:
   - Framing wordmark (`VISION.AI`) with Figma corner handles + interactive toggle between *Brand Spec* and *Live Gemini Vision Scan* displaying bounding-box detection reticle, feature tokens, and confidence badges (`98.4%`).
2. **`The Challenge` block + `FIG. 05.2` — Full-Bleed 4-Col Colour Palette Flood (`04 tones · click tap to copy`)**:
   - 4 vertical swatch columns from `study.swatches` (`Void #040306`, `Midnight #140C23`, `Lavender #B4A1FB`, `Canvas #EDECF1`) with safe clipboard copy (`try/catch`), `COPIED` stamp, and `soundEngine.playClick()`.
3. **`FIG. 05.3` — Interactive Split Showcase (`02 formats · visual search & live socket.io chat`) + `The Result` block**:
   - Left column: choose between 3 sample uploaded gadget photos (*Desk USB-C Setup*, *Mechanical Keyboard*, *Wireless Earbuds Case*) to dynamically update the Gemini Vision top-3 product match cards with similarity scores and prices (`soundEngine.playDrop()`).
   - Right column: synchronized live Socket.io buyer-to-support chat thread that updates contextually to match the selected scanned gadget!

- [ ] **Step 2: Typecheck and lint Task 7**

Run: `npx tsc --noEmit` and `npx eslint app/version-3/components/case-detail/showcase-ecommerce-ai.tsx`
Expected: Exit 0 with zero warnings/errors.

---

### Task 8: Shared `V3CaseDetail` Shell, Overlay Wrapper, Static `/version-3/work/[slug]` Routes & `/version-3` URL Sync

**Files:**
- Create: `app/version-3/components/case-detail/v3-case-detail.tsx`
- Modify: `app/version-3/components/v3-work-modal.tsx`
- Create: `app/version-3/work/[slug]/page.tsx`
- Create: `app/version-3/work/[slug]/work-detail-client.tsx`
- Modify: `app/version-3/page.tsx`

**Interfaces:**
- Consumes:
  - `V3CaseStudyDetail`, `CaseStudySlug`, `ALL_CASE_SLUGS`, `getCaseStudyDetail`, `getNextCaseStudy`, `getPrevCaseStudy`, `parseCaseSlugFromSearch` from `../../data/v3-case-studies`
  - `ShowcaseYouMed`, `ShowcaseDoctorWorkspace`, `ShowcaseY360`, `ShowcaseKcb`, `ShowcaseEcommerceAi` from Tasks 3–7
  - `V3WorkReel` from `../v3-work-reels` + `CASE_STUDIES` from `@/app/version-2/data/v2-portfolio` (lookup matching `CaseStudy` by `study.slug` to render inside the Hero stage for items 02–05, plus a sleek multi-card Hero visual for `youmed`)
  - `soundEngine` from `@/app/version-2/components/audio-engine`
- Produces:
  - `V3CaseDetail` (`mode: "overlay" | "page"`, `study: V3CaseStudyDetail`, `soundOn: boolean`, `onToggleSound: () => void`, `onClose?: () => void`, `onSelectSlug: (slug: CaseStudySlug) => void`, `backHref?: string`)
  - Updated `V3WorkModal` (`slug: string | null`, `soundOn: boolean`, `onToggleSound: () => void`, `onClose: () => void`, `onSelectSlug: (slug: string) => void`)
  - Static routes `/version-3/work/youmed`, `/version-3/work/doctor-workspace`, `/version-3/work/y360`, `/version-3/work/kcb-portal`, `/version-3/work/ecommerce-ai`

- [ ] **Step 1: Build `app/version-3/components/case-detail/v3-case-detail.tsx`**

Implement the complete `diegogomes.nl`-inspired Case Detail shell:
- Fixed floating top-right chrome: **Close `[Esc]`** (overlay mode) or **← Back to Work** link (page mode) + **Sound on/off** equalizer button synced with `soundOn` / `onToggleSound`, plus thin top reading-progress bar driven by scroll container progress.
- 10-bar `.cv-stairs` curtain overlay triggered smoothly on case transition (`onSelectSlug`) and open/close (instantly bypassed under `prefers-reduced-motion: reduce`, with all timeouts cleaned up on unmount).
- **Full-Bleed Hero Stage (`.cd-hero`)**: atmospheric gradient + grid + live project preview visual + bottom-left `FIG. 0X — Category` (`DecryptedText`) + giant uppercase display title (`clamp(2.8rem, 8.6vw, 7.8rem)`), plus a direct "Shareable Link ↗" / "Open Full Page" link in overlay mode pointing to `/version-3/work/${study.slug}`.
- **Asymmetric 2-Col Editorial Intro**: left `cd-lede` (large readable statement) + right Figma Inspector `<dl className="cd-inspector">` + magnetic `Live Project ↗` CTA (`study.liveUrl`).
- **4-Column Impact Metrics Bar**: rendered at top or bottom per `study.metricsPosition`, with the `isKey` cell highlighted with 4 Figma corner handles (`.cd-metric-key`) + `study.metricsFootnote`.
- **Per-Project Interactive Showcase Switch**: renders the matching showcase component for `study.slug`.
- **Architecture Flow & Key Deliverables**: crisp 4-node architecture strip + numbered deliverables grid + stack pill tags.
- **Next Case Study Footer Curtain**: full-width clickable card previewing `nextStudy.figLabel` + `nextStudy.title` with `Next Case →` button triggering stair-curtain transition and resetting scrollTop to `0` (plus a subtle `← Prev` button).

- [ ] **Step 2: Upgrade `app/version-3/components/v3-work-modal.tsx`**

Wrap `V3CaseDetail` in a full-screen fixed overlay (`role="dialog"`, `aria-modal="true"`, `data-lenis-prevent`), lock `document.body.style.overflow = "hidden"` while open (restoring previous value cleanly on close/unmount), close on `Escape`, and trigger a quick stair-curtain transition when opening/closing/switching slugs.

- [ ] **Step 3: Create static standalone routes `app/version-3/work/[slug]/page.tsx` and `app/version-3/work/[slug]/work-detail-client.tsx`**

- `page.tsx`: Server Component exporting `generateStaticParams()` returning `ALL_CASE_SLUGS.map((slug) => ({ slug }))`, `generateMetadata({ params })` awaiting `params`, and default `async function WorkDetailPage({ params })` awaiting `params`, calling `notFound()` if invalid, and rendering `<WorkDetailClient study={study} />`.
- `work-detail-client.tsx`: Client wrapper syncing local `soundOn` state with `soundEngine`, mounting `<FigmaHoverOverlay />` + `<V3CaseDetail mode="page" ... />`, navigating via `router.push(`/version-3/work/${nextSlug}`)` on Next/Prev case selection, and linking Back to `/version-3#work`.

- [ ] **Step 4: Wire `?case=<slug>` URL sync & sound controls in `app/version-3/page.tsx`**

- On mount, read `parseCaseSlugFromSearch(window.location.search)` and set `activeSlug` if present.
- Provide `handleSelectCase(slug: string | null)` that updates `activeSlug` AND calls `window.history.replaceState` to add/update/remove `?case=<slug>` cleanly without scrolling or reloading.
- Pass `slug={activeSlug}`, `soundOn={soundOn}`, `onToggleSound={handleToggleSound}`, `onClose={() => handleSelectCase(null)}`, and `onSelectSlug={(s) => handleSelectCase(s)}` to `V3WorkModal`.

- [ ] **Step 5: Run full verification suite**

Run:
1. `node --test app/version-3/data/v3-case-studies.test.mjs app/version-3/components/signature-sound.test.mjs app/version-2/components/audio-engine.test.mjs`
   Expected: All unit tests PASS (exit 0).
2. `npx tsc --noEmit`
   Expected: Exit 0 with zero errors.
3. `npx eslint app/version-3/page.tsx app/version-3/data/v3-case-studies.ts app/version-3/data/v3-case-studies.test.mjs app/version-3/components/v3-work-modal.tsx app/version-3/components/case-detail/v3-case-detail.tsx app/version-3/components/case-detail/showcase-youmed.tsx app/version-3/components/case-detail/showcase-doctor-workspace.tsx app/version-3/components/case-detail/showcase-y360.tsx app/version-3/components/case-detail/showcase-kcb.tsx app/version-3/components/case-detail/showcase-ecommerce-ai.tsx app/version-3/work/[slug]/page.tsx app/version-3/work/[slug]/work-detail-client.tsx`
   Expected: Exit 0 with zero errors/warnings.
4. `npm run build`
   Expected: Exit 0; static export generates all routes including `/version-3/work/youmed`, `/version-3/work/doctor-workspace`, `/version-3/work/y360`, `/version-3/work/kcb-portal`, and `/version-3/work/ecommerce-ai`.

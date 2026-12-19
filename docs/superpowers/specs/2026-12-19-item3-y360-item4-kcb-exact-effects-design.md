# Item 03 (`Y360`) & Item 04 (`KCB Portal`) — 1:1 `diegogomes.nl` (`#case-fabio` & `#case-explore`) Design Spec

**Date:** 2026-12-19
**Status:** Approved by user (`"oke làm đi"`)
**Scope:** Selected Work card reels (`reel--fabio`, `reel--explore`), `100svh` Case Detail Hero reels, and bespoke Case Detail interactive showcases for:
- **Item 03 (`y360`)** — `https://y360.vn/` mapped 1:1 to `diegogomes.nl` Item 03 (`Fabio Capri` — `#case-fabio` & `reel--fabio`)
- **Item 04 (`kcb-portal`)** — `https://thongtinkcb.gov.vn/` mapped 1:1 to `diegogomes.nl` Item 04 (`Explore` — `#case-explore` & `reel--explore`)

---

## 1. Intent & Why

After completing 1:1 upgrades for Item 01 (`YouMed` ↔ `Vetsocial`) and Item 02 (`Doctor Workspace` ↔ `Earbuds Restore`), the portfolio needs Item 03 (`Y360`) and Item 04 (`KCB Portal`) to match the exact visual architecture, 3D motion language, and interactive craft of Item 03 (`Fabio Capri`) and Item 04 (`Explore`) on `https://diegogomes.nl/`, while grounding every logo, screenshot, course cover, portrait, and color token in the real production sites `https://y360.vn/` and `https://thongtinkcb.gov.vn/`.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Real production assets:** Populate Y360 with real imagery from `https://y360.vn/` and the official Y360 iOS App Store listing (`id1538090091`), and populate KCB Portal with live captures from `https://thongtinkcb.gov.vn/` plus the official Ministry of Health SVG emblem (`Ministry_of_Health_Logo.svg`) and authentic MOH design tokens (`#1E4690`, `#102655`, `#BB2121`, `#0F9E6A`, `#F4F6FA`).
- **1:1 `diegogomes.nl` interaction parity:**
  - `Y360`: `reel--fabio` 3D tilted browser rig + `FIG. 03.1` 5-angle `#000` 3D cinema stage (`.er-show.fb-show`) + `FIG. 03.2` `260svh` sticky 3D turntable deck (`.fb-tt`) with 9 real Y360 CME modules & angular drag-to-scrub + `FIG. 03.3` 3D spherical dome gallery (`.fg-gal`) of 16 real Y360 visuals with drag inertia and `.fg-focus` lightbox.
  - `KCB Portal`: `reel--explore` 3D 3-phone fan + 2 bobbing pop-out KPI cards + `FIG. 04.1` 6-screen flow strip (`.ex-flow`) + `FIG. 04.2` draggable `Wireframe ↔ Real design` split-line slider (`.ex-cmp`) + `FIG. 04.3` `300svh` full-bleed sticky interactive SVG Bezier roadmap (`.er-build.ex-road`).
- **Dual-scroller, responsive, accessible, zero new deps:** Identical behavior in `mode="overlay"` (`V3WorkModal` internal scroller) and `mode="page"` (`/version-3/work/y360`, `/version-3/work/kcb-portal`), `375px` mobile overflow-safe, `prefers-reduced-motion: reduce` compliant, full keyboard accessibility, and strict `soundEngine.isEnabled()` audio discipline.

### Non-Goals
- No changes to Item 01 (`youmed`), Item 02 (`doctor-workspace`), or Item 05 (`ecommerce-ai`).
- No external video/audio media streaming dependencies (`<video>` / `.mp4`) that bloat static export or require network playback; use verified local PNG/SVG assets in `public/work/y360/` and `public/work/kcb/` plus Web Audio `soundEngine` tactile ticks.
- No new npm packages.

### Anti-Goals
- Never break Next.js 16 `output: "export"` static generation (`13/13` SSG pages).
- Never allow unlayered `v3.css` rules to collapse Tailwind `flex gap-*` spacing or trigger horizontal scroll on `375px` mobile.
- Never run idle 60fps rAF loops when a showcase is offscreen or stationary without inertia.

---

## 3. Approaches Considered

1. **Pure CSS/JSX Mockups Only (Rejected):** Fast, but visually synthetic and fails the user's explicit request to leverage the real `https://y360.vn/` and `https://thongtinkcb.gov.vn/` URLs.
2. **Live `<iframe>` Embeds (Rejected):** Blocked by `X-Frame-Options` / CSP headers on government & portal origins, uncontrollable scroll choreography, and broken offline/static export performance.
3. **Real Local Captured & Curated Assets + 1:1 GSAP/DOM/SVG 3D Architecture (Chosen):** Capture real rendered desktop/mobile screenshots of `https://y360.vn/` and `https://thongtinkcb.gov.vn/` (using local headless Edge/Chrome) combined with official downloaded Y360 CME covers, doctor portraits, logo, App Store assets, and MOH SVG emblem stored under `public/work/y360/` and `public/work/kcb/`, driven by unit-tested math (`showcase-media-math.ts`) and 1:1 `#case-fabio` & `#case-explore` CSS/GSAP modules.

---

## 4. Detailed Design

### 4.1 Shared Pure Math Module (`showcase-media-math.ts`)
- `buildDomeTiles(count: number, liteScale?: number)`: generates latitude-ring spherical placements (`[-64, -48, -32, -16, 0, 16, 32, 48, 64]` deg, `Math.max(8, Math.round(24 * cos(lat)))` tiles per ring, alternating half-step stagger, `z = -1600 * liteScale`).
- `isDomeTileVisible(tileYawDeg, tilePitchDeg, currentYawDeg, fovHalfDeg)`: frustum visibility culling for lite/mobile dome mode.
- `wrapAngleDeltaDeg(deltaDeg)`: wraps pointer angle delta to `[-180, 180]` for smooth rotary turntable scrubbing across the `±180°` seam.
- `buildHexPoints(radius)`: returns SVG `<polygon points="...">` string for a 6-vertex regular hexagon.
- `buildRoadmapCurves(nodes, isPortrait)`: returns cubic Bezier SVG path strings (`M...C...`) connecting sequential roadmap stops in landscape (`1200×640`) or portrait (`640×1000`).
- `sampleRoadmapProgress(rawProgress, nodes, maxCount)`: maps scroll progress `[0..1]` (`(p - 0.06) / 0.8`) into `{ progress, activeSegment, openCount, dashProgresses, glowX, glowY, percent, countValue, isDone }`.
- `computeFidelityPercent(pos01)` & `computeScrollSplitPos(viewportProgress)`: pure split-slider fidelity readout and scroll-driven auto-wipe (`0.92 -> 0.50`).

### 4.2 Item 03 — `Y360` (`#case-fabio` & `reel--fabio`)
- **Case Study Metadata (`v3-case-studies.ts`):** Update `y360.liveUrl` to `"https://y360.vn/"` and `liveLabel` to `"y360.vn ↗"`.
- **Card & Hero Reel (`Y360BrowserReel` in `v3-work-reels.tsx`):**
  - `.reel.reel--fabio` (`.is-hero` when `variant="hero"`), `.rd-cam > .rd-rig > .rd-win` (`.rd-bar` with 3 dots + `"Y360 · y360.vn"` title, `.rd-view` displaying smoothly crossfading/panning real `y360-web-1..5.png` tour).
  - Entrance pop (`yPercent: 24, rotateX: 34, z: -300 -> 0, 1.6s expo.out`), continuous `14s` sway (`rotateY: -16 -> -7 -> -16`), fine-pointer 3D tilt (`±12deg / ∓7deg`), and Hold-to-Dive straighten (`rotationY: 11.5, rotationX: -9`).
- **Showcase (`showcase-y360.tsx`):**
  - Asymmetric 12-col `.cd-block` (`The goal` col 3/span 6, `The challenge` col 6/span 6, `The result` col 3/span 6) + rolling `.vs-k` headers.
  - **`FIG. 03.1` — `.er-show.fb-show`:** Rounded `16:9` (`1:1` edge-to-edge mobile) `#000` 3D cinema stage cycling 5 camera angles (`01 Three quarter` .. `05 Rise`) with real `y360-web-1..5.png` captures; click / `Enter` / `Space` / arrows cut immediately to the next shot.
  - **`FIG. 03.2` — `.fb-tt` (`260svh` Sticky 3D CME Turntable Deck):**
    - `.ftt-sticky > .ftt-stage` scaled cleanly (`min(1, w / 1000, h / 1050)`) containing `.ftt-shadow`, `.ftt-deck` (`rotateX(56deg)`), `.ftt-top`, `.ftt-glare`, `.ftt-front`, `.ftt-logo` (`y360-logo.png`), `.ftt-strobe`, `.ftt-platter`, `.ftt-rec` (scroll drop-in from `translateZ(420px) rotateX(-30deg)` to `0` over first `50%` of sticky scroll), `.ftt-disc` (rotatable grooved disc with centered circular CME cover art `.ftt-lbl`, `.ftt-pin`, `.ftt-sheen`), tonearm assembly (`.ftt-pivot`, `.ftt-ball`, `.ftt-rest`, `.ftt-arm` rotating `4deg -> 27deg` when playing).
    - `.ftt-copy` fades in after `50%` scroll: `Playing now · 01 / 09`, course title, `Prev` / `Play-Pause` / `Next` pills + speed toggle (`1×` / `1.5×`, corresponding to `33` / `45` RPM physics). Dragging `.ftt-disc` scratches rotation angle with velocity-gated `soundEngine.playKey()` ticks!
  - **`FIG. 03.3` — `.fg-gal` (3D Spherical Dome Gallery `Galería`):**
    - `perspective: 1000px` `.fg-cam > .fg-dome` populated via `buildDomeTiles` with 16 real Y360 assets (`y360-gal-1..16.png` — CME courses, broadcasts, verified faculty doctors).
    - Pointer drag inertia (`yaw`, `pitch` clamped `[-40°, 40°]`), gentle idle drift (`0.03 deg/frame`), mouse parallax (`±7° / ±5°`), keyboard arrow rotation, grayscale-to-color hover zoom, mobile frustum culling (`is-lite`), and click-to-lightbox `.fg-focus` overlay (`Escape` or click to close).

### 4.3 Item 04 — `KCB Portal` (`#case-explore` & `reel--explore`)
- **Card & Hero Reel (`KcbMultiDeviceReel` in `v3-work-reels.tsx`):**
  - `.reel.reel--explore` (`.is-hero` when `variant="hero"`), `.rx-cam > .rx-rig` with 3 floating framed phones (`rx-ph--l` at `rotateY(24deg) z(-90)`, `rx-ph--c` at `z(30)` cycling 4 real KCB screens `kcb-screen-1..4.png` via `0.75s expo.inOut` horizontal wipe, `rx-ph--r` at `rotateY(-24deg) z(-90)`), plus 2 bobbing floating KPI pop-out cards at `z(120)` (`rx-pop--a`: MOH Registry `63+ Provinces` card & `rx-pop--b`: License Verification `99.8% Verified` card).
  - Entrance pop (`yPercent: 30, rotateX: 38 -> 0`), continuous `rotateY: -12° ↔ +12°` sway, fine-pointer 3D tilt (`±16deg / ∓9deg`), and Hold-to-Dive camera pitch (`rotationX: -6`).
- **Showcase (`showcase-kcb.tsx`):**
  - Asymmetric 12-col `.cd-block` (`The goal`, `The challenge`, `The result`) + rolling `.vs-k` headers.
  - **`FIG. 04.1` — `.ex-flow`:** 6-column desktop (`scroll-snap` horizontal carousel on `<= 1100px`) numbered screen flow (`01` .. `06`) showing real `kcb-screen-1..6.png` captures with horizontal gradient connector line (`#1E4690`/`#0F9E6A` verified green accent `#4BD865` / `#0F9E6A` matching `#case-explore` aesthetic) and lift-on-hover cards.
  - **`FIG. 04.2` — `.ex-cmp` (Wireframe ↔ Real Design Split Slider):**
    - Accessible `role="slider"` (`aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuenow`) with `.exc-ph` framing `kcb-cmp-real.png` beneath clipped `kcb-cmp-wire.png` (`.exc-wf` with `clip-path: inset(0 calc(100% - var(--pos)) 0 0)`), vertical handle line `.exc-line`, 4 `.cd-hd` corner squares, `Concept wireframe` / `Real design` labels, live `Fidelity 008% -> 100%` readout in `.vs-k`, scroll-driven initial reveal (`92% -> 50%` until user drags), pointer/touch drag, click-to-jump, and `ArrowLeft`/`ArrowRight` keyboard steps (`±5%`).
  - **`FIG. 04.3` — `.er-build.ex-road` (`300svh` Full-Bleed Sticky Interactive SVG Roadmap):**
    - `.erb-sticky.exr-sticky` with animated `.exr-glow` radial halo tracking the active point along cubic Bezier SVG paths (`.exr-track` dashed + `.exr-route` solid green `#4BD865` `stroke-dashoffset` draw), 6 hexagonal milestone nodes (`01 Portal Entry`, `02 Province Filter`, `03 MOH License` [award], `04 Specialty Lookup`, `05 Facility Profile`, `06 63+ Provinces` [award]) flipping lock/gift icons to numbered/award open states, top-right `.exr-hud` circular SVG progress ring (`0% -> 100%`) + rolling counter (`000 -> 521`+ facilities / `63` provinces), bottom progress bar `.erb-bar`, and `.exr-done` completion banner (`Registry complete · 6 stops · 2 milestones · 63+ provinces`).

---

## 5. Verification Criteria

- Unit tests in `showcase-media-math.test.mjs` + all 6 existing suites pass (`node --test`).
- `npx eslint` passes with `0` errors and `0` warnings across all touched files.
- `npm run build` succeeds with `0` TypeScript errors and generates all `13/13` static SSG pages (`/version-3`, `/version-3/work/y360`, `/version-3/work/kcb-portal`).
- Independent `code-reviewer` and `ui-reviewer` audits pass with all Major findings resolved.

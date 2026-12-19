# Version 3 Instant Pre-Paint Loading & Seamless Intro Handoff Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eliminate the pre-hydration Hero flash/delay on `/version-3` by adding a frame-0 `diegogomes.nl`-style Figma boot loader that preloads critical intro assets (`00% → 100%`) and hands off seamlessly into Beat 1 of `V3Intro`.

**Architecture:** A server-rendered `<V3BootGate />` in `app/version-3/layout.tsx` paired with a synchronous pre-paint inline `<script>` sets `html.v3-intro-pending` before first paint when the intro should play, preloads critical images with `fetchpriority="high"`, and guards against early skip or JS failure. Once React hydrates, `Version3Page` marks `html.v3-booted`, runs a bounded asset/font preloader (`maxWaitMs: 2200`) driving the loader to `100%`, and mounts `<V3Intro warmStart />` directly underneath at Beat 1's aligned `184×124` (`sm:220×136`) Figma frame before clearing `v3-intro-pending`.

**Tech Stack:** Next.js `16.2.1` (`output: "export"`), React `19.2.4`, TypeScript `5.x`, GSAP `3.15`, Tailwind CSS v4, Node built-in `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-20-v3-instant-loading-intro-design.md`

## Global Constraints

- Next.js `16.2.1` static export (`output: "export"`, `images: { unoptimized: true }`) must continue building all `13/13` static pages with zero TypeScript or ESLint errors.
- Zero new npm dependencies.
- `<html lang="en" suppressHydrationWarning ...>` in `app/layout.tsx` must prevent any React 19 hydration mismatch from pre-paint `document.documentElement.classList` mutations (`v3-intro-pending`, `v3-booted`, `v3-boot-handoff`).
- Intro audio remains **ON** by default (`soundEngine.setEnabled(true, false)`) when entering `V3Intro`, and must **NOT** start if the user clicks `Skip intro →` or presses `Escape` / `Space` during loading.
- Loader & intro must bypass automatically when `?case=<valid-slug>` (`youmed`, `doctor-workspace`, `y360`, `kcb-portal`, `ecommerce-ai`), `?nointro`, non-empty `#hash` other than `#top`, `sessionStorage.getItem("v3_intro_seen") === "1"`, or `prefers-reduced-motion: reduce`.

## Review Focus

1. **Invalid `?case=unknown` query string:** An unknown case slug (e.g. `?case=foo`) does not open a case modal in `Version3Page`, so `shouldShowIntroOnBoot` and the inline boot script must only bypass for valid case slugs (matching `isCaseStudySlug`), preventing a state mismatch between pre-paint script and hydrated React.
2. **Image 404 or hanging network during `runV3IntroPreload`:** A broken or slow image/font promise must never block entry beyond `maxWaitMs` (`2200ms`); `onerror` resolves cleanly as non-fatal and `maxWaitMs` resolves `{ skipped: false, timedOut: true }` at `100%`.
3. **User clicks `Skip intro →` or presses `Escape`/`Space` mid-preload (after React hydrated, before `100%`):** Must immediately abort `runV3IntroPreload` with `{ skipped: true }`, set `v3_intro_seen = "1"`, remove `v3-intro-pending`, and prevent `V3Intro` or `soundEngine.startIntroBed()` from firing.
4. **Restricted `sessionStorage` (throws `SecurityError`):** Both the inline script and `v3-boot-preloader.ts` must catch storage exceptions and treat `introSeen` as `false` without throwing.
5. **HUD `Film` replay button after initial intro finishes:** Replaying the intro via `handleReplayIntro` must pass `warmStart={false}` so `V3Intro` plays from `0.00s` with the full Beat 1 entrance and without re-showing `#v3-boot-gate`.

---

### Task 1: Pure Boot Decision Logic, Inline Script Builder & Bounded Asset Preloader

**Files:**
- Create: `app/version-3/lib/v3-boot-preloader.ts`
- Test: `app/version-3/lib/v3-boot-preloader.test.mjs`

**Interfaces:**
- Consumes: valid case study slugs `["youmed", "doctor-workspace", "y360", "kcb-portal", "ecommerce-ai"]`
- Produces:
  - `export const V3_INTRO_SEEN_KEY = "v3_intro_seen";`
  - `export const V3_CRITICAL_INTRO_IMAGES = ["/Firefly_RemoveBackground.png", "/avatar.jpg"] as const;`
  - `export interface V3BootDecisionInput { search: string; hash: string; reducedMotion: boolean; introSeen: boolean; }`
  - `export function shouldShowIntroOnBoot(input: V3BootDecisionInput): boolean`
  - `export function formatBootPercent(progress01: number): string` (returns 3-char `"00%"`..`"100%"` tabular readout)
  - `export function buildV3PrePaintBootScript(): string`
  - `export interface V3PreloadResult { skipped: boolean; timedOut: boolean; }`
  - `export interface V3PreloadOptions { minDisplayMs?: number; maxWaitMs?: number; onProgress?: (progress01: number) => void; loadImage?: (src: string) => Promise<void>; waitFonts?: () => Promise<void>; isCancelled?: () => boolean; }`
  - `export function syncBootGateDomProgress(progress01: number): void`
  - `export function clearBootGatePendingClass(): void`
  - `export function runV3IntroPreload(options?: V3PreloadOptions): Promise<V3PreloadResult>`

- [ ] **Step 1: Write the failing unit tests in `app/version-3/lib/v3-boot-preloader.test.mjs`**

Cover:
1. `shouldShowIntroOnBoot` returns `true` for fresh `/version-3` (`search: ""`, `hash: ""`, `reducedMotion: false`, `introSeen: false`) and `hash: "#top"`.
2. `shouldShowIntroOnBoot` returns `false` for valid `?case=doctor-workspace`, `?nointro`, `?nointro=1`, `#work`, `reducedMotion: true`, or `introSeen: true`, while returning `true` for invalid `?case=unknown-slug`.
3. `formatBootPercent` clamps and formats `0 -> "00%"`, `0.07 -> "07%"`, `0.842 -> "84%"`, `1 -> "100%"`.
4. `buildV3PrePaintBootScript` produces valid parseable JS (`new Function(script)` does not throw) containing `v3-intro-pending`, `v3_intro_seen`, `/Firefly_RemoveBackground.png`, `/avatar.jpg`, `__v3IntroSkippedEarly`, and `4000` fail-safe timeout.
5. `runV3IntroPreload` resolves `{ skipped: false, timedOut: false }` and emits monotonic progress ending at `1` when injected `loadImage` and `waitFonts` resolve.
6. `runV3IntroPreload` resolves `{ skipped: false, timedOut: true }` within bounded `maxWaitMs` (`60ms` in test) when an asset promise never settles, and resolves `{ skipped: true, timedOut: false }` immediately when `isCancelled()` flips to `true`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test app/version-3/lib/v3-boot-preloader.test.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `v3-boot-preloader.ts`)

- [ ] **Step 3: Implement `app/version-3/lib/v3-boot-preloader.ts`**

Implement all exported functions above:
- `shouldShowIntroOnBoot` checks `reducedMotion`, `introSeen`, `/[?&]nointro(?:=|&|$)/i.test(search)`, valid `case` param against the 5 known slugs, and `Boolean(hash && hash !== "#" && hash.toLowerCase() !== "#top")`.
- `buildV3PrePaintBootScript()` returns a compact self-contained IIFE string that:
  - Evaluates the exact same bypass checks safely inside `try/catch` (catching `sessionStorage` errors).
  - Adds `"v3-intro-pending"` to `document.documentElement.classList`.
  - Appends `<link rel="preload" as="image" href="..." fetchpriority="high">` for `/Firefly_RemoveBackground.png` and `/avatar.jpg` if not already present.
  - Runs a lightweight `requestAnimationFrame` progress ticker ramping `#v3-boot-bar`, `#v3-boot-rail`, `#v3-boot-pct`, and `#v3-boot-dims` smoothly toward `0.78` until `window.__v3BootHydrated` takes over.
  - Listens for click on `[data-v3-boot-skip]` and `keydown` (`Escape` / `Space` / `Enter`) to set `window.__v3IntroSkippedEarly = true`, store `sessionStorage.setItem("v3_intro_seen", "1")`, and remove `"v3-intro-pending"` & `"v3-boot-handoff"`.
  - Installs the fail-safe: on `<script>` error or `4000ms` after `DOMContentLoaded`, if `!document.documentElement.classList.contains("v3-booted")`, removes `"v3-intro-pending"`.
- `runV3IntroPreload(options)` coordinates `V3_CRITICAL_INTRO_IMAGES` decoding (`img.decode()` falling back to `onload`/`onerror`, never rejecting) + `document.fonts.ready`, enforces `minDisplayMs` (default `240`) and `maxWaitMs` (default `2200`), updates progress monotonically to `1`, and respects `isCancelled()` + `[data-v3-boot-skip]` / `Escape` / `Space` cancellation in browser environments.

- [ ] **Step 4: Run unit tests to verify they pass**

Run: `node --test app/version-3/lib/v3-boot-preloader.test.mjs`
Expected: PASS (all tests green)

---

### Task 2: `<V3BootGate />` Pre-Paint Component, Layout Wiring & CSS Stage

**Files:**
- Create: `app/version-3/components/v3-boot-gate.tsx`
- Modify: `app/layout.tsx`
- Modify: `app/version-3/layout.tsx`
- Modify: `app/version-3/v3.css`

**Interfaces:**
- Consumes: `buildV3PrePaintBootScript` from `app/version-3/lib/v3-boot-preloader.ts`
- Produces:
  - `export function V3BootGate(): React.JSX.Element` in `app/version-3/components/v3-boot-gate.tsx`
  - DOM IDs & attributes used by inline script and `syncBootGateDomProgress`:
    - `#v3-boot-gate` (`.v3-boot-gate`)
    - `#v3-boot-pct` (percentage text `"00%"`..`"100%"`)
    - `#v3-boot-bar` (inner Figma box progress fill, `transform: scaleX(...)`)
    - `#v3-boot-rail` (bottom 3px telemetry progress fill, `transform: scaleX(...)`)
    - `#v3-boot-dims` (`"W 184 × H 120"`)
    - `[data-v3-boot-skip]` (`Skip intro →` button)

- [ ] **Step 1: Add `suppressHydrationWarning` to `<html>` in `app/layout.tsx`**

Update `<html lang="en" suppressHydrationWarning className={...}>` in `app/layout.tsx` so pre-paint `html.v3-intro-pending` / `html.v3-booted` class updates never trigger hydration warnings.

- [ ] **Step 2: Add `.v3-boot-gate` and `html.v3-intro-pending` rules to `app/version-3/v3.css`**

Right above `.v3-intro-film` in `app/version-3/v3.css`:
- `.v3-boot-gate { display: none; }`
- `html.v3-intro-pending body { overflow: hidden; }`
- `html.v3-intro-pending .v3-boot-gate { display: flex; position: fixed; inset: 0; z-index: 130; overflow: hidden; isolation: isolate; background-color: var(--v3-void); color: var(--v3-canvas); -webkit-user-select: none; user-select: none; opacity: 1; transition: opacity 0.16s cubic-bezier(0.16, 1, 0.3, 1); }`
- `html.v3-intro-pending.v3-boot-handoff .v3-boot-gate { opacity: 0; pointer-events: none; }`

- [ ] **Step 3: Create `app/version-3/components/v3-boot-gate.tsx` and mount it in `app/version-3/layout.tsx`**

In `v3-boot-gate.tsx`:
- Render `#v3-boot-gate.v3-boot-gate` matching `V3Intro` Beat 1 pixel-for-pixel:
  - Background layers: `.v3-bg-grid`, `.v3-intro-radial`, `.v3-intro-vignette`.
  - Centered Beat-1 guides (`top-[calc(50%-62px)] sm:top-[calc(50%-68px)]`, `top-[calc(50%+62px)] sm:top-[calc(50%+68px)]`, `left-[calc(50%-92px)] sm:left-[calc(50%-110px)]`, `left-[calc(50%+92px)] sm:left-[calc(50%+110px)]`).
  - Centered Beat-1 Figma bounding box (`relative flex h-[124px] w-[184px] flex-col items-center justify-center gap-2.5 border border-[#EDECF1]/75 bg-[#040306]/40 px-4 sm:h-[136px] sm:w-[220px]`):
    - Top label: `Text / Hero — Satoshi Black`
    - 4 `.v3-intro-handle` corner squares
    - Center readout: blinking `.v3-intro-caret` + `LOADING` + `<span id="v3-boot-pct" suppressHydrationWarning>00%</span>`
    - Inner progress track (`h-[2px] w-full bg-[#EDECF1]/15`) with `<div id="v3-boot-bar" suppressHydrationWarning style={{ transform: "scaleX(0)" }} className="h-full w-full origin-left bg-[#B4A1FB] will-change-transform" />`
    - Bottom badge: `<span id="v3-boot-dims" suppressHydrationWarning ...>W 184 × H 120</span>`
  - HUD chrome frame (`px-6 py-5 sm:px-10 sm:py-7`, exact same grid & spacing as `V3Intro`):
    - Top row: `TV-2026 / PORTFOLIO V3.0` and `00 / 08 — READYING`
    - Bottom row: `[data-v3-boot-skip]` button (`Skip intro →`) + telemetry footer (`00:00:00:00`, `ESC / SPACE TO SKIP`, `SGN 10.82N 106.62E`, and 3px `#v3-boot-rail`).
- Immediately after `#v3-boot-gate`, render `<script dangerouslySetInnerHTML={{ __html: buildV3PrePaintBootScript() }} />`.
- Render `<V3BootGate />` as the first child inside `Version3Layout` in `app/version-3/layout.tsx`.

- [ ] **Step 4: Verify TypeScript & ESLint on layout and boot gate**

Run: `npx eslint app/layout.tsx app/version-3/layout.tsx app/version-3/components/v3-boot-gate.tsx app/version-3/lib/v3-boot-preloader.ts`
Expected: PASS (`0` errors, `0` warnings)

---

### Task 3: Seamless Beat 1 `warmStart` Handoff in `V3Intro` & `Version3Page` Orchestration

**Files:**
- Modify: `app/version-3/components/v3-intro.tsx`
- Modify: `app/version-3/page.tsx`

**Interfaces:**
- Consumes: `V3_INTRO_SEEN_KEY`, `shouldShowIntroOnBoot`, `runV3IntroPreload`, `syncBootGateDomProgress`, `clearBootGatePendingClass` from `app/version-3/lib/v3-boot-preloader.ts`
- Produces:
  - `V3IntroProps.warmStart?: boolean` in `app/version-3/components/v3-intro.tsx`
  - Coordinated boot -> preload -> `V3Intro` handoff in `app/version-3/page.tsx`

- [ ] **Step 1: Add `warmStart?: boolean` to `V3Intro` (`app/version-3/components/v3-intro.tsx`)**

In `V3Intro`:
- Accept `warmStart = false` in `V3IntroProps`.
- When `warmStart` is `true`:
  - Initialize `beat1BoxRef` at `{ scale: 1, autoAlpha: 1 }`, `beat1GuidesHRef` at `{ scaleX: 1 }`, `beat1GuidesVRef` at `{ scaleY: 1 }`, and `dimsRef.current.textContent = "W 184 × H 120"`.
  - Advance the timeline to `tl.seek(0.56, false)` right after timeline creation so the already-visible Figma box from `#v3-boot-gate` holds seamlessly for `0.20s` and snaps directly at `0.76s` into Beat 2 (`HELLO.`) with zero duplicate scale-in animation.
- When `warmStart` is `false` (manual `Film` replay from HUD), preserve the `0.00s` entrance unchanged.

- [ ] **Step 2: Wire `runV3IntroPreload` & handoff in `Version3Page` (`app/version-3/page.tsx`)**

In `Version3Page`:
- Track `const [introWarmStart, setIntroWarmStart] = useState(false);`.
- In the mount `useEffect`:
  - Mark `document.documentElement.classList.add("v3-booted")` and `(window as Window & { __v3BootHydrated?: boolean }).__v3BootHydrated = true`.
  - Check `initialCase = parseCaseSlugFromSearch(window.location.search)`: if present, call `clearBootGatePendingClass()`, sync `setSoundOn(soundEngine.isEnabled())`, `setActiveSlug(initialCase)`, and return.
  - Check if `(window as Window & { __v3IntroSkippedEarly?: boolean }).__v3IntroSkippedEarly` is true: if so, `clearBootGatePendingClass()`, sync `setSoundOn(soundEngine.isEnabled())`, and return.
  - Read `introSeen` safely from `sessionStorage.getItem(V3_INTRO_SEEN_KEY) === "1"` and evaluate `shouldShowIntroOnBoot(...)` (or `document.documentElement.classList.contains("v3-intro-pending")`).
  - If intro should play:
    - Ensure `document.documentElement.classList.add("v3-intro-pending")` (covers SPA transitions too).
    - Run `const result = await runV3IntroPreload({ onProgress: syncBootGateDomProgress })`.
    - If cancelled/unmounted or `result.skipped`: `clearBootGatePendingClass()`, sync `setSoundOn(soundEngine.isEnabled())`, and return.
    - Otherwise: enable sound (`if (!soundEngine.isEnabled()) soundEngine.setEnabled(true, false)`), `setSoundOn(true)`, `setIntroWarmStart(true)`, `setIntroOpen(true)`, add `"v3-boot-handoff"` on next animation frame so `#v3-boot-gate` crossfades out in `160ms` over the already-mounted `<V3Intro warmStart />`, and after `180ms` call `clearBootGatePendingClass()`.
- In `handleReplayIntro` (HUD `Film` button): set `setIntroWarmStart(false)` before `setIntroOpen(true)` so manual replay starts from `0.00s` without `#v3-boot-gate`.
- In `handleFinishIntro`: ensure `clearBootGatePendingClass()` is also called defensively alongside `setIntroOpen(false)` and `sessionStorage.setItem(V3_INTRO_SEEN_KEY, "1")`.

- [ ] **Step 3: Run full test suite, ESLint, and production static export verification**

Run:
1. `node --test app/version-3/lib/v3-boot-preloader.test.mjs app/version-3/components/case-detail/showcase-media-math.test.mjs`
2. `npx eslint app/layout.tsx app/version-3/layout.tsx app/version-3/page.tsx app/version-3/components/v3-boot-gate.tsx app/version-3/components/v3-intro.tsx app/version-3/lib/v3-boot-preloader.ts`
3. `npm run build`
4. Verify `out/version-3.html` contains `id="v3-boot-gate"` and `v3-intro-pending`.

Expected: All unit tests pass, `0` lint warnings/errors, `13/13` static pages exported cleanly, and `out/version-3.html` includes the pre-paint boot gate and synchronous script.

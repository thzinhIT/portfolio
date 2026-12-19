# Interactive Signature Sound Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add procedural Web Audio crystalline brush chimes, velocity-reactive airy whoosh, click/tap shockwave chord bursts, and a scroll-formation settle cue to the bottom **THANH VINH.** pixel-particle signature in Version 3.

**Architecture:** Extract all pure pitch mapping, velocity scaling, input sanitization, and rate-limiting into a dependency-free controller (`app/version-3/components/signature-sound.ts`). Add three bounded one-shot synthesis methods (`playParticleGrain`, `playParticleBurst`, `playParticleSettle`) to the shared `SoundEngine` (`app/version-2/components/audio-engine.ts`) so all audio reuses the global compressor, stereo reverb, and HUD Sound on/off toggle. Wire brush, click/tap shockwave, settle, and visibility/unmount lifecycle hooks into `V3ContactSignature` (`app/version-3/components/v3-contact-signature.tsx`).

**Tech Stack:** Next.js 16 (`output: "export"`), React 19, TypeScript (strict), GSAP + ScrollTrigger, Web Audio API, Canvas 2D, Node 24 built-in test runner (`node --test`).

**Spec:** `docs/superpowers/specs/2026-12-19-signature-interaction-sound-design.md`

## Global Constraints

- Strictly obey `soundEngine.isEnabled()` (never auto-unmute on hover/click/scroll).
- Zero new runtime or dev dependencies in `package.json`.
- 100% procedural Web Audio API synthesis (no external audio files).
- Harmonic scale fixed to A-minor9 crystalline set: `[440.0, 493.88, 523.25, 659.25, 783.99, 880.0, 987.77, 1046.5, 1318.51]` Hz.
- Respect `prefers-reduced-motion: reduce` for visual animations (no physics canvas or GSAP character pulse under reduced motion).
- Silence/reset immediately on pointer leave, `document.hidden`, or component unmount; all Web Audio nodes are one-shot with bounded stop times (<= 0.9s).
- Keep `.sig-name` as a `<p>` element without `role="button"` or `data-figma-frame` so `FigmaHoverOverlay` does not snap a bounding box over the particle canvas.
- Must pass `node --test`, `npx tsc --noEmit`, and `npm run lint`.

## Review Focus

- **Rapid circular mouse sweep or sub-pixel stationary jitter:** stationary/tiny pointer motion (`pointerSpeedPx < 1.5` or `displacedCount <= 0`) must emit nothing, and fast circular sweeps must stay dynamically throttled (`55ms..130ms`) with clamped intensity (`0..1`) so nodes never stack or clip. (Pinned in Task 1 tests.)
- **Out-of-bounds, zero-width, `NaN`, or `Infinity` coordinates/metrics:** edge hovers, mid-layout `rect.width === 0`, or invalid numeric inputs must safely clamp to `[0, 1]` and never pass `NaN`/non-finite frequencies to `AudioParam`. (Pinned in Task 1 & Task 2 tests.)
- **Scroll scrubbing back and forth around `progress = 0.985` or loading already settled:** `evaluateSettle` must fire only when transitioning from `wasForming: true` to `isSettled: true`, and enforce a `1500ms` cooldown against threshold jitter. (Pinned in Task 1 tests.)
- **Frantic multi-clicking / rapid double-tapping `.sig-name`:** `evaluateBurst` must enforce a `160ms` cooldown so sub-pulses and chords cannot stack into compressor pumping. (Pinned in Task 1 tests.)
- **Sound muted (`enabled = false`), tab backgrounded (`document.hidden`), or missing `AudioContext`:** must produce zero audio nodes, reset timing cleanly when hidden, and never throw in SSR or unsupported browsers. (Pinned in Task 1 & Task 2 tests.)

---

### Task 1: Pure Signature Audio Controller & Harmonic Mapping

**Files:**
- Create: `app/version-3/components/signature-sound.ts`
- Test: `app/version-3/components/signature-sound.test.mjs`

**Interfaces:**
- Consumes: none (pure TypeScript module, zero DOM/React/GSAP imports so `node --test` executes it directly).
- Produces (exported from `app/version-3/components/signature-sound.ts`):
  - `SIGNATURE_SCALE_HZ: readonly number[]`
  - `clamp01(value: number): number`
  - `normalizeX(clientX: number, rectLeft: number, rectWidth: number): number`
  - `pickScaleFrequency(normX: number): number`
  - `pickBurstChord(normX: number): readonly [number, number, number]`
  - `computeGrainIntervalMs(normSpeed: number): number`
  - `interface SignatureGrainParams { normX: number; frequencyHz: number; intensity: number; speed: number; withWhoosh: boolean }`
  - `interface SignatureBurstParams { normX: number; chordHz: readonly [number, number, number] }`
  - `class SignatureAudioController` with methods:
    - `evaluateBrush(input: { nowMs: number; normX: number; pointerSpeedPx: number; displacedCount: number; hidden?: boolean }): SignatureGrainParams | null`
    - `evaluateBurst(input: { nowMs: number; normX: number; hidden?: boolean }): SignatureBurstParams | null`
    - `evaluateSettle(input: { nowMs: number; wasForming: boolean; isSettled: boolean; hidden?: boolean }): boolean`
    - `reset(): void`

- [ ] **Step 1: Write the failing unit tests in `app/version-3/components/signature-sound.test.mjs`**

Create `app/version-3/components/signature-sound.test.mjs` (`.mjs` lets Node 24's native ESM + TypeScript strip-types import `./signature-sound.ts` directly without modifying `tsconfig.json` for `allowImportingTsExtensions`):

```js
import test from "node:test";
import assert from "node:assert/strict";
import {
  SIGNATURE_SCALE_HZ,
  SignatureAudioController,
  clamp01,
  computeGrainIntervalMs,
  normalizeX,
  pickBurstChord,
  pickScaleFrequency,
} from "./signature-sound.ts";

test("clamp01 clamps bounds and sanitizes NaN/Infinity", () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(Number.NaN), 0);
  assert.equal(clamp01(Number.POSITIVE_INFINITY), 0);
  assert.equal(clamp01(Number.NEGATIVE_INFINITY), 0);
});

test("normalizeX handles normal, out-of-bounds, zero-width, and NaN inputs", () => {
  assert.equal(normalizeX(100, 100, 400), 0);
  assert.equal(normalizeX(300, 100, 400), 0.5);
  assert.equal(normalizeX(600, 100, 400), 1);
  assert.equal(normalizeX(50, 100, 400), 0);
  assert.equal(normalizeX(200, 100, 0), 0.5);
  assert.equal(normalizeX(Number.NaN, 100, 400), 0.5);
});

test("pickScaleFrequency maps normX monotonically across A-minor9 scale", () => {
  assert.equal(pickScaleFrequency(0), SIGNATURE_SCALE_HZ[0]);
  assert.equal(pickScaleFrequency(1), SIGNATURE_SCALE_HZ[SIGNATURE_SCALE_HZ.length - 1]);
  assert.ok(pickScaleFrequency(0.8) > pickScaleFrequency(0.2));
  assert.equal(pickScaleFrequency(Number.NaN), SIGNATURE_SCALE_HZ[0]);
});

test("pickBurstChord returns 3 ascending in-scale frequencies anchored near normX", () => {
  const low = pickBurstChord(0);
  const high = pickBurstChord(1);
  assert.equal(low.length, 3);
  assert.ok(low[0] < low[1] && low[1] < low[2]);
  assert.ok(high[0] < high[1] && high[1] < high[2]);
  assert.ok(high[0] > low[0]);
});

test("computeGrainIntervalMs interpolates from 130ms slow to 55ms fast", () => {
  assert.equal(computeGrainIntervalMs(0), 130);
  assert.equal(computeGrainIntervalMs(1), 55);
  assert.equal(computeGrainIntervalMs(0.5), 92.5);
});

test("evaluateBrush ignores stationary jitter, zero displaced particles, and hidden tab", () => {
  const ctrl = new SignatureAudioController();
  assert.equal(
    ctrl.evaluateBrush({ nowMs: 1000, normX: 0.5, pointerSpeedPx: 1.0, displacedCount: 20 }),
    null
  );
  assert.equal(
    ctrl.evaluateBrush({ nowMs: 1100, normX: 0.5, pointerSpeedPx: 12, displacedCount: 0 }),
    null
  );
  assert.equal(
    ctrl.evaluateBrush({ nowMs: 1200, normX: 0.5, pointerSpeedPx: 12, displacedCount: 20, hidden: true }),
    null
  );
});

test("evaluateBrush enforces dynamic throttle interval and enables whoosh above speed 0.35", () => {
  const ctrl = new SignatureAudioController();
  const slow = ctrl.evaluateBrush({ nowMs: 1000, normX: 0.2, pointerSpeedPx: 4, displacedCount: 25 });
  assert.ok(slow !== null);
  assert.equal(slow.withWhoosh, false);
  assert.ok(slow.intensity > 0 && slow.intensity <= 1);

  // Blocked within dynamic interval
  const blocked = ctrl.evaluateBrush({ nowMs: 1030, normX: 0.5, pointerSpeedPx: 30, displacedCount: 80 });
  assert.equal(blocked, null);

  // Allowed after >= 55ms at high speed with whoosh enabled
  const fast = ctrl.evaluateBrush({ nowMs: 1060, normX: 0.9, pointerSpeedPx: 30, displacedCount: 120 });
  assert.ok(fast !== null);
  assert.equal(fast.withWhoosh, true);
  assert.ok(fast.frequencyHz > slow.frequencyHz);
});

test("evaluateBurst enforces 160ms cooldown and hidden guard", () => {
  const ctrl = new SignatureAudioController();
  assert.equal(ctrl.evaluateBurst({ nowMs: 1000, normX: 0.5, hidden: true }), null);

  const first = ctrl.evaluateBurst({ nowMs: 1000, normX: 0.3 });
  assert.ok(first !== null);
  assert.equal(first.chordHz.length, 3);

  assert.equal(ctrl.evaluateBurst({ nowMs: 1100, normX: 0.6 }), null);
  assert.ok(ctrl.evaluateBurst({ nowMs: 1165, normX: 0.6 }) !== null);
});

test("evaluateSettle fires only on forming->settled transition with 1500ms cooldown", () => {
  const ctrl = new SignatureAudioController();
  assert.equal(ctrl.evaluateSettle({ nowMs: 1000, wasForming: false, isSettled: true }), false);
  assert.equal(ctrl.evaluateSettle({ nowMs: 1000, wasForming: true, isSettled: false }), false);
  assert.equal(ctrl.evaluateSettle({ nowMs: 1000, wasForming: true, isSettled: true, hidden: true }), false);
  assert.equal(ctrl.evaluateSettle({ nowMs: 1000, wasForming: true, isSettled: true }), true);
  assert.equal(ctrl.evaluateSettle({ nowMs: 2000, wasForming: true, isSettled: true }), false);
  assert.equal(ctrl.evaluateSettle({ nowMs: 2600, wasForming: true, isSettled: true }), true);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test app/version-3/components/signature-sound.test.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `./signature-sound.ts`).

- [ ] **Step 3: Implement `app/version-3/components/signature-sound.ts`**

Implement the exact exports specified in the Interfaces block:
- `SIGNATURE_SCALE_HZ = [440.0, 493.88, 523.25, 659.25, 783.99, 880.0, 987.77, 1046.5, 1318.51] as const`.
- `clamp01(value)`: returns `0` if `!Number.isFinite(value)`, otherwise clamps to `[0, 1]`.
- `normalizeX(clientX, rectLeft, rectWidth)`: if `!Number.isFinite(clientX) || !Number.isFinite(rectLeft) || !Number.isFinite(rectWidth) || rectWidth <= 0`, returns `0.5`; else `clamp01((clientX - rectLeft) / rectWidth)`.
- `pickScaleFrequency(normX)`: maps `clamp01(normX)` to index `Math.round(clamped * (SIGNATURE_SCALE_HZ.length - 1))`.
- `pickBurstChord(normX)`: picks root index `Math.min(SIGNATURE_SCALE_HZ.length - 3, Math.floor(clamp01(normX) * (SIGNATURE_SCALE_HZ.length - 2)))` and returns `[scale[root], scale[root + 1], scale[root + 2]] as const`.
- `computeGrainIntervalMs(normSpeed)`: returns `130 - clamp01(normSpeed) * 75` (`130ms` slow -> `55ms` fast).
- `SignatureAudioController`:
  - `evaluateBrush`: if `hidden` -> calls `reset()` and returns `null`; requires `Number.isFinite(nowMs)`, `pointerSpeedPx >= 1.5`, `displacedCount > 0`. Computes `speed = clamp01(pointerSpeedPx / 28)`, `energy = clamp01(displacedCount / 90)`, `intensity = clamp01(0.25 + speed * 0.45 + energy * 0.3)`. Enforces `nowMs - lastGrainMs >= computeGrainIntervalMs(speed)` (with `lastGrainMs` initialized to `-Infinity`). Sets `withWhoosh = speed > 0.35`. Updates `lastGrainMs = nowMs` and returns `SignatureGrainParams`.
  - `evaluateBurst`: if `hidden` or `!Number.isFinite(nowMs)` or `nowMs - lastBurstMs < 160` -> returns `null`; updates `lastBurstMs = nowMs` and returns `{ normX: clamp01(normX), chordHz: pickBurstChord(normX) }`.
  - `evaluateSettle`: if `hidden` or `!wasForming` or `!isSettled` or `!Number.isFinite(nowMs)` or `nowMs - lastSettleMs < 1500` -> returns `false`; updates `lastSettleMs = nowMs` and returns `true`.
  - `reset()`: resets `lastGrainMs = -Infinity` (keeps burst/settle cooldowns intact so pointerleave cannot bypass click/settle cooldowns).

- [ ] **Step 4: Run unit tests and typecheck to verify Task 1 passes**

Run: `node --test app/version-3/components/signature-sound.test.mjs`
Expected: PASS (all 7 tests pass).

Run: `npx tsc --noEmit`
Expected: Exit code 0 with zero TypeScript errors.

---

### Task 2: Procedural Particle Synthesis Methods on `SoundEngine`

**Files:**
- Modify: `app/version-2/components/audio-engine.ts`
- Test: `app/version-2/components/audio-engine.test.mjs`

**Interfaces:**
- Consumes: existing `SoundEngine` internals (`ensureContext`, `masterGain`, `reverbNode`, `enabled`).
- Produces (new public methods on `SoundEngine` / `soundEngine`):
  - `playParticleGrain(params: { frequencyHz: number; intensity: number; speed: number; withWhoosh?: boolean }): void`
  - `playParticleBurst(chordHz: readonly [number, number, number]): void`
  - `playParticleSettle(): void`

- [ ] **Step 1: Write the failing unit tests in `app/version-2/components/audio-engine.test.mjs`**

Create `app/version-2/components/audio-engine.test.mjs` importing `{ soundEngine } from "./audio-engine.ts"`, injecting a minimal mock `AudioContext` on `globalThis.window` (recording created oscillators, buffer sources, stop times, and gain peaks), and verifying:
1. When `soundEngine.isEnabled()` is `false`, calling `playParticleGrain`, `playParticleBurst`, and `playParticleSettle` creates `0` oscillators and `0` buffer sources.
2. When `soundEngine` is enabled:
   - `playParticleGrain({ frequencyHz: 659.25, intensity: 0.7, speed: 0.8, withWhoosh: true })` creates crystalline sine/overtone oscillators + 1 noise buffer source, all with finite frequencies and `stopTime - currentTime <= 0.9`.
   - `playParticleGrain({ frequencyHz: Number.NaN, intensity: 99, speed: -5, withWhoosh: false })` safely clamps/sanitizes and does not throw or pass non-finite values to `setValueAtTime`.
   - `playParticleBurst([440, 493.88, 523.25])` creates a soft sub-pulse + 3 staggered shimmer oscillators with bounded stop times `<= 0.9s`.
   - `playParticleSettle()` creates a short crystalline 2-note settle chime with bounded stop times `<= 0.9s`.
3. Cleanly restores `globalThis.window` and disables `soundEngine` in `afterEach`.

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test app/version-2/components/audio-engine.test.mjs`
Expected: FAIL (`playParticleGrain is not a function`).

- [ ] **Step 3: Implement `playParticleGrain`, `playParticleBurst`, and `playParticleSettle` in `app/version-2/components/audio-engine.ts`**

Add the three methods on `SoundEngine`:
- `playParticleGrain({ frequencyHz, intensity, speed, withWhoosh = false })`:
  - Guard `if (!this.enabled) return;` and `const ctx = this.ensureContext(); if (!ctx || !this.masterGain) return;`.
  - Sanitize: `baseFreq = Number.isFinite(frequencyHz) && frequencyHz >= 80 && frequencyHz <= 4000 ? frequencyHz : 523.25`, `int = Number.isFinite(intensity) ? Math.min(1, Math.max(0.05, intensity)) : 0.4`, `spd = Number.isFinite(speed) ? Math.min(1, Math.max(0, speed)) : 0.3`.
  - Primary crystalline grain: `sine` oscillator at `baseFreq` with tiny organic pitch drift (`* 1.008` over `0.13s`), peak gain `0.032 + int * 0.045`, fast soft attack (`0.008s`), exponential decay to `0.0001` at `now + 0.14 + int * 0.08`, connected to `masterGain` and `reverbNode`.
  - Harmonic sparkle overtone: `triangle` oscillator at `baseFreq * 1.5` (fifth harmonic), peak gain `0.012 + int * 0.018`, decay `0.09s`, connected to `masterGain` and `reverbNode`.
  - Optional airy whoosh (`if (withWhoosh)`): short filtered noise burst (`0.095s` mono buffer -> bandpass filter sweeping `900 + spd * 1400 Hz` down to `420 + spd * 600 Hz`, `Q = 1.8`, peak gain `0.018 + spd * 0.032`) connected to `masterGain` and `reverbNode`.
- `playParticleBurst(chordHz)`:
  - Guard `if (!this.enabled) return;` and `ctx`/`masterGain`.
  - Warm tactile sub-pulse: `sine` sweeping `135 -> 58 Hz` over `0.16s`, peak gain `0.12`, dry into `masterGain`.
  - 3-note staggered A-minor9 shimmer: for each valid finite frequency in `chordHz` (fallback `523.25`), stagger start by `idx * 0.032s`, `sine` (idx 0) / `triangle` (idx > 0) with gentle attack `0.012s`, exponential decay to `0.0001` over `0.48s` (total stop <= `0.62s`), peak gain `0.068 - idx * 0.01`, routed to `masterGain` and `reverbNode`.
- `playParticleSettle()`:
  - Guard `if (!this.enabled) return;` and `ctx`/`masterGain`.
  - Quiet 2-note crystalline lock (`659.25 Hz` E5 then `987.77 Hz` B5 at `+0.055s`), `sine` wave, peak gain `0.048` / `0.036`, decay `0.36s` (total stop <= `0.48s`), routed to `masterGain` and `reverbNode`.

- [ ] **Step 4: Run unit tests and typecheck to verify Task 2 passes**

Run: `node --test app/version-2/components/audio-engine.test.mjs`
Expected: PASS (all tests pass).

Run: `npx tsc --noEmit`
Expected: Exit code 0.

---

### Task 3: Wire Interactive Sound & Click/Tap Shockwave into `V3ContactSignature`

**Files:**
- Modify: `app/version-3/components/v3-contact-signature.tsx`
- Modify: `app/version-3/v3.css`

**Interfaces:**
- Consumes:
  - `SignatureAudioController`, `normalizeX` from `./signature-sound`
  - `soundEngine.playParticleGrain`, `soundEngine.playParticleBurst`, `soundEngine.playParticleSettle` from `@/app/version-2/components/audio-engine`
- Produces: interactive hover/brush sound, click/tap radial shockwave + chord burst (desktop & mobile), scroll-formation settle chime, and pointer cursor polish on `.sig-name`.

- [ ] **Step 1: Wire `SignatureAudioController` and universal click/tap + visibility lifecycle in `app/version-3/components/v3-contact-signature.tsx`**

Inside Effect #5 (`Giant Interactive Pixel-Particle Signature`):
1. Instantiate `const sigAudio = new SignatureAudioController();` once per effect run.
2. Add a `visibilitychange` listener (`if (document.hidden) sigAudio.reset();`) cleaned up in every return path.
3. Add a click/tap handler on `nameEl` that works on **all** devices (both desktop fine-pointer and mobile/touch, plus reduced-motion):
   - Computes `normX = normalizeX(e.clientX, rect.left, rect.width)`.
   - Calls `const burst = sigAudio.evaluateBurst({ nowMs: performance.now(), normX, hidden: document.hidden });`.
   - If `burst`: calls `soundEngine.playParticleBurst(burst.chordHz)`.
   - On desktop particle mode (`finePointer && !reduced`): also triggers a radial outward shockwave impulse (`applyShockwave(e.clientX, e.clientY)`): ensures physics is active (`startPhysics()`), then for each particle within `shockRad = Math.max(140, lastFs * 0.95)` of `(e.clientX - leftOff, e.clientY - topOff)`, adds outward velocity `(dx / dist) * (1 - dist / shockRad) * 14` (and a small random jitter if `dist < 0.01`).
   - On touch / non-fine-pointer (`!finePointer && !reduced`): plays a subtle GSAP wave pulse on `chars` (`gsap.fromTo(chars, { scale: 1, opacity: 1 }, { scale: 1.07, opacity: 0.72, duration: 0.16, yoyo: true, repeat: 1, ease: "power2.out", stagger: { amount: 0.18, from: "center" }, overwrite: "auto" })`).
4. Inside `renderForm(progress, force)`:
   - Capture `const wasForming = forming;` before clearing `forming = false` when `progress >= 0.985`.
   - If `sigAudio.evaluateSettle({ nowMs: performance.now(), wasForming, isSettled: true, hidden: document.hidden })`, call `soundEngine.playParticleSettle()`.
5. Inside `stepPhysics()`:
   - Track `let interacted = 0;` inside the particle loop whenever `active && d2 < rad2 && d2 > 0.01` (counting particles actively pushed by the cursor this frame).
   - After the loop, if `active && interacted > 0`:
     - Compute `const pointerSpeedPx = Math.hypot(velX, velY);`
     - Compute `const normX = normalizeX(ptrX, rect.left, rect.width);`
     - Call `const grain = sigAudio.evaluateBrush({ nowMs: performance.now(), normX, pointerSpeedPx, displacedCount: interacted, hidden: document.hidden });`
     - If `grain`, call `soundEngine.playParticleGrain(grain)`.
6. In `onLeave`: call `sigAudio.reset();` alongside `pointerInside = false;`.
7. Ensure all event listeners (`click`, `visibilitychange`, `pointerenter`, `pointermove`, `pointerleave`, `resize`) are cleanly removed on unmount in every branch (reduced motion, `!finePointer`, and `finePointer`).

- [ ] **Step 2: Add interactive pointer cue to `.sig-name` in `app/version-3/v3.css`**

In `app/version-3/v3.css`, add `cursor: pointer;` and `-webkit-tap-highlight-color: transparent;` inside `.sig-name` so desktop and mobile users see subtle tactile affordance without triggering `FigmaHoverOverlay`.

- [ ] **Step 3: Run full verification suite (tests, typecheck, lint, production build)**

Run: `node --test app/version-3/components/signature-sound.test.mjs app/version-2/components/audio-engine.test.mjs`
Expected: All tests PASS.

Run: `npx tsc --noEmit`
Expected: Exit code 0.

Run: `npm run lint`
Expected: Exit code 0 with zero errors.

Run: `npm run build`
Expected: Next.js static export build succeeds cleanly with exit code 0.

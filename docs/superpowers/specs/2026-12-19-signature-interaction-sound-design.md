# Interactive Sound Design for "THANH VINH." Particle Signature

**Date:** 2026-12-19
**Scope:** Version 3 bottom signature lockup (`app/version-3/components/v3-contact-signature.tsx`) and shared Web Audio synthesizer (`app/version-2/components/audio-engine.ts`)
**Size:** Small change

## Intent & Why

Transform the giant dotted **THANH VINH.** particle signature at the bottom of the portfolio from a purely visual canvas effect into a tactile audiovisual centerpiece. Sweeping the cursor across the pixel dots, clicking/tapping the name, or watching the dots assemble on scroll should produce subtle, musical feedback that reinforces the physical feel of scattering and re-forming particles.

## Goals, Non-Goals & Anti-Goals

### Goals
- **Hover / Brush Grain Chimes + Soft Whoosh:** Sweeping across the dotted letters emits soft, crystalline granular chimes whose pitch rises naturally left-to-right across **THANH VINH.** in harmony with the site's A-minor9 ambient bed, layered with a quiet velocity-mapped airy whoosh on faster sweeps.
- **Click / Tap Shockwave + Resonant Burst:** Clicking on desktop applies an outward radial physics impulse to nearby particles (scattering and springing back) paired with a warm resonant harmonic chord. Tapping on mobile/touch (where the desktop particle canvas is inactive) triggers a subtle character pulse and the same resonant chord.
- **Scroll-Formation Settle Cue:** When scroll-driven particle assembly finishes locking into the settled letters, play a gentle one-shot crystalline settle chime.
- **Global Audio & Accessibility Compliance:** Strictly honor the HUD **Sound on / Sound off** toggle (`soundEngine.isEnabled()`), respect `prefers-reduced-motion: reduce`, and stop emitting on pointer leave, tab hide (`visibilitychange`), or unmount.

### Non-Goals
- No external `.mp3`/`.wav` audio assets — keep 100% procedural Web Audio API synthesis.
- No new mute buttons, tooltips, or visual chrome around the signature.
- Do not force-enable or auto-unmute `soundEngine` when the user has Sound off.

### Anti-Goals
- Audio clipping, harsh digital buzzing, or chaotic note spam during rapid mouse movement or repeated clicks.
- Leaked Web Audio oscillators or continuous sound lingering after the pointer leaves or the tab is backgrounded.

## Constraints
- Next.js 16 static export (`output: "export"`), React 19, TypeScript strict mode, Tailwind CSS v4.
- Zero new runtime dependencies (`package.json` stays unchanged).
- Must pass `npx tsc --noEmit`, `npm run lint`, and unit tests via Node 24's built-in `node --test`.

## Approaches Considered

1. **Extend existing `SoundEngine` + pure particle-audio mapper (Chosen):** Add dedicated procedural particle sound methods (`playParticleGrain`, `playParticleBurst`, `playParticleSettle`) to `app/version-2/components/audio-engine.ts`, extract pure pitch/velocity/rate-limit logic into a small helper module (`app/version-3/components/signature-sound.ts`), and wire it into `V3ContactSignature`.
   - *Trade-offs:* Reuses the shared `AudioContext`, master `DynamicsCompressorNode`, stereo `ConvolverNode` reverb, and global `enabled` state cleanly with minimal duplication; slightly grows `audio-engine.ts` (~120 lines) while staying cohesive.
2. **Dedicated standalone `AudioContext` inside `V3ContactSignature` (Rejected):** Duplicates audio graph/reverb setup, risks desyncing from the HUD Sound toggle, and consumes an extra browser `AudioContext`.
3. **Pre-recorded audio sprites in `public/` (Rejected):** Adds asset weight and network fetches, cannot continuously map X-position and brush velocity smoothly, and breaks the 100% procedural audio architecture.

## Approved Design Details

- **Harmonic Scale:** A-minor9 crystalline scale matching the existing ambient pad (`A2, E3, B3, C4`):
  `[440.0, 493.88, 523.25, 659.25, 783.99, 880.0, 987.77, 1046.5, 1318.51]` Hz mapped across horizontal normalized position `normX ∈ [0, 1]`.
- **Brush Grain (`playParticleGrain`):**
  - Driven by pointer velocity and displaced-particle energy in `stepPhysics` only while pointer is actively inside the signature bounds and `document.hidden` is false.
  - Rate-limited dynamically (`130ms` when slow down to `55ms` when fast) and intensity-clamped (`0..1`) so continuous sweeping remains lush and never clips.
  - Combines a short sine + soft octave/fifth overtone ping routed to master + reverb, plus a subtle bandpass-filtered air whoosh when normalized speed exceeds `0.35`.
- **Click / Tap Shockwave (`playParticleBurst` + radial impulse):**
  - Desktop click on `.sig-name` triggers a radial velocity impulse (`radius = max(140, fontSize * 0.95)`) outward from the click point and plays a soft sub-pulse + 3-note staggered shimmer triad anchored near `normX`.
  - Mobile/touch tap on `.sig-name` plays the same `playParticleBurst(normX)` and (unless reduced motion is enabled) runs a subtle GSAP scale/opacity ripple across `.sg-ch` spans.
  - Cooldown-guarded (`160ms`) against rapid click spamming.
- **Formation Settle (`playParticleSettle`):**
  - Fires once when `forming` transitions `true -> false` upon reaching `progress >= 0.985`, with a `1500ms` cooldown so scrolling back and forth across the threshold cannot spam it.
- **Cursor & Accessibility:** Add `cursor: pointer` / subtle interactive cue on `.sig-name` (keeping `aria-label` intact and no intrusive UI overlays) and ensure keyboard/reduced-motion users don't get stuck with broken state.

## Left to the Builder
- Exact gain envelopes, filter Q values, and detune ratios tuned within the existing `SoundEngine` compressor headroom.
- Exact GSAP ripple timing for mobile/touch character feedback.

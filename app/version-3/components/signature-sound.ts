/**
 * Pure harmonic pitch mapping, velocity scaling, input sanitization, and
 * rate-limiting controller for the Version 3 particle signature sound effects.
 */

export const SIGNATURE_SCALE_HZ = [
  440.0,
  493.88,
  523.25,
  659.25,
  783.99,
  880.0,
  987.77,
  1046.5,
  1318.51,
] as const;

const MIN_BRUSH_SPEED_PX = 1.5;
const MAX_BRUSH_SPEED_PX = 28;
const MAX_ENERGY_PARTICLES = 90;
const WHOOSH_SPEED_THRESHOLD = 0.35;
const SLOW_GRAIN_INTERVAL_MS = 130;
const FAST_GRAIN_INTERVAL_MS = 55;
const BURST_COOLDOWN_MS = 160;
const SETTLE_COOLDOWN_MS = 1500;

export interface SignatureGrainParams {
  normX: number;
  frequencyHz: number;
  intensity: number;
  speed: number;
  withWhoosh: boolean;
}

export interface SignatureBurstParams {
  normX: number;
  chordHz: readonly [number, number, number];
}

export interface BrushEvaluationInput {
  nowMs: number;
  normX: number;
  pointerSpeedPx: number;
  displacedCount: number;
  hidden?: boolean;
}

export interface BurstEvaluationInput {
  nowMs: number;
  normX: number;
  hidden?: boolean;
}

export interface SettleEvaluationInput {
  nowMs: number;
  wasForming: boolean;
  isSettled: boolean;
  hidden?: boolean;
}

/**
 * Clamps a numeric value to `[0, 1]`, returning `0` for non-finite inputs.
 */
export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/**
 * Normalizes a horizontal pointer coordinate into `[0, 1]` relative to a rect,
 * falling back to `0.5` when inputs are non-finite or width is non-positive.
 */
export function normalizeX(clientX: number, rectLeft: number, rectWidth: number): number {
  if (
    !Number.isFinite(clientX) ||
    !Number.isFinite(rectLeft) ||
    !Number.isFinite(rectWidth) ||
    rectWidth <= 0
  ) {
    return 0.5;
  }
  return clamp01((clientX - rectLeft) / rectWidth);
}

/**
 * Maps a normalized horizontal position onto the A-minor9 crystalline scale.
 */
export function pickScaleFrequency(normX: number): number {
  const index = Math.round(clamp01(normX) * (SIGNATURE_SCALE_HZ.length - 1));
  return SIGNATURE_SCALE_HZ[index];
}

/**
 * Selects a 3-note ascending in-scale chord anchored near the normalized X position.
 */
export function pickBurstChord(normX: number): readonly [number, number, number] {
  const maxRoot = SIGNATURE_SCALE_HZ.length - 3;
  const root = Math.min(maxRoot, Math.floor(clamp01(normX) * (SIGNATURE_SCALE_HZ.length - 2)));
  return [
    SIGNATURE_SCALE_HZ[root],
    SIGNATURE_SCALE_HZ[root + 1],
    SIGNATURE_SCALE_HZ[root + 2],
  ] as const;
}

/**
 * Interpolates brush grain cooldown from 130ms (slow) down to 55ms (fast).
 */
export function computeGrainIntervalMs(normSpeed: number): number {
  return SLOW_GRAIN_INTERVAL_MS - clamp01(normSpeed) * (SLOW_GRAIN_INTERVAL_MS - FAST_GRAIN_INTERVAL_MS);
}

/**
 * Stateful rate-limiter and parameter mapper for particle signature audio events.
 */
export class SignatureAudioController {
  private lastGrainMs = Number.NEGATIVE_INFINITY;
  private lastBurstMs = Number.NEGATIVE_INFINITY;
  private lastSettleMs = Number.NEGATIVE_INFINITY;

  /**
   * Evaluates a pointer brush frame and returns grain synthesis parameters if
   * motion, displaced particle count, visibility, and dynamic throttling allow it.
   */
  evaluateBrush(input: BrushEvaluationInput): SignatureGrainParams | null {
    if (input.hidden) {
      this.reset();
      return null;
    }

    if (
      !Number.isFinite(input.nowMs) ||
      !Number.isFinite(input.pointerSpeedPx) ||
      !Number.isFinite(input.displacedCount) ||
      input.pointerSpeedPx < MIN_BRUSH_SPEED_PX ||
      input.displacedCount <= 0
    ) {
      return null;
    }

    const speed = clamp01(input.pointerSpeedPx / MAX_BRUSH_SPEED_PX);
    if (input.nowMs - this.lastGrainMs < computeGrainIntervalMs(speed)) {
      return null;
    }

    const normX = clamp01(input.normX);
    const energy = clamp01(input.displacedCount / MAX_ENERGY_PARTICLES);
    const intensity = clamp01(0.25 + speed * 0.45 + energy * 0.3);

    this.lastGrainMs = input.nowMs;
    return {
      normX,
      frequencyHz: pickScaleFrequency(normX),
      intensity,
      speed,
      withWhoosh: speed > WHOOSH_SPEED_THRESHOLD,
    };
  }

  /**
   * Evaluates a click/tap shockwave trigger and returns chord parameters if
   * visibility and the 160ms cooldown allow it.
   */
  evaluateBurst(input: BurstEvaluationInput): SignatureBurstParams | null {
    if (input.hidden || !Number.isFinite(input.nowMs)) {
      return null;
    }

    if (input.nowMs - this.lastBurstMs < BURST_COOLDOWN_MS) {
      return null;
    }

    const normX = clamp01(input.normX);
    this.lastBurstMs = input.nowMs;
    return {
      normX,
      chordHz: pickBurstChord(normX),
    };
  }

  /**
   * Evaluates whether a scroll-formation transition from forming to settled
   * should play the settle chime, respecting the 1500ms cooldown.
   */
  evaluateSettle(input: SettleEvaluationInput): boolean {
    if (
      input.hidden ||
      !input.wasForming ||
      !input.isSettled ||
      !Number.isFinite(input.nowMs)
    ) {
      return false;
    }

    if (input.nowMs - this.lastSettleMs < SETTLE_COOLDOWN_MS) {
      return false;
    }

    this.lastSettleMs = input.nowMs;
    return true;
  }

  /**
   * Clears continuous brush throttling without bypassing burst or settle cooldowns.
   */
  reset(): void {
    this.lastGrainMs = Number.NEGATIVE_INFINITY;
  }
}

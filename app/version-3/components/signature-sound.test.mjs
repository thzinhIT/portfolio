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
  for (const freq of [...low, ...high]) {
    assert.ok(SIGNATURE_SCALE_HZ.includes(freq));
  }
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

test("reset clears brush throttle without bypassing burst or settle cooldowns", () => {
  const ctrl = new SignatureAudioController();
  assert.ok(ctrl.evaluateBrush({ nowMs: 1000, normX: 0.4, pointerSpeedPx: 10, displacedCount: 15 }) !== null);
  assert.ok(ctrl.evaluateBurst({ nowMs: 1000, normX: 0.4 }) !== null);
  assert.equal(ctrl.evaluateSettle({ nowMs: 1000, wasForming: true, isSettled: true }), true);

  ctrl.reset();

  assert.ok(ctrl.evaluateBrush({ nowMs: 1010, normX: 0.4, pointerSpeedPx: 10, displacedCount: 15 }) !== null);
  assert.equal(ctrl.evaluateBurst({ nowMs: 1050, normX: 0.4 }), null);
  assert.equal(ctrl.evaluateSettle({ nowMs: 1500, wasForming: true, isSettled: true }), false);
});

test("controller rejects non-finite timestamps and negative counts/speeds", () => {
  const ctrl = new SignatureAudioController();
  assert.equal(
    ctrl.evaluateBrush({ nowMs: Number.NaN, normX: 0.5, pointerSpeedPx: 10, displacedCount: 10 }),
    null
  );
  assert.equal(
    ctrl.evaluateBrush({ nowMs: 1000, normX: 0.5, pointerSpeedPx: -10, displacedCount: 10 }),
    null
  );
  assert.equal(
    ctrl.evaluateBrush({ nowMs: 1000, normX: 0.5, pointerSpeedPx: 10, displacedCount: -5 }),
    null
  );
  assert.equal(ctrl.evaluateBurst({ nowMs: Number.POSITIVE_INFINITY, normX: 0.5 }), null);
  assert.equal(ctrl.evaluateSettle({ nowMs: Number.NaN, wasForming: true, isSettled: true }), false);
});

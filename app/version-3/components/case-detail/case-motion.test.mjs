import test from "node:test";
import assert from "node:assert/strict";
import {
  clamp,
  clamp01,
  smoothstep,
  easeInOutCubic,
  computeStickyProgressFromRect,
  computeViewportProgressFromRect,
  hyperbolicPull,
  gaussianFalloff,
  wcagContrastRatio,
  formatCounterValue,
} from "./case-motion.ts";

test("clamp and clamp01 handle finite, out-of-range, and non-finite values", () => {
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(42, 0, 10), 10);
  assert.equal(clamp(Number.NaN, 2, 10), 2);
  assert.equal(clamp(Number.POSITIVE_INFINITY, 1, 5), 1);

  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0.45), 0.45);
  assert.equal(clamp01(1.5), 1);
  assert.equal(clamp01(Number.NaN), 0);
});

test("smoothstep and easeInOutCubic produce smooth bounded curves and safe edge cases", () => {
  assert.equal(smoothstep(0, 1, -1), 0);
  assert.equal(smoothstep(0, 1, 0), 0);
  assert.equal(smoothstep(0, 1, 0.5), 0.5);
  assert.equal(smoothstep(0, 1, 1), 1);
  assert.equal(smoothstep(0, 1, 2), 1);
  assert.equal(smoothstep(0.5, 0.5, 0.5), 1);
  assert.equal(smoothstep(0.5, 0.5, 0.2), 0);
  assert.equal(smoothstep(0, 1, Number.NaN), 0);

  assert.equal(easeInOutCubic(-0.2), 0);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.equal(easeInOutCubic(1.5), 1);
  assert.ok(easeInOutCubic(0.25) > 0 && easeInOutCubic(0.25) < 0.25);
});

test("computeStickyProgressFromRect handles overlay scroller, window scroller, and short viewports", () => {
  // Window scroll (containerTop = 0), element 2600px tall, viewport 1000px -> travel = 1600px
  assert.equal(computeStickyProgressFromRect(100, 0, 2600, 1000), 0);
  assert.equal(computeStickyProgressFromRect(0, 0, 2600, 1000), 0);
  assert.equal(computeStickyProgressFromRect(-800, 0, 2600, 1000), 0.5);
  assert.equal(computeStickyProgressFromRect(-1600, 0, 2600, 1000), 1);
  assert.equal(computeStickyProgressFromRect(-2400, 0, 2600, 1000), 1);

  // Overlay scroll container offset from viewport top (containerTop = 120)
  assert.equal(computeStickyProgressFromRect(120, 120, 2000, 1000), 0);
  assert.equal(computeStickyProgressFromRect(-380, 120, 2000, 1000), 0.5);
  assert.equal(computeStickyProgressFromRect(-880, 120, 2000, 1000), 1);

  // Zero-travel / short-screen guard: elHeight <= viewportHeight returns 1 cleanly
  assert.equal(computeStickyProgressFromRect(200, 0, 800, 1000), 1);
  assert.equal(computeStickyProgressFromRect(0, 0, 1000, 1000), 1);

  // Invalid inputs -> 0
  assert.equal(computeStickyProgressFromRect(Number.NaN, 0, 2000, 1000), 0);
  assert.equal(computeStickyProgressFromRect(0, 0, 2000, 0), 0);
});

test("computeViewportProgressFromRect tracks entry-to-exit across overlay and window scrollers", () => {
  // containerTop=0, viewportHeight=1000, rectHeight=500 -> span=1500
  assert.equal(computeViewportProgressFromRect(1000, 500, 0, 1000), 0);
  assert.equal(computeViewportProgressFromRect(250, 500, 0, 1000), 0.5);
  assert.equal(computeViewportProgressFromRect(-500, 500, 0, 1000), 1);

  // Overlay containerTop=80
  assert.equal(computeViewportProgressFromRect(1080, 500, 80, 1000), 0);
  assert.equal(computeViewportProgressFromRect(-420, 500, 80, 1000), 1);

  // Invalid inputs -> 0
  assert.equal(computeViewportProgressFromRect(0, 500, 0, -10), 0);
  assert.equal(computeViewportProgressFromRect(Number.NaN, 500, 0, 1000), 0);
});

test("hyperbolicPull approaches maxPull asymptotically and returns {0, 0} for zero/invalid vectors", () => {
  assert.deepEqual(hyperbolicPull(0, 0), { x: 0, y: 0 });
  assert.deepEqual(hyperbolicPull(Number.NaN, 10), { x: 0, y: 0 });
  assert.deepEqual(hyperbolicPull(10, 10, 0), { x: 0, y: 0 });

  const small = hyperbolicPull(30, 40, 120);
  assert.ok(small.x > 0 && small.y > 0);
  assert.ok(Math.hypot(small.x, small.y) < 50);

  const huge = hyperbolicPull(10000, 0, 120);
  assert.ok(huge.x > 119.9 && huge.x <= 120);
  assert.equal(huge.y, 0);
});

test("gaussianFalloff decays smoothly and guards negative or non-finite inputs", () => {
  assert.equal(gaussianFalloff(0), 1);
  assert.ok(Math.abs(gaussianFalloff(5200, 5200) - Math.exp(-1)) < 1e-12);
  assert.equal(gaussianFalloff(-5), 0);
  assert.equal(gaussianFalloff(100, 0), 0);
  assert.equal(gaussianFalloff(Number.NaN), 0);
});

test("wcagContrastRatio computes WCAG 2.1 ratio and grade and falls back safely on invalid hex", () => {
  const high = wcagContrastRatio("#040306", "#F6F4F1");
  assert.ok(high.ratio > 18);
  assert.equal(high.grade, "AAA");

  const blue = wcagContrastRatio("#2A4FFB", "#F6F4F1");
  assert.ok(blue.ratio > 4.5 && blue.ratio < 7);
  assert.equal(blue.grade, "AA");

  const shorthand = wcagContrastRatio("#000", "#fff");
  assert.equal(shorthand.ratio, 21);
  assert.equal(shorthand.grade, "AAA");

  const invalid = wcagContrastRatio("not-a-hex", "#F6F4F1");
  assert.deepEqual(invalid, { ratio: 1, grade: "Low" });
});

test("formatCounterValue interpolates numeric tokens while preserving prefix, suffix, decimals, and hyphenated tokens", () => {
  assert.equal(formatCounterValue("< 1.1s", 0), "< 0.0s");
  assert.equal(formatCounterValue("< 1.1s", 0.5), "< 0.6s");
  assert.equal(formatCounterValue("< 1.1s", 1), "< 1.1s");

  assert.equal(formatCounterValue("63+ Provinces", 0), "0+ Provinces");
  assert.equal(formatCounterValue("63+ Provinces", 0.5), "32+ Provinces");
  assert.equal(formatCounterValue("63+ Provinces", 1), "63+ Provinces");

  assert.equal(formatCounterValue("0ms", 0), "0ms");
  assert.equal(formatCounterValue("0ms", 1), "0ms");

  assert.equal(formatCounterValue("99.8%", 0.5), "49.9%");
  assert.equal(formatCounterValue("99.8%", 0.9995), "99.8%");

  assert.equal(formatCounterValue("2-WAY", 0), "2-WAY");
  assert.equal(formatCounterValue("2-WAY", 0.5), "2-WAY");
  assert.equal(formatCounterValue("Gemini Vision", 0.4), "Gemini Vision");
});

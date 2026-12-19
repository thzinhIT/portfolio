import test from "node:test";
import assert from "node:assert/strict";
import {
  ROADMAP_LANDSCAPE_POINTS,
  ROADMAP_PORTRAIT_POINTS,
  buildDomeTiles,
  buildHexPoints,
  buildRoadmapCurves,
  computeFidelityPercent,
  computeScrollSplitPos,
  isDomeTileVisible,
  sampleRoadmapProgress,
  wrapAngleDeltaDeg,
} from "./showcase-media-math.ts";

test("wrapAngleDeltaDeg wraps seam crossings to [-180, 180] and guards non-finite input", () => {
  assert.equal(wrapAngleDeltaDeg(0), 0);
  assert.equal(wrapAngleDeltaDeg(45), 45);
  assert.equal(wrapAngleDeltaDeg(-45), -45);
  assert.equal(wrapAngleDeltaDeg(350), -10);
  assert.equal(wrapAngleDeltaDeg(-350), 10);
  assert.equal(wrapAngleDeltaDeg(190), -170);
  assert.equal(wrapAngleDeltaDeg(-190), 170);
  assert.equal(wrapAngleDeltaDeg(180), 180);
  assert.equal(wrapAngleDeltaDeg(-180), 180);
  assert.equal(wrapAngleDeltaDeg(Number.NaN), 0);
  assert.equal(wrapAngleDeltaDeg(Number.POSITIVE_INFINITY), 0);
});

test("buildDomeTiles generates 9 latitude bands with valid asset indices and finite coordinates", () => {
  const tiles = buildDomeTiles(16, 1);
  assert.ok(tiles.length >= 120);
  const liteTiles = buildDomeTiles(16, 0.65);
  assert.equal(liteTiles.length, tiles.length);

  for (const tile of tiles) {
    assert.ok(Number.isFinite(tile.yawDeg));
    assert.ok(tile.pitchDeg >= -64 && tile.pitchDeg <= 64);
    assert.equal(tile.zPx, -1600);
    assert.ok(tile.assetIdx >= 0 && tile.assetIdx < 16);
  }
  assert.equal(liteTiles[0].zPx, -1040);

  // Frustum visibility wraps cleanly across 0 / 360 and ±180 boundaries
  assert.equal(isDomeTileVisible(0, 0, 0, 60), true);
  assert.equal(isDomeTileVisible(355, 0, 2, 60), true);
  assert.equal(isDomeTileVisible(180, 0, 0, 60), false);
  assert.equal(isDomeTileVisible(135, 64, 0, 60), false);
  assert.equal(isDomeTileVisible(Number.NaN, 0, 0, 60), false);
});

test("buildHexPoints and buildRoadmapCurves emit valid finite SVG geometry for landscape and portrait", () => {
  const hex = buildHexPoints(40);
  const pairs = hex.split(" ");
  assert.equal(pairs.length, 6);
  for (const pair of pairs) {
    const [x, y] = pair.split(",").map(Number);
    assert.ok(Number.isFinite(x) && Number.isFinite(y));
    assert.ok(Math.abs(Math.hypot(x, y) - 40) < 0.25);
  }

  assert.equal(ROADMAP_LANDSCAPE_POINTS.length, 6);
  assert.equal(ROADMAP_PORTRAIT_POINTS.length, 6);

  const landCurves = buildRoadmapCurves(ROADMAP_LANDSCAPE_POINTS, false);
  const portCurves = buildRoadmapCurves(ROADMAP_PORTRAIT_POINTS, true);
  assert.equal(landCurves.length, 5);
  assert.equal(portCurves.length, 5);
  for (const d of [...landCurves, ...portCurves]) {
    assert.ok(d.startsWith("M") && d.includes("C"));
    assert.ok(!d.includes("NaN"));
  }
});

test("sampleRoadmapProgress clamps out-of-range and NaN progress cleanly across all 6 milestones", () => {
  const start = sampleRoadmapProgress(0, ROADMAP_LANDSCAPE_POINTS, 521);
  assert.equal(start.progress, 0);
  assert.equal(start.percent, 0);
  assert.equal(start.countValue, 0);
  assert.equal(start.isDone, false);
  assert.deepEqual(start.dashProgresses, [0, 0, 0, 0, 0]);
  assert.deepEqual(start.openStates, [false, false, false, false, false, false]);

  const mid = sampleRoadmapProgress(0.46, ROADMAP_LANDSCAPE_POINTS, 521);
  assert.ok(Math.abs(mid.progress - 0.5) < 1e-6);
  assert.equal(mid.percent, 50);
  assert.equal(mid.countValue, 261);
  assert.equal(mid.openStates[0], true);
  assert.equal(mid.openStates[2], true);
  assert.equal(mid.openStates[5], false);
  assert.ok(Number.isFinite(mid.glowX) && Number.isFinite(mid.glowY));

  const end = sampleRoadmapProgress(1.5, ROADMAP_LANDSCAPE_POINTS, 521);
  assert.equal(end.progress, 1);
  assert.equal(end.percent, 100);
  assert.equal(end.countValue, 521);
  assert.equal(end.isDone, true);
  assert.deepEqual(end.dashProgresses, [1, 1, 1, 1, 1]);
  assert.deepEqual(end.openStates, [true, true, true, true, true, true]);
  assert.equal(end.glowX, ROADMAP_LANDSCAPE_POINTS[5].x);
  assert.equal(end.glowY, ROADMAP_LANDSCAPE_POINTS[5].y);

  const bad = sampleRoadmapProgress(Number.NaN, ROADMAP_LANDSCAPE_POINTS, 521);
  assert.equal(bad.progress, 0);
  assert.ok(Number.isFinite(bad.glowX) && Number.isFinite(bad.glowY));

  const empty = sampleRoadmapProgress(0.5, [], 521);
  assert.deepEqual(empty.dashProgresses, []);
  assert.deepEqual(empty.openStates, []);
  assert.equal(empty.glowX, 0);
  assert.equal(empty.glowY, 0);

  const single = sampleRoadmapProgress(0.5, [{ x: 120, y: 240 }], 521);
  assert.deepEqual(single.dashProgresses, []);
  assert.deepEqual(single.openStates, [true]);
  assert.equal(single.glowX, 120);
  assert.equal(single.glowY, 240);
});

test("computeFidelityPercent and computeScrollSplitPos bound slider values cleanly", () => {
  assert.equal(computeFidelityPercent(0.92), 8);
  assert.equal(computeFidelityPercent(0), 100);
  assert.equal(computeFidelityPercent(1), 0);
  assert.equal(computeFidelityPercent(-5), 100);
  assert.equal(computeFidelityPercent(5), 0);
  assert.equal(computeFidelityPercent(Number.NaN), 100);

  assert.equal(computeScrollSplitPos(0), 0.92);
  assert.equal(computeScrollSplitPos(1), 0.5);
  assert.ok(computeScrollSplitPos(0.5) > 0.65 && computeScrollSplitPos(0.5) < 0.76);
  assert.equal(computeScrollSplitPos(Number.NaN), 0.92);
});

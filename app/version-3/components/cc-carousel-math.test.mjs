import test from "node:test";
import assert from "node:assert/strict";
import {
  computeCylinderLayout,
  wrapCylinderAngle,
  findNearestPanel,
  computePanelVisuals,
  computeCenterDwellSpeed,
} from "./cc-carousel-math.ts";

test("computeCylinderLayout produces valid desktop, mobile, and hero layouts", () => {
  const desktop = computeCylinderLayout(1200, 600, 10, 0.5625, false);
  assert.equal(desktop.angles.length, 10);
  assert.ok(desktop.totalSpan > 0);
  assert.ok(desktop.cardW > 0 && desktop.cardH > 0);
  assert.ok(Math.abs(desktop.cardW - desktop.cardH * 0.5625) < 1e-9);
  assert.equal(desktop.centerY, 300);
  assert.equal(desktop.floorY, Math.round(300 + desktop.cardH * 0.5));
  assert.equal(desktop.perspective, Math.round(desktop.radius * 1.15));
  assert.ok(Math.abs(desktop.stepAngle - (desktop.cardW + desktop.gap) / desktop.radius) < 1e-12);
  assert.ok(Math.abs(desktop.totalSpan - 10 * desktop.stepAngle) < 1e-12);
  assert.equal(desktop.angles[0], 0);
  assert.ok(Math.abs(desktop.angles[3] - 3 * desktop.stepAngle) < 1e-12);

  const mobile = computeCylinderLayout(375, 340, 10, 0.5625, false);
  assert.equal(mobile.angles.length, 10);
  assert.ok(mobile.cardW < desktop.cardW);
  assert.ok(mobile.radius >= 120);
  assert.ok(mobile.totalSpan > 0);

  const hero = computeCylinderLayout(1280, 760, 10, 0.5625, true);
  assert.ok(hero.centerY < 760 / 2, "hero centerY shifts upward above bottom-left title overlay");
  assert.equal(hero.floorY, Math.round(hero.centerY + hero.cardH * 0.5));
});

test("computeCylinderLayout falls back safely on zero, negative, and NaN inputs", () => {
  const zero = computeCylinderLayout(0, 0, 0, 0, false);
  assert.equal(zero.angles.length, 1);
  assert.ok(Number.isFinite(zero.totalSpan) && zero.totalSpan > 0);
  assert.ok(Number.isFinite(zero.radius) && zero.radius >= 120);
  assert.ok(Number.isFinite(zero.cardW) && zero.cardW > 0);
  assert.ok(Number.isFinite(zero.cardH) && zero.cardH > 0);

  const invalid = computeCylinderLayout(Number.NaN, -100, Number.NaN, Number.NaN, true);
  assert.equal(invalid.angles.length, 10);
  assert.ok(Number.isFinite(invalid.totalSpan) && invalid.totalSpan > 0);
  assert.ok(Number.isFinite(invalid.perspective) && invalid.perspective > 0);
  assert.ok(Number.isFinite(invalid.centerY) && Number.isFinite(invalid.floorY));
});

test("wrapCylinderAngle wraps symmetrically and guards invalid inputs", () => {
  assert.equal(wrapCylinderAngle(Number.NaN, 10), 0);
  assert.equal(wrapCylinderAngle(5, 0), 0);
  assert.equal(wrapCylinderAngle(5, -2), 0);

  const span = Math.PI * 2;
  assert.ok(Math.abs(wrapCylinderAngle(0, span)) < 1e-12);
  assert.ok(Math.abs(wrapCylinderAngle(span, span)) < 1e-12);
  assert.ok(Math.abs(wrapCylinderAngle(span * 0.75, span) + span * 0.25) < 1e-12);
  assert.ok(Math.abs(wrapCylinderAngle(-span * 0.75, span) - span * 0.25) < 1e-12);
  assert.ok(Math.abs(wrapCylinderAngle(span * 2.25, span) - span * 0.25) < 1e-12);
});

test("findNearestPanel finds closest panel across seam wrap", () => {
  assert.deepEqual(findNearestPanel(1.2, [], 10), { index: 0, delta: 0 });

  const step = 0.4;
  const angles = Array.from({ length: 10 }, (_, i) => i * step);
  const totalSpan = 10 * step;

  const exact = findNearestPanel(0.8, angles, totalSpan);
  assert.equal(exact.index, 2);
  assert.ok(Math.abs(exact.delta) < 1e-12);

  const wrapped = findNearestPanel(totalSpan - 0.05, angles, totalSpan);
  assert.equal(wrapped.index, 0);
  assert.ok(Math.abs(wrapped.delta - 0.05) < 1e-12);

  const negativeOffset = findNearestPanel(-0.35, angles, totalSpan);
  assert.equal(negativeOffset.index, 9);
  assert.ok(Math.abs(negativeOffset.delta - -0.05) < 1e-12);
});

test("computePanelVisuals models concave arc, visibility culling, and hover pop/dimming", () => {
  const center = computePanelVisuals({
    deltaAngle: 0,
    stageW: 1200,
    cardW: 220,
    cardH: 390,
    radius: 840,
    hoverWeight: 0,
    anyHoverWeight: 0,
    diveProgress: 0,
  });
  assert.equal(center.visible, true);
  assert.equal(center.x, 0);
  assert.equal(center.z, 0);
  assert.equal(center.rotateYRad, 0);
  assert.equal(center.popZ, 0);
  assert.equal(center.shadeOpacity, 0);
  assert.ok(Math.abs(center.sheenPercent - (0.22 * -190)) < 1e-9);

  const side = computePanelVisuals({
    deltaAngle: 0.45,
    stageW: 1200,
    cardW: 220,
    cardH: 390,
    radius: 840,
    hoverWeight: 0,
    anyHoverWeight: 0,
    diveProgress: 0,
  });
  assert.equal(side.visible, true);
  assert.ok(side.x > 0);
  assert.ok(side.z > 0, "concave arc curves forward toward viewer (z > 0)");
  assert.equal(side.rotateYRad, -0.45);
  assert.ok(side.shadeOpacity > 0 && side.shadeOpacity <= 0.9);

  const backCulled = computePanelVisuals({
    deltaAngle: 1.6,
    stageW: 1200,
    cardW: 220,
    cardH: 390,
    radius: 840,
    hoverWeight: 0,
    anyHoverWeight: 0,
    diveProgress: 0,
  });
  assert.equal(backCulled.visible, false);

  const thresholdCulled = computePanelVisuals({
    deltaAngle: -1.32,
    stageW: 1200,
    cardW: 220,
    cardH: 390,
    radius: 840,
    hoverWeight: 0,
    anyHoverWeight: 0,
    diveProgress: 0,
  });
  assert.equal(thresholdCulled.visible, false);

  const hovered = computePanelVisuals({
    deltaAngle: 0,
    stageW: 1200,
    cardW: 220,
    cardH: 390,
    radius: 840,
    hoverWeight: 1,
    anyHoverWeight: 1,
    diveProgress: 0,
  });
  assert.ok(Math.abs(hovered.popZ - 390 * 0.09) < 1e-9);
  assert.equal(hovered.shadeOpacity, 0);

  const dimmedNeighbor = computePanelVisuals({
    deltaAngle: 0,
    stageW: 1200,
    cardW: 220,
    cardH: 390,
    radius: 840,
    hoverWeight: 0,
    anyHoverWeight: 1,
    diveProgress: 0,
  });
  assert.ok(Math.abs(dimmedNeighbor.shadeOpacity - 0.32) < 1e-9);
});

test("computeCenterDwellSpeed is slowest at center and fastest at mid-gap", () => {
  assert.equal(computeCenterDwellSpeed(0, 0, 0.3), 0);
  assert.equal(computeCenterDwellSpeed(0, 0.4, Number.NaN), 0);

  const step = 0.4;
  const minSpeed = computeCenterDwellSpeed(0, step, 0.3);
  const maxSpeed = computeCenterDwellSpeed(step * 0.5, step, 0.3);
  const negMaxSpeed = computeCenterDwellSpeed(-step * 0.5, step, 0.3);

  assert.ok(Math.abs(minSpeed - 0.3 * step * 0.2) < 1e-12);
  assert.ok(Math.abs(maxSpeed - 0.3 * step) < 1e-12);
  assert.ok(Math.abs(negMaxSpeed - maxSpeed) < 1e-12);
  assert.ok(minSpeed < maxSpeed);
});

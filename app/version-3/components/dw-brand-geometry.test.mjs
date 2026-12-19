import test from "node:test";
import assert from "node:assert/strict";
import {
  DW_LOCKUP_CENTER_X,
  DW_LOCKUP_VIEWBOX,
  DW_MARK_RADIUS,
  DW_STATIC_MARK_PATHS,
  DW_WORDMARK_PATHS,
  DW_WORDMARK_TRANSFORM,
  createDwBrandMarkModel,
  deformDwModel,
  formatSignedCoord,
  modelToHandleLinesPath,
  modelToSvgPaths,
  resetDwModel,
  traceDwContourOnCanvas,
} from "./dw-brand-geometry.ts";

test("createDwBrandMarkModel builds 2 closed contours, 12 anchors, Bezier handles, and 13 sorted wordmark paths", () => {
  const model = createDwBrandMarkModel();
  assert.equal(model.contours.length, 2);
  assert.equal(model.contours[0].id, "d-arch");
  assert.equal(model.contours[1].id, "w-mark");
  assert.equal(model.anchors.length, 12);
  assert.ok(model.handles.length >= 16);
  assert.ok(model.all.length > model.anchors.length);
  assert.equal(DW_WORDMARK_PATHS.length, 13);
  assert.equal(DW_MARK_RADIUS, 78);
  assert.ok(DW_LOCKUP_VIEWBOX.length > 0);
  assert.ok(Number.isFinite(DW_LOCKUP_CENTER_X));
  assert.ok(Number.isFinite(DW_WORDMARK_TRANSFORM.scale));

  for (const pt of model.all) {
    assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y));
    assert.equal(pt.x, pt.hx);
    assert.equal(pt.y, pt.hy);
    assert.ok(Math.abs(pt.x) <= DW_MARK_RADIUS + 2);
    assert.ok(Math.abs(pt.y) <= DW_MARK_RADIUS + 2);
  }

  const [dPath, wPath] = modelToSvgPaths(model);
  assert.equal(dPath, DW_STATIC_MARK_PATHS[0]);
  assert.equal(wPath, DW_STATIC_MARK_PATHS[1]);
  assert.ok(dPath.startsWith("M") && dPath.endsWith("Z"));
  assert.ok(wPath.startsWith("M") && wPath.endsWith("Z"));
  assert.ok(!dPath.includes("NaN") && !wPath.includes("NaN"));
});

test("deformDwModel bounds extreme and non-finite pulls and resetDwModel restores exact home paths", () => {
  const model = createDwBrandMarkModel();
  const res = deformDwModel(model, 3, 5000, -5000, 1, 120, 5200);
  assert.ok(Math.hypot(res.pulledX, res.pulledY) <= 120.01);
  assert.ok(Number.isFinite(res.anchorX) && Number.isFinite(res.anchorY));

  const [deformedD, deformedW] = modelToSvgPaths(model);
  assert.notEqual(deformedD, DW_STATIC_MARK_PATHS[0]);
  assert.ok(!deformedD.includes("NaN") && !deformedW.includes("NaN"));
  const handlePath = modelToHandleLinesPath(model);
  assert.ok(handlePath.startsWith("M") && !handlePath.includes("NaN"));

  deformDwModel(model, 3, Number.NaN, Number.POSITIVE_INFINITY);
  const [nanD, nanW] = modelToSvgPaths(model);
  assert.ok(!nanD.includes("NaN") && !nanW.includes("NaN"));

  resetDwModel(model);
  assert.deepEqual(modelToSvgPaths(model), [...DW_STATIC_MARK_PATHS]);
});

test("traceDwContourOnCanvas records moveTo, lineTo/bezierCurveTo, and closePath calls cleanly", () => {
  const model = createDwBrandMarkModel();
  const ops = [];
  const fakeCtx = {
    moveTo: (x, y) => ops.push(["M", x, y]),
    lineTo: (x, y) => ops.push(["L", x, y]),
    bezierCurveTo: (c1x, c1y, c2x, c2y, x, y) =>
      ops.push(["C", c1x, c1y, c2x, c2y, x, y]),
    closePath: () => ops.push(["Z"]),
  };
  traceDwContourOnCanvas(fakeCtx, model.contours[0]);
  assert.equal(ops[0][0], "M");
  assert.equal(ops[ops.length - 1][0], "Z");
  assert.ok(ops.some((entry) => entry[0] === "C"));
});

test("formatSignedCoord formats signed 5-char zero-padded coordinates safely", () => {
  assert.equal(formatSignedCoord(0), "+000.0");
  assert.equal(formatSignedCoord(78), "+078.0");
  assert.equal(formatSignedCoord(-12.34), "-012.3");
  assert.equal(formatSignedCoord(Number.NaN), "+000.0");
});

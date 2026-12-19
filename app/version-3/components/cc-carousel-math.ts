export interface CylinderLayout {
  cardW: number;
  cardH: number;
  gap: number;
  radius: number;
  perspective: number;
  centerY: number;
  floorY: number;
  angles: readonly number[];
  totalSpan: number;
  stepAngle: number;
}

export interface PanelVisuals {
  visible: boolean;
  x: number;
  z: number;
  rotateYRad: number;
  popZ: number;
  sheenPercent: number;
  shadeOpacity: number;
}

export interface PanelVisualsInput {
  deltaAngle: number;
  stageW: number;
  cardW: number;
  cardH: number;
  radius: number;
  hoverWeight: number;
  anyHoverWeight: number;
  diveProgress: number;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/**
 * Computes the concave cylinder geometry for a given stage size and panel count.
 */
export function computeCylinderLayout(
  stageW: number,
  stageH: number,
  panelCount: number,
  aspect = 0.5625,
  isHero = false,
): CylinderLayout {
  const w = Number.isFinite(stageW) && stageW > 0 ? stageW : 800;
  const h = Number.isFinite(stageH) && stageH > 0 ? stageH : 520;
  const count = Math.max(1, Math.floor(Number.isFinite(panelCount) ? panelCount : 10));
  const asp = Number.isFinite(aspect) && aspect > 0.1 ? aspect : 0.5625;

  const topBand = isHero ? Math.max(h * 0.1, 72) : 0;
  const bottomBand = isHero ? Math.max(topBand + h * 0.44, h * 0.72) : h;
  const centerY = (topBand + bottomBand) / 2;
  const widthRatio = Math.min(0.9, Math.max(0.38, 0.38 + (1.6 - w / h) * 0.45));
  const cardH = Math.min((bottomBand - topBand) * (isHero ? 0.84 : 0.66), w * widthRatio);
  const cardW = cardH * asp;
  const gap = Math.max(14, cardH * 0.045);
  const radius = Math.max(w * 0.7, cardW * 3.2, 120);
  const perspective = Math.round(radius * 1.15);
  const floorY = Math.round(centerY + cardH * 0.5);
  const stepAngle = (cardW + gap) / radius;
  const angles = Array.from({ length: count }, (_, i) => i * stepAngle);
  const totalSpan = count * stepAngle;

  return {
    cardW,
    cardH,
    gap,
    radius,
    perspective,
    centerY,
    floorY,
    angles,
    totalSpan,
    stepAngle,
  };
}

/**
 * Wraps an angle symmetrically into [-totalSpan / 2, totalSpan / 2].
 */
export function wrapCylinderAngle(angle: number, totalSpan: number): number {
  if (!Number.isFinite(angle) || !Number.isFinite(totalSpan) || totalSpan <= 0) {
    return 0;
  }
  let wrapped = ((angle % totalSpan) + totalSpan) % totalSpan;
  if (wrapped > totalSpan * 0.5) {
    wrapped -= totalSpan;
  }
  return wrapped;
}

/**
 * Finds the panel index whose wrapped delta from `offset` has minimal magnitude.
 */
export function findNearestPanel(
  offset: number,
  angles: readonly number[],
  totalSpan: number,
): { index: number; delta: number } {
  if (angles.length === 0) {
    return { index: 0, delta: 0 };
  }

  let bestIdx = 0;
  let bestDelta = wrapCylinderAngle(angles[0] - offset, totalSpan);
  let bestDist = Math.abs(bestDelta);

  for (let i = 1; i < angles.length; i += 1) {
    const delta = wrapCylinderAngle(angles[i] - offset, totalSpan);
    const dist = Math.abs(delta);
    if (dist < bestDist) {
      bestDist = dist;
      bestDelta = delta;
      bestIdx = i;
    }
  }

  return { index: bestIdx, delta: bestDelta };
}

/**
 * Computes 3D concave transform coordinates, visibility culling, sheen, and shading for one panel.
 */
export function computePanelVisuals({
  deltaAngle,
  stageW,
  cardW,
  cardH,
  radius,
  hoverWeight,
  anyHoverWeight,
  diveProgress,
}: PanelVisualsInput): PanelVisuals {
  const g = Number.isFinite(deltaAngle) ? deltaAngle : 0;
  const absG = Math.abs(g);
  const r = Math.max(1, Number.isFinite(radius) ? radius : 500);
  const dive = clamp01(diveProgress);
  const hw = clamp01(hoverWeight);
  const anyHw = clamp01(anyHoverWeight);

  const x = Math.sin(g) * r;
  // Concave arc: outer cards curve forward (+Z) toward the viewer.
  const z = (1 - Math.cos(g)) * r;
  const persp = r * 1.15;
  const depthZ = z + dive * r * 0.4;
  const projScale = persp - depthZ > 1 ? persp / (persp - depthZ) : 99;
  const w = Number.isFinite(stageW) && stageW > 0 ? stageW : 800;
  const cw = Number.isFinite(cardW) && cardW > 0 ? cardW : 0;
  const ch = Number.isFinite(cardH) && cardH > 0 ? cardH : 0;

  const visible =
    absG < 1.32 &&
    1 - Math.cos(absG) + dive * 0.4 < 0.98 &&
    (Math.abs(x) - cw * 0.5) * projScale < w * 0.5 + 64;

  const rotateYRad = -g + 0;
  const popZ = hw * ch * 0.09;
  const sheenPercent = (g + 0.22) * -190;
  const rawShade =
    Math.pow(absG / 1.3, 1.5) * 0.85 + anyHw * 0.32 * (1 - hw) - hw * 0.1;
  const shadeOpacity = Math.min(0.9, Math.max(0, rawShade));

  return {
    visible,
    x,
    z,
    rotateYRad,
    popZ,
    sheenPercent,
    shadeOpacity,
  };
}

/**
 * Computes angular drift speed that slows smoothly when a panel is centered.
 */
export function computeCenterDwellSpeed(
  nearestDelta: number,
  stepAngle: number,
  baseSpeed = 0.3,
): number {
  if (!Number.isFinite(stepAngle) || stepAngle <= 0 || !Number.isFinite(baseSpeed)) {
    return 0;
  }
  const delta = Number.isFinite(nearestDelta) ? nearestDelta : 0;
  const s = Math.sin((Math.PI * delta) / stepAngle);
  return baseSpeed * stepAngle * (0.2 + 0.8 * s * s);
}

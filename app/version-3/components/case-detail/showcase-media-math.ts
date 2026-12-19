/**
 * Pure, DOM-free geometry and motion math for Item 03 (Y360 / Fabio Capri parity)
 * and Item 04 (KCB Portal / Explore parity):
 * - Turntable rotary angle seam wrapping
 * - 3D spherical dome tile distribution and frustum visibility culling
 * - SVG Bezier roadmap path generation, hexagon polygon points, and progress sampling
 * - Split-line wireframe-to-design comparison fidelity and scroll auto-wipe math
 */

export interface DomeTileSpec {
  id: number;
  yawDeg: number;
  pitchDeg: number;
  zPx: number;
  assetIdx: number;
}

export interface RoadmapNodeCoord {
  x: number;
  y: number;
}

export interface RoadmapSample {
  progress: number;
  dashProgresses: readonly number[];
  openStates: readonly boolean[];
  glowX: number;
  glowY: number;
  percent: number;
  countValue: number;
  isDone: boolean;
}

const DOME_LATITUDES = [-64, -48, -32, -16, 0, 16, 32, 48, 64] as const;

export const ROADMAP_LANDSCAPE_POINTS: readonly RoadmapNodeCoord[] = [
  { x: 110, y: 450 },
  { x: 310, y: 250 },
  { x: 520, y: 420 },
  { x: 700, y: 210 },
  { x: 900, y: 400 },
  { x: 1090, y: 200 },
];

export const ROADMAP_PORTRAIT_POINTS: readonly RoadmapNodeCoord[] = [
  { x: 170, y: 150 },
  { x: 470, y: 290 },
  { x: 190, y: 440 },
  { x: 460, y: 590 },
  { x: 180, y: 740 },
  { x: 450, y: 880 },
];

function clamp01(val: number): number {
  if (!Number.isFinite(val)) return 0;
  if (val <= 0) return 0;
  if (val >= 1) return 1;
  return val;
}

/**
 * Wraps an angular delta in degrees into `[-180, 180]` so pointer rotation
 * across the `atan2` `-180° / +180°` seam never jumps.
 */
export function wrapAngleDeltaDeg(deltaDeg: number): number {
  if (!Number.isFinite(deltaDeg)) return 0;
  let wrapped = ((deltaDeg + 180) % 360 + 360) % 360 - 180;
  if (Object.is(wrapped, -0) || wrapped === -180) {
    wrapped = wrapped === -180 ? 180 : 0;
  }
  return wrapped;
}

/**
 * Generates deterministic latitude-ring placements for the 3D spherical dome
 * gallery matching `diegogomes.nl` `#case-fabio` (`Da`).
 */
export function buildDomeTiles(
  assetCount: number,
  liteScale = 1,
): DomeTileSpec[] {
  const safeCount = Math.max(1, Math.trunc(Number.isFinite(assetCount) ? assetCount : 1));
  const safeScale =
    Number.isFinite(liteScale) && liteScale > 0 ? liteScale : 1;
  const zPx = Math.round(-1600 * safeScale * 100) / 100;
  const tiles: DomeTileSpec[] = [];
  let id = 0;

  DOME_LATITUDES.forEach((lat, ringIdx) => {
    const ringCount = Math.max(
      8,
      Math.round(24 * Math.cos((lat * Math.PI) / 180)),
    );
    const step = 360 / ringCount;
    const stagger = ringIdx % 2 === 1 ? step / 2 : 0;

    for (let k = 0; k < ringCount; k += 1) {
      const yawDeg = Math.round((k * step + stagger) * 100) / 100;
      const assetIdx = (k * 3 + ringIdx * 5) % safeCount;
      tiles.push({
        id: id++,
        yawDeg,
        pitchDeg: lat,
        zPx,
        assetIdx,
      });
    }
  });

  return tiles;
}

/**
 * Tests whether a spherical dome tile lies inside the visible horizontal FOV
 * for lite/mobile culling, wrapping yaw cleanly across `0° / 360°`.
 */
export function isDomeTileVisible(
  tileYawDeg: number,
  tilePitchDeg: number,
  currentYawDeg: number,
  fovHalfDeg: number,
): boolean {
  if (
    !Number.isFinite(tileYawDeg) ||
    !Number.isFinite(tilePitchDeg) ||
    !Number.isFinite(currentYawDeg) ||
    !Number.isFinite(fovHalfDeg) ||
    fovHalfDeg <= 0
  ) {
    return false;
  }
  const relYaw = wrapAngleDeltaDeg(tileYawDeg + currentYawDeg);
  if (Math.abs(relYaw) >= 90) {
    return false;
  }
  const cosLat = Math.cos((tilePitchDeg * Math.PI) / 180);
  return Math.abs(relYaw) * Math.max(0, cosLat) < fovHalfDeg;
}

/**
 * Builds the 6-vertex SVG `<polygon points="...">` string for a top-pointed
 * regular hexagon centered at `(0, 0)`.
 */
export function buildHexPoints(radius: number): string {
  const r = Number.isFinite(radius) && radius > 0 ? radius : 40;
  return Array.from({ length: 6 }, (_, idx) => {
    const angle = (Math.PI / 3) * idx - Math.PI / 2;
    return `${(Math.cos(angle) * r).toFixed(1)},${(Math.sin(angle) * r).toFixed(1)}`;
  }).join(" ");
}

/**
 * Builds cubic Bezier SVG paths connecting consecutive roadmap milestones
 * (`ka` parity in landscape and portrait orientations).
 */
export function buildRoadmapCurves(
  points: readonly RoadmapNodeCoord[],
  isPortrait: boolean,
): string[] {
  if (points.length < 2) return [];
  const curves: string[] = [];
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    if (isPortrait) {
      const midY = (prev.y + curr.y) / 2;
      curves.push(
        `M${prev.x} ${prev.y}C${prev.x} ${midY} ${curr.x} ${midY} ${curr.x} ${curr.y}`,
      );
    } else {
      const midX = (prev.x + curr.x) / 2;
      curves.push(
        `M${prev.x} ${prev.y}C${midX} ${prev.y} ${midX} ${curr.y} ${curr.x} ${curr.y}`,
      );
    }
  }
  return curves;
}

/**
 * Evaluates scroll-linked roadmap progress (`(k - 0.06) / 0.8`) into segment
 * stroke progress, unlocked milestone flags, active glow coordinates,
 * percentage ring value, and rolling counter.
 */
export function sampleRoadmapProgress(
  rawProgress: number,
  points: readonly RoadmapNodeCoord[],
  maxCount = 521,
): RoadmapSample {
  const safeMax = Number.isFinite(maxCount) && maxCount >= 0 ? maxCount : 0;
  const p = Number.isFinite(rawProgress)
    ? clamp01((rawProgress - 0.06) / 0.8)
    : 0;

  const nodeCount = points.length;
  const segCount = Math.max(0, nodeCount - 1);
  const scaled = p * segCount;

  const dashProgresses = Array.from({ length: segCount }, (_, idx) =>
    clamp01(scaled - idx),
  );
  const openStates = Array.from(
    { length: nodeCount },
    (_, idx) => p > 0 && scaled >= idx - 0.001,
  );

  let glowX = 0;
  let glowY = 0;
  if (nodeCount === 1) {
    glowX = points[0].x;
    glowY = points[0].y;
  } else if (nodeCount > 1) {
    const segIdx = Math.min(segCount, Math.floor(scaled));
    const localT = scaled - segIdx;
    const fromPt = points[segIdx];
    const toPt = points[Math.min(segCount, segIdx + 1)];
    glowX = fromPt.x + (toPt.x - fromPt.x) * localT;
    glowY = fromPt.y + (toPt.y - fromPt.y) * localT;
  }

  return {
    progress: p,
    dashProgresses,
    openStates,
    glowX,
    glowY,
    percent: Math.round(p * 100),
    countValue: Math.round(safeMax * p),
    isDone: p >= 1,
  };
}

/**
 * Computes `Fidelity 000%..100%` for the wireframe-to-design split slider,
 * where `pos01 = 0` reveals 100% Real Design and `pos01 = 1` shows 100% Wireframe.
 */
export function computeFidelityPercent(pos01: number): number {
  const clamped = clamp01(pos01);
  return Math.round((1 - clamped) * 100);
}

/**
 * Computes the scroll-linked initial split position (`0.92 -> 0.50` smoothstep)
 * before the user interacts with the slider.
 */
export function computeScrollSplitPos(viewportProgress: number): number {
  const t = clamp01(viewportProgress);
  const eased = t * t * (3 - 2 * t);
  return Math.round((0.92 - 0.42 * eased) * 10000) / 10000;
}

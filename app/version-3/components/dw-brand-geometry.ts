function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function hyperbolicPull(
  dx: number,
  dy: number,
  maxPull = 120,
): { x: number; y: number } {
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || !Number.isFinite(maxPull)) {
    return { x: 0, y: 0 };
  }
  const dist = Math.hypot(dx, dy);
  if (dist < 1e-6 || maxPull <= 0) {
    return { x: 0, y: 0 };
  }
  const mag = maxPull * (1 - Math.exp(-dist / maxPull));
  return {
    x: (dx / dist) * mag,
    y: (dy / dist) * mag,
  };
}

function gaussianFalloff(distSq: number, sigmaSq = 5200): number {
  if (
    !Number.isFinite(distSq) ||
    distSq < 0 ||
    !Number.isFinite(sigmaSq) ||
    sigmaSq <= 0
  ) {
    return 0;
  }
  return Math.exp(-distSq / sigmaSq);
}

export interface DwPoint {
  x: number;
  y: number;
  hx: number;
  hy: number;
}

export interface DwSegment {
  a: DwPoint;
  b: DwPoint;
  c1?: DwPoint;
  c2?: DwPoint;
}

export interface DwContour {
  id: "d-arch" | "w-mark";
  segs: readonly DwSegment[];
}

export interface DwBrandMarkModel {
  contours: readonly [DwContour, DwContour];
  anchors: readonly DwPoint[];
  handles: readonly DwPoint[];
  all: readonly DwPoint[];
}

export const DW_MARK_RADIUS = 78;

export const DW_WORDMARK_TRANSFORM = {
  tx: -108.53,
  ty: -117.73,
  scale: 1.3245,
} as const;

export const DW_LOCKUP_VIEWBOX = "-76 -86 472 188";
export const DW_LOCKUP_CENTER_X = 159;

/**
 * Official 2-contour `Dw` monogram paths from `doctorworkspace.com/images/svg/logo-light.svg`
 * (`viewBox="0 0 404 190"`).
 */
const RAW_D_ARCH_PATH =
  "M72.7841 30C110.855 30 133.878 52.5145 133.878 89.2761C133.878 89.9512 133.87 90.6217 133.854 91.2877C133.687 97.9986 127.808 102.799 121.095 102.799H116.871C109.681 102.799 104.328 95.7623 104.328 88.5726C104.328 76.4359 100.521 66.9377 93.2697 60.7814C87.1059 55.5046 80.0356 53.5696 68.2518 53.5696H57.7371V123.927H71.515C75.2954 123.927 78.6833 126.813 78.6833 130.593V139.552C78.6833 143.859 75.2423 147.321 70.9351 147.321L49.9417 146.969H46.4972C35.8012 146.793 30 140.989 30 130.611V46.3581C30 35.9804 35.9825 30 46.6786 30H72.7841Z";

const RAW_W_MARK_PATH =
  "M113.774 142.676L107.541 123.54L101.797 142.19C100.636 146.017 98.4973 147.779 95.0753 147.779C92.3255 147.779 89.8812 146.017 89.2701 143.648L81.8151 113.03L81.5706 112.058C81.3873 111.511 81.3262 110.965 81.3262 110.418C81.3262 107.927 83.3427 105.922 85.8481 105.922C88.4757 105.922 89.8201 107.32 90.6756 110.904L95.6253 132.288L102.592 110.236C103.508 107.441 105.097 106.044 107.541 106.044C110.108 106.044 111.574 107.32 112.552 110.236L119.579 132.288L124.407 111.025C125.201 107.38 126.607 105.922 129.295 105.922C131.801 105.922 133.878 107.927 133.878 110.479C133.878 111.025 133.756 111.572 133.634 112.119L133.39 113.152L126.24 142.676C125.507 145.957 123.246 147.779 120.068 147.779C116.83 147.779 114.935 146.2 113.774 142.676Z";

/**
 * Official 13-letter `Doctor workspace` wordmark paths sorted row-by-row left-to-right:
 * - Indices 0..4: `o`, `c`, `t`, `o`, `r` (top row, complements the `D` arch)
 * - Indices 5..12: `o`, `r`, `k`, `s`, `p`, `a`, `c`, `e` (bottom row, complements the `w` mark)
 *
 * Align with the centered `(0, 0)` `Dw` monogram by applying
 * `transform="translate(-108.53 -117.73) scale(1.3245)"`.
 */
export const DW_WORDMARK_PATHS: readonly string[] = [
  // Row 1: o - c - t - o - r
  "M166.567 102.564C151.8 102.564 140.62 90.6807 140.62 74.9058C140.62 59.0258 151.8 47.1421 166.567 47.1421C181.334 47.1421 192.514 59.0258 192.514 74.9058C192.514 90.6807 181.334 102.564 166.567 102.564ZM166.356 61.5498C160.449 61.5498 156.019 67.3339 156.019 74.9058C156.019 82.4777 160.449 88.1567 166.356 88.1567C172.474 88.1567 177.22 82.3726 177.22 74.9058C177.22 67.4391 172.474 61.5498 166.356 61.5498Z",
  "M221.875 102.564C206.792 102.564 196.033 91.2065 196.033 75.2213C196.033 66.2823 198.776 59.2362 204.155 54.2934C208.902 49.8764 215.968 47.1421 222.613 47.1421C232.95 47.1421 240.333 51.3488 240.333 57.3432C240.333 61.1292 237.591 64.2841 234.216 64.2841C232.845 64.2841 232.528 64.1789 228.626 62.7066C226.305 61.8653 224.618 61.5498 223.035 61.5498C216.285 61.5498 211.538 67.1236 211.538 74.8007C211.538 82.8984 216.285 88.1567 223.352 88.1567C225.356 88.1567 227.36 87.736 229.575 86.6844C232.317 85.4224 232.528 85.4224 234.005 85.4224C237.591 85.4224 240.439 88.4722 240.439 92.3633C240.439 98.0422 232.317 102.564 221.875 102.564Z",
  "M270.503 62.2858H267.655V91.9425V93.6251C267.655 98.7782 264.491 102.249 259.955 102.249C255.314 102.249 252.15 98.7782 252.15 93.6251V91.9425V62.2858C245.716 62.2858 242.552 59.9722 242.552 55.2397C242.552 50.8228 245.716 48.1936 251.201 48.1936H252.15V40.3062V38.5184C252.15 33.4705 255.314 30 259.955 30C264.596 30 267.655 33.4705 267.655 38.5184V40.3062V48.1936H270.503H272.085C276.726 48.1936 279.89 51.0331 279.89 55.2397C279.89 59.4463 276.726 62.2858 272.085 62.2858H270.503Z",
  "M307.58 102.564C292.813 102.564 281.633 90.6807 281.633 74.9058C281.633 59.0258 292.813 47.1421 307.58 47.1421C322.346 47.1421 333.527 59.0258 333.527 74.9058C333.527 90.6807 322.346 102.564 307.58 102.564ZM307.369 61.5498C301.462 61.5498 297.032 67.3339 297.032 74.9058C297.032 82.4777 301.462 88.1567 307.369 88.1567C313.486 88.1567 318.233 82.3726 318.233 74.9058C318.233 67.4391 313.486 61.5498 307.369 61.5498Z",
  "M347.699 47.5628C351.18 47.5628 353.711 49.3506 355.399 53.0314C359.724 48.7196 362.466 47.1421 365.947 47.1421C370.482 47.1421 373.963 50.7178 373.963 55.1347C373.963 58.9207 372.486 60.2878 366.052 62.286C357.614 64.9151 355.399 67.0184 355.399 72.487V91.9426V93.6253C355.399 98.7784 352.235 102.249 347.699 102.249C343.058 102.249 339.894 98.7784 339.894 93.6253V91.9426V56.2915C339.894 50.9281 342.953 47.5628 347.699 47.5628Z",
  // Row 2: o - r - k - s - p - a - c - e
  "M150.346 147.962C141.766 147.962 135.27 141.058 135.27 131.892C135.27 122.665 141.766 115.76 150.346 115.76C158.926 115.76 165.423 122.665 165.423 131.892C165.423 141.058 158.926 147.962 150.346 147.962ZM150.224 124.132C146.792 124.132 144.218 127.492 144.218 131.892C144.218 136.291 146.792 139.591 150.224 139.591C153.778 139.591 156.536 136.23 156.536 131.892C156.536 127.553 153.778 124.132 150.224 124.132Z",
  "M173.657 116.005C175.68 116.005 177.15 117.043 178.131 119.182C180.644 116.677 182.237 115.76 184.26 115.76C186.895 115.76 188.917 117.838 188.917 120.404C188.917 122.604 188.059 123.398 184.321 124.559C179.418 126.087 178.131 127.309 178.131 130.486V141.791V142.768C178.131 145.763 176.292 147.779 173.657 147.779C170.961 147.779 169.122 145.763 169.122 142.768V141.791V121.076C169.122 117.96 170.899 116.005 173.657 116.005Z",
  "M210.136 144.907L200.515 132.625V141.791V142.769C200.515 145.763 198.676 147.779 196.041 147.779C193.344 147.779 191.506 145.763 191.506 142.769V141.791V108.489V107.511C191.506 104.578 193.344 102.562 196.041 102.562C198.676 102.562 200.515 104.517 200.515 107.511V108.489V126.576L208.788 118.143L209.462 117.41C210.504 116.31 211.668 115.76 212.833 115.76C215.346 115.76 217.245 117.716 217.245 120.221C217.245 121.382 216.694 122.482 215.591 123.582L214.855 124.254L209.278 129.631L217.123 139.408C218.655 141.302 219.023 142.096 219.023 143.318C219.023 145.763 217 147.779 214.549 147.779C213.078 147.779 211.852 147.107 210.749 145.702L210.136 144.907Z",
  "M236.232 138.002C236.232 136.902 235.62 136.414 232.8 135.314L230.288 134.397C224.711 132.258 222.566 129.814 222.566 125.659C222.566 119.915 227.407 115.76 234.149 115.76C239.603 115.76 244.322 118.632 244.322 121.932C244.322 123.948 242.667 125.843 240.829 125.843C240.4 125.843 239.664 125.72 239.174 125.537C238.99 125.476 238.255 125.17 237.09 124.62C235.742 124.009 234.578 123.704 233.658 123.704C232.188 123.704 231.268 124.315 231.268 125.293C231.268 126.454 231.759 126.82 235.987 128.47C239.971 129.998 241.319 130.792 242.79 132.32C244.322 133.908 245.057 135.741 245.057 137.941C245.057 143.868 240.155 147.962 233.168 147.962C227.04 147.962 221.646 144.907 221.646 141.485C221.646 140.08 222.627 138.491 223.914 137.819C224.343 137.575 224.833 137.452 225.262 137.452C225.998 137.452 226.672 137.575 227.285 137.819C227.407 137.88 228.327 138.308 230.043 139.041C231.513 139.713 232.617 140.019 233.597 140.019C235.068 140.019 236.232 139.102 236.232 138.002Z",
  "M253.611 116.005C255.694 116.005 256.798 116.86 257.962 119.365C260.352 116.799 262.558 115.76 265.929 115.76C273.467 115.76 279.289 122.665 279.289 131.586C279.289 140.935 273.345 147.962 265.439 147.962C262.62 147.962 260.904 147.351 258.268 145.335V154.012V154.989C258.268 157.984 256.43 160 253.795 160C251.098 160 249.26 157.984 249.26 154.989V154.012V121.26C249.26 117.96 250.914 116.005 253.611 116.005ZM264.091 124.132C260.475 124.132 257.962 127.309 257.962 131.892C257.962 136.475 260.475 139.591 264.091 139.591C267.584 139.591 270.342 136.291 270.342 131.892C270.342 127.492 267.584 124.132 264.091 124.132Z",
  "M307.469 147.779C305.385 147.779 303.914 146.557 302.995 144.235C300.666 147.046 298.889 147.962 295.579 147.962C287.428 147.962 281.361 140.996 281.361 131.709C281.361 122.787 287.551 115.76 295.457 115.76C298.582 115.76 300.543 116.677 303.056 119.304C304.098 116.982 305.385 116.005 307.53 116.005C310.104 116.005 312.004 117.96 312.004 120.588V142.463C312.004 145.64 310.165 147.779 307.469 147.779ZM296.499 124.132C292.821 124.132 290.309 127.248 290.309 131.831C290.309 136.475 292.821 139.591 296.56 139.591C300.237 139.591 302.811 136.475 302.811 131.892C302.811 127.248 300.298 124.132 296.499 124.132Z",
  "M330.608 147.962C321.844 147.962 315.593 141.363 315.593 132.075C315.593 126.881 317.187 122.787 320.312 119.915C323.07 117.349 327.176 115.76 331.037 115.76C337.043 115.76 341.333 118.204 341.333 121.687C341.333 123.887 339.74 125.72 337.779 125.72C336.982 125.72 336.798 125.659 334.53 124.804C333.182 124.315 332.202 124.132 331.282 124.132C327.36 124.132 324.602 127.37 324.602 131.831C324.602 136.536 327.36 139.591 331.466 139.591C332.631 139.591 333.795 139.347 335.082 138.736C336.675 138.002 336.798 138.002 337.656 138.002C339.74 138.002 341.394 139.774 341.394 142.035C341.394 145.335 336.675 147.962 330.608 147.962Z",
  "M370.078 134.825H353.347C354.634 138.43 356.963 140.141 360.456 140.141C362.049 140.141 363.582 139.774 365.298 138.919L367.871 137.636C368.484 137.33 369.097 137.208 369.771 137.208C371.732 137.208 373.448 138.919 373.448 140.874C373.448 144.541 366.952 147.962 359.966 147.962C350.405 147.962 343.603 141.546 343.603 132.381C343.603 122.848 350.16 115.76 359.046 115.76C367.442 115.76 374 122.604 374 131.22C374 133.786 372.897 134.825 370.078 134.825ZM352.979 128.714H365.175C364.133 124.865 362.356 123.093 359.292 123.093C356.227 123.093 354.266 124.865 352.979 128.714Z",
];

const D_ARCH_ANCHOR_INDICES: readonly number[] = [0, 1, 5, 8, 9, 16, 17];
const W_MARK_ANCHOR_INDICES: readonly number[] = [8, 12, 16, 3, 21];

function normalizeX(rawX: number): number {
  return (
    Math.round(
      (rawX * DW_WORDMARK_TRANSFORM.scale + DW_WORDMARK_TRANSFORM.tx) * 1000,
    ) / 1000
  );
}

function normalizeY(rawY: number): number {
  return (
    Math.round(
      (rawY * DW_WORDMARK_TRANSFORM.scale + DW_WORDMARK_TRANSFORM.ty) * 1000,
    ) / 1000
  );
}

function makePoint(rawX: number, rawY: number): DwPoint {
  const x = normalizeX(rawX);
  const y = normalizeY(rawY);
  return { x, y, hx: x, hy: y };
}

function fmtNum(val: number): string {
  if (!Number.isFinite(val)) return "0";
  const rounded = Math.round(val * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

interface ParsedContourResult {
  contour: DwContour;
  vertices: DwPoint[];
  handles: DwPoint[];
}

/**
 * Parses an absolute SVG path containing `M`, `L`, `H`, `V`, `C`, and `Z`
 * commands into a closed contour with shared vertex `DwPoint` instances.
 */
function parseClosedMonogramContour(
  id: "d-arch" | "w-mark",
  rawD: string,
): ParsedContourResult {
  const tokens = rawD.match(/[MLHVCZ]|-?\d*\.?\d+/gi) ?? [];
  const segs: DwSegment[] = [];
  const vertices: DwPoint[] = [];
  const handles: DwPoint[] = [];

  let firstVertex: DwPoint | null = null;
  let currentVertex: DwPoint | null = null;
  let curRawX = 0;
  let curRawY = 0;
  let cmd = "";
  let i = 0;

  const resolveEndpoint = (rx: number, ry: number): DwPoint => {
    const nx = normalizeX(rx);
    const ny = normalizeY(ry);
    if (
      firstVertex &&
      Math.hypot(nx - firstVertex.hx, ny - firstVertex.hy) < 0.05
    ) {
      return firstVertex;
    }
    const pt: DwPoint = { x: nx, y: ny, hx: nx, hy: ny };
    vertices.push(pt);
    return pt;
  };

  while (i < tokens.length) {
    const tok = tokens[i];
    if (/^[MLHVCZ]$/i.test(tok)) {
      cmd = tok.toUpperCase();
      i += 1;
      if (cmd === "Z") {
        if (currentVertex && firstVertex && currentVertex !== firstVertex) {
          segs.push({ a: currentVertex, b: firstVertex });
          currentVertex = firstVertex;
        }
        continue;
      }
    }

    if (cmd === "M") {
      const rx = Number.parseFloat(tokens[i]);
      const ry = Number.parseFloat(tokens[i + 1]);
      i += 2;
      const pt = makePoint(rx, ry);
      vertices.push(pt);
      firstVertex = pt;
      currentVertex = pt;
      curRawX = rx;
      curRawY = ry;
      cmd = "L";
    } else if (cmd === "L") {
      const rx = Number.parseFloat(tokens[i]);
      const ry = Number.parseFloat(tokens[i + 1]);
      i += 2;
      if (currentVertex) {
        const next = resolveEndpoint(rx, ry);
        segs.push({ a: currentVertex, b: next });
        currentVertex = next;
      }
      curRawX = rx;
      curRawY = ry;
    } else if (cmd === "H") {
      const rx = Number.parseFloat(tokens[i]);
      i += 1;
      if (currentVertex) {
        const next = resolveEndpoint(rx, curRawY);
        segs.push({ a: currentVertex, b: next });
        currentVertex = next;
      }
      curRawX = rx;
    } else if (cmd === "V") {
      const ry = Number.parseFloat(tokens[i]);
      i += 1;
      if (currentVertex) {
        const next = resolveEndpoint(curRawX, ry);
        segs.push({ a: currentVertex, b: next });
        currentVertex = next;
      }
      curRawY = ry;
    } else if (cmd === "C") {
      const c1x = Number.parseFloat(tokens[i]);
      const c1y = Number.parseFloat(tokens[i + 1]);
      const c2x = Number.parseFloat(tokens[i + 2]);
      const c2y = Number.parseFloat(tokens[i + 3]);
      const rx = Number.parseFloat(tokens[i + 4]);
      const ry = Number.parseFloat(tokens[i + 5]);
      i += 6;
      if (currentVertex) {
        const c1 = makePoint(c1x, c1y);
        const c2 = makePoint(c2x, c2y);
        handles.push(c1, c2);
        const next = resolveEndpoint(rx, ry);
        segs.push({ a: currentVertex, b: next, c1, c2 });
        currentVertex = next;
      }
      curRawX = rx;
      curRawY = ry;
    } else {
      i += 1;
    }
  }

  return {
    contour: { id, segs },
    vertices,
    handles,
  };
}

export function createDwBrandMarkModel(): DwBrandMarkModel {
  const dParsed = parseClosedMonogramContour("d-arch", RAW_D_ARCH_PATH);
  const wParsed = parseClosedMonogramContour("w-mark", RAW_W_MARK_PATH);

  const anchors: DwPoint[] = [
    ...D_ARCH_ANCHOR_INDICES.map((idx) => dParsed.vertices[idx]).filter(Boolean),
    ...W_MARK_ANCHOR_INDICES.map((idx) => wParsed.vertices[idx]).filter(Boolean),
  ];

  const handles: DwPoint[] = [...dParsed.handles, ...wParsed.handles];
  const all: DwPoint[] = [
    ...dParsed.vertices,
    ...wParsed.vertices,
    ...handles,
  ];

  return {
    contours: [dParsed.contour, wParsed.contour],
    anchors,
    handles,
    all,
  };
}

export function contourToSvgPath(contour: DwContour): string {
  if (contour.segs.length === 0) return "";
  const first = contour.segs[0].a;
  const parts: string[] = [`M${fmtNum(first.x)} ${fmtNum(first.y)}`];

  for (const seg of contour.segs) {
    if (seg.c1 && seg.c2) {
      parts.push(
        `C${fmtNum(seg.c1.x)} ${fmtNum(seg.c1.y)} ${fmtNum(seg.c2.x)} ${fmtNum(seg.c2.y)} ${fmtNum(seg.b.x)} ${fmtNum(seg.b.y)}`,
      );
    } else {
      parts.push(`L${fmtNum(seg.b.x)} ${fmtNum(seg.b.y)}`);
    }
  }

  parts.push("Z");
  return parts.join("");
}

export function modelToSvgPaths(model: DwBrandMarkModel): [string, string] {
  return [
    contourToSvgPath(model.contours[0]),
    contourToSvgPath(model.contours[1]),
  ];
}

export function modelToHandleLinesPath(model: DwBrandMarkModel): string {
  const parts: string[] = [];
  for (const contour of model.contours) {
    for (const seg of contour.segs) {
      if (seg.c1 && seg.c2) {
        parts.push(
          `M${fmtNum(seg.a.x)} ${fmtNum(seg.a.y)}L${fmtNum(seg.c1.x)} ${fmtNum(seg.c1.y)}`,
        );
        parts.push(
          `M${fmtNum(seg.b.x)} ${fmtNum(seg.b.y)}L${fmtNum(seg.c2.x)} ${fmtNum(seg.c2.y)}`,
        );
      }
    }
  }
  return parts.join("");
}

export function traceDwContourOnCanvas(
  ctx: Pick<
    CanvasRenderingContext2D,
    "moveTo" | "lineTo" | "bezierCurveTo" | "closePath"
  >,
  contour: DwContour,
): void {
  if (contour.segs.length === 0) return;
  const first = contour.segs[0].a;
  ctx.moveTo(first.x, first.y);
  for (const seg of contour.segs) {
    if (seg.c1 && seg.c2) {
      ctx.bezierCurveTo(
        seg.c1.x,
        seg.c1.y,
        seg.c2.x,
        seg.c2.y,
        seg.b.x,
        seg.b.y,
      );
    } else {
      ctx.lineTo(seg.b.x, seg.b.y);
    }
  }
  ctx.closePath();
}

export function deformDwModel(
  model: DwBrandMarkModel,
  anchorIdx: number,
  rawDx: number,
  rawDy: number,
  strength = 1,
  maxPull = 120,
  sigmaSq = 5200,
): { pulledX: number; pulledY: number; anchorX: number; anchorY: number } {
  const safeIdx = clamp(
    Math.trunc(Number.isFinite(anchorIdx) ? anchorIdx : 0),
    0,
    Math.max(0, model.anchors.length - 1),
  );
  const target = model.anchors[safeIdx];
  if (!target) {
    return { pulledX: 0, pulledY: 0, anchorX: 0, anchorY: 0 };
  }

  const k = Number.isFinite(strength) ? clamp(strength, 0, 1) : 0;
  const pull = hyperbolicPull(rawDx, rawDy, maxPull);
  const pulledX = pull.x * k;
  const pulledY = pull.y * k;

  for (const pt of model.all) {
    const dxh = pt.hx - target.hx;
    const dyh = pt.hy - target.hy;
    const weight = gaussianFalloff(dxh * dxh + dyh * dyh, sigmaSq);
    pt.x = pt.hx + pulledX * weight;
    pt.y = pt.hy + pulledY * weight;
  }

  return {
    pulledX,
    pulledY,
    anchorX: target.x,
    anchorY: target.y,
  };
}

export function resetDwModel(model: DwBrandMarkModel): void {
  for (const pt of model.all) {
    pt.x = pt.hx;
    pt.y = pt.hy;
  }
}

export function formatSignedCoord(val: number): string {
  if (!Number.isFinite(val)) {
    return "+000.0";
  }
  const absRounded = Math.round(Math.abs(val) * 10) / 10;
  const sign = val < 0 && absRounded > 0 ? "-" : "+";
  return `${sign}${absRounded.toFixed(1).padStart(5, "0")}`;
}

export const DW_STATIC_MARK_PATHS: readonly [string, string] =
  modelToSvgPaths(createDwBrandMarkModel());

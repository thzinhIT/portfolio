/**
 * Pure, DOM-free motion math, dual-scroller progress calculation,
 * anchor deformation physics, and WCAG 2.1 contrast utilities for
 * case study detail views.
 */

export type WcagGrade = "AAA" | "AA" | "AA Large" | "Low";

export interface WcagContrastResult {
  ratio: number;
  grade: WcagGrade;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (!Number.isFinite(edge0) || !Number.isFinite(edge1) || !Number.isFinite(x)) {
    return 0;
  }
  if (edge0 === edge1) {
    return x >= edge1 ? 1 : 0;
  }
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function computeStickyProgressFromRect(
  rectTop: number,
  containerTop: number,
  elHeight: number,
  viewportHeight: number,
): number {
  if (
    !Number.isFinite(rectTop) ||
    !Number.isFinite(containerTop) ||
    !Number.isFinite(elHeight) ||
    !Number.isFinite(viewportHeight) ||
    viewportHeight <= 0
  ) {
    return 0;
  }
  const travel = elHeight - viewportHeight;
  if (travel <= 0) {
    return 1;
  }
  return clamp01((containerTop - rectTop) / travel);
}

export function computeViewportProgressFromRect(
  rectTop: number,
  rectHeight: number,
  containerTop: number,
  viewportHeight: number,
): number {
  if (
    !Number.isFinite(rectTop) ||
    !Number.isFinite(rectHeight) ||
    !Number.isFinite(containerTop) ||
    !Number.isFinite(viewportHeight) ||
    viewportHeight <= 0
  ) {
    return 0;
  }
  const span = viewportHeight + Math.max(0, rectHeight);
  if (span <= 0) {
    return 0;
  }
  return clamp01((containerTop + viewportHeight - rectTop) / span);
}

export function hyperbolicPull(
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

export function gaussianFalloff(distSq: number, sigmaSq = 5200): number {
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

function parseHexRgb(hex: string): [number, number, number] | null {
  if (typeof hex !== "string") return null;
  const trimmed = hex.trim();
  const shortMatch = /^#([0-9a-f]{3})$/i.exec(trimmed);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1].split("");
    return [
      Number.parseInt(r + r, 16),
      Number.parseInt(g + g, 16),
      Number.parseInt(b + b, 16),
    ];
  }
  const fullMatch = /^#([0-9a-f]{6})$/i.exec(trimmed);
  if (fullMatch) {
    const v = fullMatch[1];
    return [
      Number.parseInt(v.slice(0, 2), 16),
      Number.parseInt(v.slice(2, 4), 16),
      Number.parseInt(v.slice(4, 6), 16),
    ];
  }
  return null;
}

function linearizeChannel(channel255: number): number {
  const srgb = channel255 / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  return (
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b)
  );
}

export function wcagContrastRatio(
  hexA: string,
  hexB: string,
): WcagContrastResult {
  const rgbA = parseHexRgb(hexA);
  const rgbB = parseHexRgb(hexB);
  if (!rgbA || !rgbB) {
    return { ratio: 1, grade: "Low" };
  }
  const l1 = relativeLuminance(rgbA);
  const l2 = relativeLuminance(rgbB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = Math.round(((lighter + 0.05) / (darker + 0.05)) * 10) / 10;
  const grade: WcagGrade =
    ratio >= 7
      ? "AAA"
      : ratio >= 4.5
        ? "AA"
        : ratio >= 3
          ? "AA Large"
          : "Low";
  return { ratio, grade };
}

export function formatCounterValue(template: string, progress: number): string {
  const p = clamp01(progress);
  if (p >= 0.999) {
    return template;
  }
  const match = /-?\d+(?:\.\d+)?/.exec(template);
  if (!match || match.index === undefined) {
    return template;
  }
  const token = match[0];
  const after = template.slice(match.index + token.length);
  if (/^-[A-Za-z]/.test(after)) {
    return template;
  }
  const target = Number.parseFloat(token);
  if (!Number.isFinite(target)) {
    return template;
  }
  const dotIdx = token.indexOf(".");
  const decimals = dotIdx === -1 ? 0 : token.length - dotIdx - 1;
  const value = target * p;
  const formatted =
    decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
  const prefix = template.slice(0, match.index);
  return `${prefix}${formatted}${after}`;
}

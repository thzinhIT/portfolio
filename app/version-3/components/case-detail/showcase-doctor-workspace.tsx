"use client";

import gsap from "gsap";
import type React from "react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { soundEngine } from "@/app/version-2/components/audio-engine";
import type {
  CaseSwatch,
  V3CaseStudyDetail,
} from "../../data/v3-case-studies";
import {
  createDwBrandMarkModel,
  deformDwModel,
  DW_LOCKUP_CENTER_X,
  DW_LOCKUP_VIEWBOX,
  DW_MARK_RADIUS,
  DW_STATIC_MARK_PATHS,
  DW_WORDMARK_PATHS,
  DW_WORDMARK_TRANSFORM,
  type DwBrandMarkModel,
  formatSignedCoord,
  modelToHandleLinesPath,
  modelToSvgPaths,
  resetDwModel,
  traceDwContourOnCanvas,
} from "../dw-brand-geometry";
import {
  clamp01,
  computeStickyProgressFromRect,
  easeInOutCubic,
  wcagContrastRatio,
} from "./case-motion";
import {
  useCaseScrollFrame,
  usePrefersReducedMotion,
} from "./case-motion-hooks";

const FALLBACK_SWATCHES: readonly CaseSwatch[] = [
  {
    name: "Clinical White",
    hex: "#F6F4F1",
    role: "Primary Canvas",
    light: true,
  },
  {
    name: "Night Void",
    hex: "#040306",
    role: "Primary Ink",
    light: false,
  },
  {
    name: "Console Slate",
    hex: "#0E1525",
    role: "Dark Surface",
    light: false,
  },
  {
    name: "Clean Blue",
    hex: "#2A4FFB",
    role: "Clinical Accent",
    light: false,
  },
];

const SWATCH_VARIANT_CLASSES = [
  "er-c--bone",
  "er-c--night",
  "er-c--ink",
  "er-c--blue",
] as const;

const BUILD_STEPS = [
  { code: "01", label: "Anchors" },
  { code: "02", label: "Outline" },
  { code: "03", label: "Fill" },
  { code: "04", label: "Colour" },
  { code: "05", label: "Lockup" },
] as const;

const SCALE_SIZES = [16, 32, 64, 128] as const;

const TYPO_WEIGHTS = [
  { weight: 900, label: "Black" },
  { weight: 700, label: "Bold" },
  { weight: 500, label: "Medium" },
  { weight: 400, label: "Regular" },
  { weight: 300, label: "Light" },
] as const;

interface ConsoleCameraShot {
  code: string;
  name: string;
  src: string;
  alt: string;
  backdrop: string;
  duration: number;
  from: {
    rotationX: number;
    rotationY: number;
    rotationZ: number;
    scale: number;
    xPercent: number;
    yPercent: number;
  };
  to: {
    rotationX: number;
    rotationY: number;
    rotationZ: number;
    scale: number;
    xPercent: number;
    yPercent: number;
  };
}

const CONSOLE_SHOTS: readonly ConsoleCameraShot[] = [
  {
    code: "01",
    name: "Three quarter",
    src: "/work/dw-show-1.png",
    alt: "Analytics & Overview Dashboard",
    backdrop: "#2A4FFB",
    duration: 4.1,
    from: {
      rotationX: 8,
      rotationY: -24,
      rotationZ: 2,
      scale: 1,
      xPercent: 4,
      yPercent: 0,
    },
    to: {
      rotationX: 4,
      rotationY: -12,
      rotationZ: 0,
      scale: 1.08,
      xPercent: -2,
      yPercent: 0,
    },
  },
  {
    code: "02",
    name: "Front",
    src: "/work/dw-show-2.png",
    alt: "EMR Patient Registry & Live Queue",
    backdrop: "#040306",
    duration: 4.0,
    from: {
      rotationX: 0,
      rotationY: 0,
      rotationZ: 0,
      scale: 0.86,
      xPercent: 0,
      yPercent: 0,
    },
    to: {
      rotationX: 0,
      rotationY: 0,
      rotationZ: 0,
      scale: 0.98,
      xPercent: 0,
      yPercent: 0,
    },
  },
  {
    code: "03",
    name: "From above",
    src: "/work/dw-show-3.png",
    alt: "Consultation Schedule Calendar",
    backdrop: "#0E1525",
    duration: 4.1,
    from: {
      rotationX: 38,
      rotationY: 0,
      rotationZ: 12,
      scale: 0.96,
      xPercent: -3,
      yPercent: -2,
    },
    to: {
      rotationX: 30,
      rotationY: 0,
      rotationZ: 7,
      scale: 1.04,
      xPercent: 2,
      yPercent: 3,
    },
  },
  {
    code: "04",
    name: "Turn",
    src: "/work/dw-show-4.png",
    alt: "Split-View EMR & Lab PDF Report",
    backdrop: "#2A4FFB",
    duration: 4.1,
    from: {
      rotationX: 6,
      rotationY: 24,
      rotationZ: -2,
      scale: 1,
      xPercent: -4,
      yPercent: 0,
    },
    to: {
      rotationX: 3,
      rotationY: 12,
      rotationZ: -1,
      scale: 1.08,
      xPercent: 3,
      yPercent: 0,
    },
  },
  {
    code: "05",
    name: "Rise",
    src: "/work/dw-show-5.png",
    alt: "EMR Treatment & National e-Prescription",
    backdrop: "#0E0E10",
    duration: 4.4,
    from: {
      rotationX: 20,
      rotationY: -8,
      rotationZ: 4,
      scale: 1.04,
      xPercent: 0,
      yPercent: 8,
    },
    to: {
      rotationX: 12,
      rotationY: -4,
      rotationZ: 2,
      scale: 1.12,
      xPercent: 0,
      yPercent: 0,
    },
  },
];

const SHOT_OFFSETS: readonly number[] = CONSOLE_SHOTS.reduce<number[]>(
  (acc, _shot, idx) => {
    if (idx === 0) {
      acc.push(0);
    } else {
      acc.push(acc[idx - 1] + CONSOLE_SHOTS[idx - 1].duration);
    }
    return acc;
  },
  [],
);

// Immutable reference model used solely for initial static SVG render
const STATIC_FIX_MODEL = createDwBrandMarkModel();
const STATIC_HANDLE_LINES_PATH = modelToHandleLinesPath(STATIC_FIX_MODEL);

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function isFineHoverPointer(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}

/* =====================================================================
   Reusable Official Doctor Workspace Vector SVGs
   ===================================================================== */

function DwMarkSvg({
  width,
  height,
  className,
}: {
  width?: number;
  height?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="-78 -78 156 156"
      width={width}
      height={height}
      className={className}
      aria-hidden="true"
    >
      <path fill="currentColor" d={DW_STATIC_MARK_PATHS[0]} />
      <path fill="#03B664" d={DW_STATIC_MARK_PATHS[1]} />
    </svg>
  );
}

function DwLockupSvg({ className }: { className?: string }) {
  return (
    <svg viewBox={DW_LOCKUP_VIEWBOX} className={className} aria-hidden="true">
      <g fill="currentColor">
        <path d={DW_STATIC_MARK_PATHS[0]} />
        <path fill="#03B664" d={DW_STATIC_MARK_PATHS[1]} />
      </g>
      <g
        fill="currentColor"
        transform={`translate(${DW_WORDMARK_TRANSFORM.tx} ${DW_WORDMARK_TRANSFORM.ty}) scale(${DW_WORDMARK_TRANSFORM.scale})`}
      >
        {DW_WORDMARK_PATHS.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}

/* =====================================================================
   Asymmetric 12-Col Narrative Block (.cd-block) & Rolling Figure Header (.vs-k)
   ===================================================================== */

function DwNarrativeBlock({
  eyebrow,
  text,
  accent,
  shifted = false,
}: {
  eyebrow: string;
  text: string;
  accent: string;
  shifted?: boolean;
}) {
  return (
    <div
      className={`cd-block${shifted ? " er-alt" : ""} mx-auto grid w-full max-w-[1440px] px-5 sm:px-11 lg:grid-cols-12`}
    >
      <div
        className={
          shifted
            ? "lg:col-start-6 lg:col-span-6"
            : "lg:col-start-3 lg:col-span-6"
        }
      >
        <h3
          style={{ color: accent }}
          className="v3-mono text-[11px] tracking-[0.16em] uppercase"
        >
          {eyebrow}
        </h3>
        <p className="mt-3.5 text-[clamp(1.2rem,1.75vw,2rem)] leading-[1.42] text-[#EDECF1]/90">
          {text}
        </p>
      </div>
    </div>
  );
}

function DwFigureHeader({
  fig,
  title,
  meta,
  scrollContainerRef,
  contained = true,
}: {
  fig: string;
  title: string;
  meta: React.ReactNode;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
  contained?: boolean;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [revealed, setRevealed] = useState(false);
  const barRef = useRef<HTMLDivElement | null>(null);
  const hasTriggeredRef = useRef(false);
  const hasCompletedRef = useRef(false);
  const tweensRef = useRef<gsap.core.Tween[]>([]);

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;

    const restoreTargets = () => {
      const tagged = el.querySelectorAll<HTMLElement>("small b[data-target]");
      tagged.forEach((node) => {
        if (node.dataset.target) {
          node.textContent = node.dataset.target;
        }
      });
    };

    if (reducedMotion) {
      tweensRef.current.forEach((tw) => tw.kill());
      tweensRef.current = [];
      restoreTargets();
      return;
    }

    if (hasTriggeredRef.current) return;

    let cancelled = false;

    const triggerReveal = () => {
      if (cancelled || hasTriggeredRef.current) return;
      hasTriggeredRef.current = true;
      setRevealed(true);

      const boldNodes = Array.from(
        el.querySelectorAll<HTMLElement>("small b"),
      ).filter((node) => !node.className);

      if (boldNodes.length === 0) {
        hasCompletedRef.current = true;
        return;
      }

      let finishedCount = 0;
      const nextTweens: gsap.core.Tween[] = [];

      for (const node of boldNodes) {
        const raw = (node.dataset.target ?? node.textContent ?? "").trim();
        if (!/^\d+$/.test(raw)) {
          finishedCount += 1;
          continue;
        }
        node.dataset.target = raw;
        const targetVal = Number.parseInt(raw, 10);
        const padLen = raw.length;
        if (!Number.isFinite(targetVal) || targetVal <= 0) {
          finishedCount += 1;
          continue;
        }

        node.textContent = "0".repeat(padLen);
        const proxy = { v: 0 };
        const tw = gsap.to(proxy, {
          v: targetVal,
          duration: 1.1,
          ease: "power3.out",
          onUpdate: () => {
            node.textContent = String(Math.round(proxy.v)).padStart(
              padLen,
              "0",
            );
          },
          onComplete: () => {
            node.textContent = raw;
            finishedCount += 1;
            if (finishedCount >= boldNodes.length) {
              hasCompletedRef.current = true;
            }
          },
        });
        nextTweens.push(tw);
      }

      if (nextTweens.length === 0) {
        hasCompletedRef.current = true;
      }
      tweensRef.current = nextTweens;
    };

    if (typeof IntersectionObserver === "undefined") {
      const rafId = window.requestAnimationFrame(triggerReveal);
      return () => {
        cancelled = true;
        window.cancelAnimationFrame(rafId);
        tweensRef.current.forEach((tw) => tw.kill());
        tweensRef.current = [];
        restoreTargets();
        if (!hasCompletedRef.current) {
          hasTriggeredRef.current = false;
        }
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const passedAbove =
          entry.rootBounds !== null &&
          entry.boundingClientRect.bottom < entry.rootBounds.top;
        if (entry.isIntersecting || passedAbove) {
          observer.disconnect();
          triggerReveal();
        }
      },
      {
        root: scrollContainerRef?.current ?? null,
        threshold: 0.1,
      },
    );

    observer.observe(el);

    return () => {
      cancelled = true;
      observer.disconnect();
      tweensRef.current.forEach((tw) => tw.kill());
      tweensRef.current = [];
      restoreTargets();
      if (!hasCompletedRef.current) {
        hasTriggeredRef.current = false;
      }
    };
  }, [reducedMotion, scrollContainerRef]);

  const isOn = reducedMotion || revealed;
  const headerBar = (
    <div ref={barRef} className={`vs-k v3-mono${isOn ? " is-on" : ""}`}>
      <span>{fig}</span> {title}{" "}
      <i className="vs-k-line" aria-hidden="true" /> <small>{meta}</small>
    </div>
  );

  if (!contained) return headerBar;
  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-11">
      {headerBar}
    </div>
  );
}

/* =====================================================================
   FIG. 02.1 — .er-build (380svh Full-Bleed Sticky Canvas 2D Construction)
   ===================================================================== */

interface CachedBuildGeometry {
  model: DwBrandMarkModel;
  wordmarkPath2Ds: readonly Path2D[];
}

let cachedBuildGeometry: CachedBuildGeometry | null = null;

function getCachedBuildGeometry(): CachedBuildGeometry {
  if (!cachedBuildGeometry) {
    cachedBuildGeometry = {
      model: createDwBrandMarkModel(),
      wordmarkPath2Ds:
        typeof Path2D !== "undefined"
          ? DW_WORDMARK_PATHS.map((d) => new Path2D(d))
          : [],
    };
  }
  return cachedBuildGeometry;
}

function drawDwConstructionCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
  rawK: number,
): { scale: number; baseScale: number } {
  const k = clamp01(rawK);
  const { model, wordmarkPath2Ds } = getCachedBuildGeometry();

  const isPortrait = h > w;
  const baseScale =
    Math.min(w, h * 1.15) / (DW_MARK_RADIUS * (isPortrait ? 3.1 : 4.4));
  const startScale = baseScale * 7.5;
  const mZoom = easeInOutCubic(clamp01(k / 0.5));
  const bLock = easeInOutCubic(clamp01((k - 0.8) / 0.14));
  const lockupScale = Math.min(
    (w * (isPortrait ? 0.84 : 0.56)) / 472,
    baseScale,
  );
  const scale = lerp(
    startScale * Math.pow(baseScale / startScale, mZoom),
    lockupScale,
    bLock,
  );

  const camEase = easeOutCubic(clamp01((k - 0.04) / 0.46));
  const camX = lerp(lerp(-66, 0, camEase), DW_LOCKUP_CENTER_X, bLock);
  const camY = lerp(17, 0, camEase);
  const rot = lerp(-0.5, 0, mZoom);

  const pFillIn = clamp01((k - 0.5) / 0.12);
  const pWhite = clamp01((k - 0.62) / 0.07);
  const pFlood = easeInOutCubic(clamp01((k - 0.69) / 0.13));
  const wireAlpha = 1 - pWhite;

  const cosR = Math.cos(rot);
  const sinR = Math.sin(rot);
  const toScreenX = (wx: number, wy: number): number => {
    const dx = wx - camX;
    const dy = wy - camY;
    return w * 0.5 + (dx * cosR - dy * sinR) * scale;
  };
  const toScreenY = (wx: number, wy: number): number => {
    const dx = wx - camX;
    const dy = wy - camY;
    return h * 0.5 + (dx * sinR + dy * cosR) * scale;
  };

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // 1. Solid #000000 canvas ground
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, w, h);

  // 2. Radial Clean Blue (#2A4FFB) flood expanding from world origin (0, 0)
  if (pFlood > 0) {
    const ox = toScreenX(0, 0);
    const oy = toScreenY(0, 0);
    ctx.beginPath();
    ctx.arc(ox, oy, Math.hypot(w, h) * pFlood, 0, Math.PI * 2);
    ctx.fillStyle = "#2A4FFB";
    ctx.fill();
  }

  // 3. World-space camera transform
  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.translate(-camX, -camY);

  // 3a. Dynamic 10px / 50px white technical construction grid
  if (wireAlpha > 0) {
    const halfDiag = Math.hypot(w, h) * 0.55;
    const worldSpan = Math.min(
      2400,
      Math.ceil(halfDiag / Math.max(scale, 0.01)) + 100,
    );
    const minX = Math.floor((camX - worldSpan) / 50) * 50;
    const maxX = Math.ceil((camX + worldSpan) / 50) * 50;
    const minY = Math.floor((camY - worldSpan) / 50) * 50;
    const maxY = Math.ceil((camY + worldSpan) / 50) * 50;
    const step = scale * 10 >= 13 ? 10 : 50;

    ctx.setLineDash([]);
    ctx.lineWidth = 1 / scale;

    if (step === 10) {
      ctx.beginPath();
      for (let x = minX; x <= maxX; x += 10) {
        if (x % 50 === 0) continue;
        ctx.moveTo(x, minY);
        ctx.lineTo(x, maxY);
      }
      for (let y = minY; y <= maxY; y += 10) {
        if (y % 50 === 0) continue;
        ctx.moveTo(minX, y);
        ctx.lineTo(maxX, y);
      }
      ctx.strokeStyle = `rgba(246, 244, 241, ${(0.07 * wireAlpha).toFixed(4)})`;
      ctx.stroke();
    }

    ctx.beginPath();
    for (let x = minX; x <= maxX; x += 50) {
      ctx.moveTo(x, minY);
      ctx.lineTo(x, maxY);
    }
    for (let y = minY; y <= maxY; y += 50) {
      ctx.moveTo(minX, y);
      ctx.lineTo(maxX, y);
    }
    ctx.strokeStyle = `rgba(246, 244, 241, ${(0.16 * wireAlpha).toFixed(4)})`;
    ctx.stroke();
  }

  // 3b. Staggered contour fill: D-arch #262628 -> #F6F4F1, W-mark #262628 -> #03B664
  if (pFillIn > 0) {
    const fillColors = [
      [
        Math.round(lerp(38, 246, pWhite)),
        Math.round(lerp(38, 244, pWhite)),
        Math.round(lerp(40, 241, pWhite)),
      ],
      [
        Math.round(lerp(38, 3, pWhite)),
        Math.round(lerp(38, 182, pWhite)),
        Math.round(lerp(40, 100, pWhite)),
      ],
    ] as const;
    const alphas = [
      clamp01(pFillIn * 1.7),
      clamp01(pFillIn * 1.7 - 0.7),
    ] as const;

    for (let ci = 0; ci < 2; ci += 1) {
      const alpha = alphas[ci];
      if (alpha <= 0) continue;
      const [r, g, b] = fillColors[ci];
      ctx.beginPath();
      traceDwContourOnCanvas(ctx, model.contours[ci]);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(4)})`;
      ctx.fill();
    }
  }

  // 3c. Dashed Bezier contour outlines, handle tangent segments & handle dots
  if (wireAlpha > 0) {
    ctx.beginPath();
    traceDwContourOnCanvas(ctx, model.contours[0]);
    traceDwContourOnCanvas(ctx, model.contours[1]);
    ctx.setLineDash([5 / scale, 5 / scale]);
    ctx.lineWidth = 1.2 / scale;
    ctx.strokeStyle = `rgba(246, 244, 241, ${(0.92 * wireAlpha).toFixed(4)})`;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    for (const contour of model.contours) {
      for (const seg of contour.segs) {
        if (seg.c1 && seg.c2) {
          ctx.moveTo(seg.a.x, seg.a.y);
          ctx.lineTo(seg.c1.x, seg.c1.y);
          ctx.moveTo(seg.b.x, seg.b.y);
          ctx.lineTo(seg.c2.x, seg.c2.y);
        }
      }
    }
    ctx.lineWidth = 1 / scale;
    ctx.strokeStyle = `rgba(246, 244, 241, ${(0.34 * wireAlpha).toFixed(4)})`;
    ctx.stroke();

    const handleRadius = 2.2 / scale;
    ctx.beginPath();
    for (const hPt of model.handles) {
      ctx.moveTo(hPt.x + handleRadius, hPt.y);
      ctx.arc(hPt.x, hPt.y, handleRadius, 0, Math.PI * 2);
    }
    ctx.fillStyle = `rgba(246, 244, 241, ${(0.5 * wireAlpha).toFixed(4)})`;
    ctx.fill();
  }

  // 3d. 13-letter Doctor workspace vector wordmark staggered stroke -> solid fill
  if (bLock > 0 && wordmarkPath2Ds.length > 0) {
    ctx.save();
    ctx.translate(DW_WORDMARK_TRANSFORM.tx, DW_WORDMARK_TRANSFORM.ty);
    ctx.scale(DW_WORDMARK_TRANSFORM.scale, DW_WORDMARK_TRANSFORM.scale);
    ctx.lineWidth = 0.75;
    ctx.setLineDash([]);

    const pWord = clamp01((k - 0.85) / 0.145);
    const total = wordmarkPath2Ds.length;

    for (let idx = 0; idx < total; idx += 1) {
      const te = clamp01((pWord - (idx / total) * 0.62) / 0.38);
      if (te <= 0) continue;
      const path2d = wordmarkPath2Ds[idx];
      const strokeAlpha = Math.min(1, te * 3);
      ctx.strokeStyle = `rgba(246, 244, 241, ${strokeAlpha.toFixed(4)})`;
      ctx.stroke(path2d);

      if (te > 0.4) {
        const fillAlpha = clamp01((te - 0.4) / 0.6);
        ctx.fillStyle = `rgba(246, 244, 241, ${fillAlpha.toFixed(4)})`;
        ctx.fill(path2d);
      }
    }

    ctx.restore();
  }

  ctx.restore();

  // 4. Screen-space crisp anchor squares & JetBrains Mono coordinate callouts
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (wireAlpha > 0) {
    const de = wireAlpha;
    const half = 3.5 * de;
    const side = half * 2;

    ctx.font =
      '400 10px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    const squareColor = `rgba(246, 244, 241, ${(0.95 * wireAlpha).toFixed(4)})`;
    const labelColor = `rgba(246, 244, 241, ${(0.62 * wireAlpha).toFixed(4)})`;

    for (const anchor of model.anchors) {
      const sx = toScreenX(anchor.x, anchor.y);
      const sy = toScreenY(anchor.x, anchor.y);
      if (sx < -80 || sx > w + 80 || sy < -60 || sy > h + 60) continue;

      ctx.fillStyle = squareColor;
      ctx.fillRect(sx - half, sy - half, side, side);

      const coordLabel = `${Math.round(500 + anchor.x * 2)}:${Math.round(500 + anchor.y * 2)}`;
      ctx.fillStyle = labelColor;
      ctx.fillText(coordLabel, sx + 10, sy - 11);
    }
  }

  return { scale, baseScale };
}

function DwBuildShowcase({
  scrollContainerRef,
}: {
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [activeBuildStep, setActiveBuildStep] = useState(0);

  const buildTrackRef = useRef<HTMLElement | null>(null);
  const buildStageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const zoomTextRef = useRef<HTMLElement | null>(null);
  const buildHintRef = useRef<HTMLParagraphElement | null>(null);
  const barFillRef = useRef<HTMLElement | null>(null);

  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });
  const kRef = useRef(0);
  const lastRenderedKRef = useRef(-1);
  const activeBuildStepRef = useRef(0);

  const renderBuildAt = useCallback((rawK: number, force = false) => {
    const k = clamp01(rawK);
    kRef.current = k;

    if (!force && Math.abs(k - lastRenderedKRef.current) < 1e-5) {
      return;
    }

    const canvas = canvasRef.current;
    const { w, h, dpr } = sizeRef.current;
    if (!canvas || w <= 0 || h <= 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    lastRenderedKRef.current = k;
    const { scale, baseScale } = drawDwConstructionCanvas(ctx, w, h, dpr, k);

    if (zoomTextRef.current && baseScale > 0) {
      zoomTextRef.current.textContent = String(
        Math.round((scale / baseScale) * 100),
      ).padStart(3, "0");
    }
    if (barFillRef.current) {
      barFillRef.current.style.transform = `scaleX(${k.toFixed(4)})`;
    }
    if (buildHintRef.current) {
      buildHintRef.current.style.opacity = k > 0.96 ? "0" : "";
    }

    const nextStep =
      k < 0.18 ? 0 : k < 0.5 ? 1 : k < 0.69 ? 2 : k < 0.82 ? 3 : 4;
    if (nextStep !== activeBuildStepRef.current) {
      activeBuildStepRef.current = nextStep;
      setActiveBuildStep(nextStep);
    }
  }, []);

  useEffect(() => {
    const stage = buildStageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const computeLiveK = (): number => {
      if (reducedMotion) return 1;
      const track = buildTrackRef.current;
      if (!track) return kRef.current;
      const scroller = scrollContainerRef?.current ?? null;
      const rect = track.getBoundingClientRect();
      const containerTop = scroller
        ? scroller.getBoundingClientRect().top
        : 0;
      const vh = scroller ? scroller.clientHeight : window.innerHeight;
      const elHeight =
        track.offsetHeight > 0 ? track.offsetHeight : rect.height;
      const stickyProgress = computeStickyProgressFromRect(
        rect.top,
        containerTop,
        elHeight,
        vh,
      );
      return clamp01(stickyProgress / 0.92);
    };

    const syncCanvas = () => {
      const rect = stage.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (w <= 0 || h <= 0) return;

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        2,
        Math.sqrt(3_200_000 / Math.max(1, w * h)),
      );
      sizeRef.current = { w, h, dpr };

      const targetW = Math.max(1, Math.round(w * dpr));
      const targetH = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      renderBuildAt(computeLiveK(), true);
    };

    syncCanvas();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => {
        syncCanvas();
      });
      ro.observe(stage);
      return () => {
        ro.disconnect();
      };
    }

    window.addEventListener("resize", syncCanvas);
    return () => {
      window.removeEventListener("resize", syncCanvas);
    };
  }, [reducedMotion, renderBuildAt, scrollContainerRef]);

  useCaseScrollFrame(
    buildTrackRef,
    scrollContainerRef,
    (frame) => {
      renderBuildAt(clamp01(frame.stickyProgress / 0.92));
    },
    !reducedMotion,
  );

  const displayedStep = reducedMotion ? 4 : activeBuildStep;

  return (
    <section
      ref={buildTrackRef}
      aria-label="FIG. 02.1 Logo construction"
      className={`er-build${reducedMotion ? " is-still" : ""}`}
    >
      <div ref={buildStageRef} className="erb-sticky">
        <canvas ref={canvasRef} aria-hidden="true" />
        <p className="erb-k v3-mono">
          <span>FIG. 02.1</span> Logo construction
        </p>
        <ol className="erb-steps v3-mono">
          {BUILD_STEPS.map((step, idx) => (
            <li
              key={step.code}
              className={
                idx === displayedStep
                  ? "is-on"
                  : idx < displayedStep
                    ? "is-done"
                    : ""
              }
            >
              <b>{step.code}</b> {step.label}
            </li>
          ))}
        </ol>
        <p className="erb-zoom v3-mono">
          Zoom <b ref={zoomTextRef}>750</b>%
        </p>
        <p ref={buildHintRef} className="erb-hint v3-mono">
          Scroll to build
        </p>
        <span className="erb-bar" aria-hidden="true">
          <i ref={barFillRef} />
        </span>
      </div>
    </section>
  );
}

/* =====================================================================
   FIG. 02.2 — .er-fix (#2A4FFB Bezier Anchor Artboard) + .er-tiles
   ===================================================================== */

interface FixDragSession {
  pointerId: number;
  anchorIdx: number;
  startSvgX: number;
  startSvgY: number;
  rawDx: number;
  rawDy: number;
}

function DwRestoreShowcase({
  scrollContainerRef,
}: {
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [restoreCount, setRestoreCount] = useState(0);
  const [focusedAnchorIdx, setFocusedAnchorIdx] = useState(0);

  const fixElRef = useRef<HTMLDivElement | null>(null);
  const fixSvgRef = useRef<SVGSVGElement | null>(null);
  const fixMark0Ref = useRef<SVGPathElement | null>(null);
  const fixMark1Ref = useRef<SVGPathElement | null>(null);
  const fixOutlineRef = useRef<SVGPathElement | null>(null);
  const fixHandleLinesRef = useRef<SVGPathElement | null>(null);
  const fixHandleCircleRefs = useRef<(SVGCircleElement | null)[]>([]);
  const fixAnchorGroupRefs = useRef<(SVGGElement | null)[]>([]);
  const fixHitCircleRefs = useRef<(SVGCircleElement | null)[]>([]);
  const fixStateRef = useRef<HTMLParagraphElement | null>(null);
  const fixReadXRef = useRef<HTMLElement | null>(null);
  const fixReadYRef = useRef<HTMLElement | null>(null);

  const modelRef = useRef<DwBrandMarkModel | null>(null);
  const dragSessionRef = useRef<FixDragSession | null>(null);
  const restoreTweenRef = useRef<gsap.core.Tween | null>(null);
  const demoTlRef = useRef<gsap.core.Timeline | null>(null);
  const usedRef = useRef(false);
  const demoStartedRef = useRef(false);

  const getMutableModel = useCallback((): DwBrandMarkModel => {
    if (!modelRef.current) {
      modelRef.current = createDwBrandMarkModel();
    }
    return modelRef.current;
  }, []);

  const syncSvgDom = useCallback(
    (pulledX: number, pulledY: number) => {
      const model = getMutableModel();
      const [d0, d1] = modelToSvgPaths(model);

      fixMark0Ref.current?.setAttribute("d", d0);
      fixMark1Ref.current?.setAttribute("d", d1);
      fixOutlineRef.current?.setAttribute("d", `${d0}${d1}`);
      fixHandleLinesRef.current?.setAttribute(
        "d",
        modelToHandleLinesPath(model),
      );

      const handles = model.handles;
      for (let i = 0; i < handles.length; i += 1) {
        const circle = fixHandleCircleRefs.current[i];
        if (circle) {
          circle.setAttribute("cx", handles[i].x.toFixed(2));
          circle.setAttribute("cy", handles[i].y.toFixed(2));
        }
      }

      const anchors = model.anchors;
      for (let i = 0; i < anchors.length; i += 1) {
        const g = fixAnchorGroupRefs.current[i];
        if (g) {
          g.setAttribute(
            "transform",
            `translate(${anchors[i].x.toFixed(2)} ${anchors[i].y.toFixed(2)})`,
          );
        }
      }

      if (fixReadXRef.current) {
        fixReadXRef.current.textContent = formatSignedCoord(pulledX);
      }
      if (fixReadYRef.current) {
        fixReadYRef.current.textContent = formatSignedCoord(pulledY);
      }
    },
    [getMutableModel],
  );

  const releaseAnchor = useCallback(
    (anchorIdx: number, rawDx: number, rawDy: number, isDemo: boolean) => {
      const model = getMutableModel();
      fixElRef.current?.classList.remove("is-pull");
      fixAnchorGroupRefs.current.forEach((g) => g?.classList.remove("is-on"));

      if (fixStateRef.current) {
        fixStateRef.current.textContent = "Restoring";
      }
      if (!isDemo) {
        soundEngine.playDrop();
      }

      restoreTweenRef.current?.kill();
      const state = { k: 1 };
      restoreTweenRef.current = gsap.to(state, {
        k: 0,
        duration: reducedMotion ? 0.01 : 0.95,
        ease: "expo.out",
        onUpdate: () => {
          const res = deformDwModel(
            model,
            anchorIdx,
            rawDx,
            rawDy,
            state.k,
            120,
            5200,
          );
          syncSvgDom(res.pulledX, res.pulledY);
        },
        onComplete: () => {
          resetDwModel(model);
          syncSvgDom(0, 0);
          if (fixStateRef.current) {
            fixStateRef.current.textContent = "Restored";
          }
          restoreTweenRef.current = null;
          if (!isDemo) {
            setRestoreCount((c) => c + 1);
          }
        },
      });
    },
    [getMutableModel, reducedMotion, syncSvgDom],
  );

  // Responsive SVG viewBox (-300 -160 600 320 desktop, -165 -150 330 300 mobile) + >=28px hit circles
  useEffect(() => {
    const svg = fixSvgRef.current;
    if (!svg) return;

    const syncSvgMetrics = () => {
      const isMobile = window.innerWidth <= 760;
      const vbWidth = isMobile ? 330 : 600;
      const vbHeight = isMobile ? 300 : 320;
      const vb = isMobile ? "-165 -150 330 300" : "-300 -160 600 320";
      if (svg.getAttribute("viewBox") !== vb) {
        svg.setAttribute("viewBox", vb);
      }

      const rect = svg.getBoundingClientRect();
      const pxPerUnit =
        rect.width > 0 && rect.height > 0
          ? Math.min(rect.width / vbWidth, rect.height / vbHeight)
          : 1;
      const hitRadius = Math.max(12, 14.5 / Math.max(0.05, pxPerUnit));
      const rStr = hitRadius.toFixed(1);
      for (const hitEl of fixHitCircleRefs.current) {
        hitEl?.setAttribute("r", rStr);
      }
    };

    syncSvgMetrics();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => {
        syncSvgMetrics();
      });
      ro.observe(svg);
      return () => {
        ro.disconnect();
      };
    }

    window.addEventListener("resize", syncSvgMetrics);
    return () => {
      window.removeEventListener("resize", syncSvgMetrics);
    };
  }, []);

  // 1-Time Auto-Demo Pull on anchor #7 by (34, 52) when .er-fix enters viewport
  useEffect(() => {
    const fixEl = fixElRef.current;
    const anchorGroups = fixAnchorGroupRefs.current;
    const stateEl = fixStateRef.current;
    if (!fixEl || reducedMotion || demoStartedRef.current || usedRef.current) {
      return;
    }
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (
          !entry?.isIntersecting ||
          demoStartedRef.current ||
          usedRef.current
        ) {
          return;
        }
        demoStartedRef.current = true;
        observer.disconnect();

        const demoIdx = 7;
        const model = getMutableModel();
        const state = { k: 0 };
        const tl = gsap.timeline();

        tl.to(state, {
          k: 1,
          duration: 0.9,
          delay: 0.35,
          ease: "power3.inOut",
          onStart: () => {
            if (usedRef.current) return;
            fixElRef.current?.classList.add("is-pull");
            fixAnchorGroupRefs.current[demoIdx]?.classList.add("is-on");
            if (fixStateRef.current) {
              fixStateRef.current.textContent = "Broken";
            }
          },
          onUpdate: () => {
            if (usedRef.current) return;
            const res = deformDwModel(
              model,
              demoIdx,
              34,
              52,
              state.k,
              120,
              5200,
            );
            syncSvgDom(res.pulledX, res.pulledY);
          },
          onComplete: () => {
            demoTlRef.current = null;
            if (usedRef.current) return;
            releaseAnchor(demoIdx, 34, 52, true);
          },
        });

        demoTlRef.current = tl;
      },
      {
        root: scrollContainerRef?.current ?? null,
        threshold: 0.55,
      },
    );

    observer.observe(fixEl);

    return () => {
      observer.disconnect();
      if (demoTlRef.current) {
        demoTlRef.current.kill();
        demoTlRef.current = null;
        if (!usedRef.current) {
          resetDwModel(getMutableModel());
          syncSvgDom(0, 0);
          fixEl.classList.remove("is-pull");
          anchorGroups.forEach((g) => g?.classList.remove("is-on"));
          if (stateEl) {
            stateEl.textContent = "Restored";
          }
        }
      }
    };
  }, [getMutableModel, reducedMotion, releaseAnchor, scrollContainerRef, syncSvgDom]);

  // Kill active restore tween on unmount
  useEffect(() => {
    return () => {
      restoreTweenRef.current?.kill();
      demoTlRef.current?.kill();
    };
  }, []);

  const clientToSvgPoint = (
    clientX: number,
    clientY: number,
  ): { x: number; y: number } | null => {
    if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) {
      return null;
    }
    const svg = fixSvgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const det = ctm.a * ctm.d - ctm.b * ctm.c;
    if (!Number.isFinite(det) || Math.abs(det) <= 1e-8) {
      return null;
    }
    try {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const inv = pt.matrixTransform(ctm.inverse());
      if (!Number.isFinite(inv.x) || !Number.isFinite(inv.y)) {
        return null;
      }
      return { x: inv.x, y: inv.y };
    } catch {
      return null;
    }
  };

  const handleAnchorPointerDown = (
    idx: number,
    e: ReactPointerEvent<SVGGElement>,
  ) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (dragSessionRef.current !== null) return;

    const startPt = clientToSvgPoint(e.clientX, e.clientY);
    if (!startPt) return;

    e.preventDefault();
    e.stopPropagation();

    usedRef.current = true;
    demoTlRef.current?.kill();
    demoTlRef.current = null;
    restoreTweenRef.current?.kill();
    restoreTweenRef.current = null;

    const model = getMutableModel();
    resetDwModel(model);
    syncSvgDom(0, 0);
    setFocusedAnchorIdx(idx);

    dragSessionRef.current = {
      pointerId: e.pointerId,
      anchorIdx: idx,
      startSvgX: startPt.x,
      startSvgY: startPt.y,
      rawDx: 0,
      rawDy: 0,
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }

    fixAnchorGroupRefs.current.forEach((g, gIdx) => {
      if (!g) return;
      if (gIdx === idx) {
        g.classList.add("is-on");
      } else {
        g.classList.remove("is-on");
      }
    });
    fixElRef.current?.classList.add("is-pull", "is-used");
    if (fixStateRef.current) {
      fixStateRef.current.textContent = "Broken";
    }
    soundEngine.playKey();
  };

  const handleAnchorPointerMove = (e: ReactPointerEvent<SVGGElement>) => {
    const session = dragSessionRef.current;
    if (!session || session.pointerId !== e.pointerId) return;

    const pt = clientToSvgPoint(e.clientX, e.clientY);
    if (!pt) return;
    const rawDx = pt.x - session.startSvgX;
    const rawDy = pt.y - session.startSvgY;
    session.rawDx = rawDx;
    session.rawDy = rawDy;

    const model = getMutableModel();
    const res = deformDwModel(
      model,
      session.anchorIdx,
      rawDx,
      rawDy,
      1,
      120,
      5200,
    );
    syncSvgDom(res.pulledX, res.pulledY);
  };

  const handleAnchorPointerFinish = (e: ReactPointerEvent<SVGGElement>) => {
    const session = dragSessionRef.current;
    if (!session || session.pointerId !== e.pointerId) return;
    dragSessionRef.current = null;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    releaseAnchor(session.anchorIdx, session.rawDx, session.rawDy, false);
  };

  const handleAnchorKeyDown = (
    idx: number,
    e: ReactKeyboardEvent<SVGGElement>,
  ) => {
    const count = STATIC_FIX_MODEL.anchors.length;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = (idx + 1) % count;
      setFocusedAnchorIdx(next);
      fixAnchorGroupRefs.current[next]?.focus();
      return;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (idx - 1 + count) % count;
      setFocusedAnchorIdx(prev);
      fixAnchorGroupRefs.current[prev]?.focus();
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      usedRef.current = true;
      demoTlRef.current?.kill();
      demoTlRef.current = null;
      restoreTweenRef.current?.kill();
      restoreTweenRef.current = null;

      const model = getMutableModel();
      resetDwModel(model);
      const anchor = STATIC_FIX_MODEL.anchors[idx];
      const mag = Math.hypot(anchor.hx, anchor.hy) || 1;
      const pluckDx = (anchor.hx / mag) * 48;
      const pluckDy = (anchor.hy / mag) * 48;
      const res = deformDwModel(model, idx, pluckDx, pluckDy, 1, 120, 5200);
      syncSvgDom(res.pulledX, res.pulledY);
      fixElRef.current?.classList.add("is-used");
      soundEngine.playKey();
      releaseAnchor(idx, pluckDx, pluckDy, false);
    }
  };

  return (
    <section
      aria-label="FIG. 02.2 Restore"
      className="mx-auto w-full max-w-[1440px] px-5 sm:px-11"
    >
      <DwFigureHeader
        fig="FIG. 02.2"
        title="Restore"
        contained={false}
        scrollContainerRef={scrollContainerRef}
        meta={
          <>
            <b>12</b> anchors / restored{" "}
            <b className="erf-n">{String(restoreCount).padStart(2, "0")}</b>{" "}
            &times;
          </>
        }
      />

      <div className="er-fix-wrap mt-5 sm:mt-7">
        <div ref={fixElRef} className="er-fix">
          <svg
            ref={fixSvgRef}
            viewBox="-300 -160 600 320"
            className="erf-svg"
            role="group"
            aria-label="Interactive Doctor Workspace Dw vector mark with 12 draggable Bezier anchors"
          >
            <g className="erf-guides" aria-hidden="true">
              <line x1="-360" y1="0" x2="360" y2="0" />
              <line x1="0" y1="-220" x2="0" y2="220" />
              <circle cx="0" cy="0" r={DW_MARK_RADIUS} />
              <circle cx="0" cy="0" r={52} />
            </g>

            <path
              ref={fixMark0Ref}
              className="erf-m"
              d={DW_STATIC_MARK_PATHS[0]}
            />
            <path
              ref={fixMark1Ref}
              className="erf-m erf-m--w"
              d={DW_STATIC_MARK_PATHS[1]}
            />

            <path
              ref={fixOutlineRef}
              className="erf-o"
              d={`${DW_STATIC_MARK_PATHS[0]}${DW_STATIC_MARK_PATHS[1]}`}
            />

            <path
              ref={fixHandleLinesRef}
              className="erf-hl"
              d={STATIC_HANDLE_LINES_PATH}
            />

            <g className="erf-hd" aria-hidden="true">
              {STATIC_FIX_MODEL.handles.map((pt, idx) => (
                <circle
                  key={idx}
                  ref={(el) => {
                    fixHandleCircleRefs.current[idx] = el;
                  }}
                  cx={pt.hx}
                  cy={pt.hy}
                  r={1.9}
                />
              ))}
            </g>

            {STATIC_FIX_MODEL.anchors.map((pt, idx) => (
              <g
                key={idx}
                ref={(el) => {
                  fixAnchorGroupRefs.current[idx] = el;
                }}
                role="button"
                tabIndex={idx === focusedAnchorIdx ? 0 : -1}
                aria-label={`Bezier anchor ${idx + 1} of 12 — press Enter or Space to pull and restore, or Arrow keys to switch anchor`}
                className="erf-a"
                transform={`translate(${pt.hx} ${pt.hy})`}
                data-cursor="Pull"
                onFocus={() => setFocusedAnchorIdx(idx)}
                onKeyDown={(e) => handleAnchorKeyDown(idx, e)}
                onPointerDown={(e) => handleAnchorPointerDown(idx, e)}
                onPointerMove={handleAnchorPointerMove}
                onPointerUp={handleAnchorPointerFinish}
                onPointerCancel={handleAnchorPointerFinish}
                onLostPointerCapture={handleAnchorPointerFinish}
              >
                <circle
                  ref={(el) => {
                    fixHitCircleRefs.current[idx] = el;
                  }}
                  className="erf-hit"
                  cx={0}
                  cy={0}
                  r={14}
                />
                <rect
                  className="erf-dot"
                  x={-3.5}
                  y={-3.5}
                  width={7}
                  height={7}
                />
              </g>
            ))}
          </svg>

          <p ref={fixStateRef} className="erf-state" aria-live="polite">
            Restored
          </p>
          <p className="er-hint">Pull a point. It restores.</p>
          <p className="er-read" aria-hidden="true">
            x <b ref={fixReadXRef}>+000.0</b>&ensp;y{" "}
            <b ref={fixReadYRef}>+000.0</b>
          </p>
        </div>

        <i className="cd-hd tl" aria-hidden="true" />
        <i className="cd-hd tr" aria-hidden="true" />
        <i className="cd-hd bl" aria-hidden="true" />
        <i className="cd-hd br" aria-hidden="true" />
      </div>

      {/* 4 Brand System Proof Tiles */}
      <div className="er-tiles mt-3.5 sm:mt-5">
        <figure className="er-tile er-t-dark" data-er="lockup">
          <DwLockupSvg className="er-lock" />
          <figcaption>Lockup / on Night Black</figcaption>
        </figure>

        <figure className="er-tile er-t-light" data-er="lockup">
          <DwLockupSvg className="er-lock" />
          <figcaption>Lockup / on Bone White</figcaption>
        </figure>

        <figure className="er-tile er-t-ink">
          <span className="er-app" aria-hidden="true">
            <DwMarkSvg />
          </span>
          <figcaption>App icon</figcaption>
        </figure>

        <figure className="er-tile er-t-blue">
          <div className="er-scale" aria-hidden="true">
            {SCALE_SIZES.map((sz) => (
              <span key={sz}>
                <DwMarkSvg width={sz} height={sz} />
                <i>{sz}</i>
              </span>
            ))}
          </div>
          <figcaption>16 &ndash; 128 px</figcaption>
        </figure>
      </div>
    </section>
  );
}

/* =====================================================================
   FIG. 02.3 — .er-flood + .er-cols--flood (Radial Flood & 4 Primaries)
   ===================================================================== */

function DwColourShowcase({
  swatches,
  scrollContainerRef,
}: {
  swatches: readonly CaseSwatch[];
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const initialSwatch =
    swatches.find((sw) => sw.hex.toUpperCase() === "#2A4FFB") ??
    swatches[3] ??
    FALLBACK_SWATCHES[3];
  const lightInkName =
    swatches.find((sw) => sw.light)?.name ?? "Clinical White";
  const darkInkName =
    swatches.find((sw) => !sw.light)?.name ?? "Night Void";

  const initialInkHex = initialSwatch.light ? "#0E0E10" : "#F6F4F1";
  const initialInkName = initialSwatch.light ? darkInkName : lightInkName;
  const initialContrast = wcagContrastRatio(initialInkHex, initialSwatch.hex);

  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const floodElRef = useRef<HTMLDivElement | null>(null);
  const layersElRef = useRef<HTMLDivElement | null>(null);
  const floodOnRef = useRef<HTMLParagraphElement | null>(null);
  const ratioNumRef = useRef<HTMLElement | null>(null);
  const gradeElRef = useRef<HTMLElement | null>(null);

  const currentGroundHexRef = useRef(initialSwatch.hex);
  const ratioProxyRef = useRef({ v: initialContrast.ratio });
  const floodTweensRef = useRef<Set<gsap.core.Tween>>(new Set());
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const activeTweens = floodTweensRef.current;
    const ratioProxy = ratioProxyRef.current;

    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      activeTweens.forEach((tw) => tw.kill());
      activeTweens.clear();
      gsap.killTweensOf(ratioProxy);
    };
  }, []);

  useEffect(() => {
    if (!reducedMotion) return;
    const floodEl = floodElRef.current;
    const layersEl = layersElRef.current;
    if (!floodEl || !layersEl) return;
    floodTweensRef.current.forEach((tw) => tw.kill());
    floodTweensRef.current.clear();
    layersEl.replaceChildren();
    floodEl.style.background = currentGroundHexRef.current;
  }, [reducedMotion]);

  const floodToSwatch = useCallback(
    (sw: CaseSwatch, btnEl: HTMLElement) => {
      if (sw.hex === currentGroundHexRef.current) return;
      currentGroundHexRef.current = sw.hex;

      const floodEl = floodElRef.current;
      const layersEl = layersElRef.current;
      if (!floodEl || !layersEl) return;

      const fgHex = sw.light ? "#0E0E10" : "#F6F4F1";
      const inkName = sw.light ? darkInkName : lightInkName;
      const nextContrast = wcagContrastRatio(fgHex, sw.hex);

      floodEl.style.color = fgHex;
      if (floodOnRef.current) {
        floodOnRef.current.textContent = `${inkName} on ${sw.name}`;
      }
      if (gradeElRef.current) {
        gradeElRef.current.textContent = nextContrast.grade;
      }

      if (reducedMotion) {
        floodTweensRef.current.forEach((tw) => tw.kill());
        floodTweensRef.current.clear();
        layersEl.replaceChildren();
        floodEl.style.background = sw.hex;

        gsap.killTweensOf(ratioProxyRef.current);
        ratioProxyRef.current.v = nextContrast.ratio;
        if (ratioNumRef.current) {
          ratioNumRef.current.textContent = nextContrast.ratio.toFixed(1);
        }
        return;
      }

      const floodRect = floodEl.getBoundingClientRect();
      const btnRect = btnEl.getBoundingClientRect();
      const v = btnRect.left + btnRect.width / 2 - floodRect.left;
      const maxR =
        Math.hypot(Math.max(v, floodRect.width - v), floodRect.height) + 8;

      const layer = document.createElement("i");
      layer.style.background = sw.hex;
      layer.style.clipPath = `circle(0px at ${v.toFixed(1)}px 100%)`;
      layersEl.appendChild(layer);

      const tw = gsap.to(layer, {
        clipPath: `circle(${maxR.toFixed(1)}px at ${v.toFixed(1)}px 100%)`,
        duration: 0.95,
        ease: "expo.out",
        onComplete: () => {
          floodTweensRef.current.delete(tw);
          if (layer.parentNode === layersEl) {
            floodEl.style.background = sw.hex;
            while (layer.previousSibling) {
              layer.previousSibling.remove();
            }
            layer.remove();
          }
        },
      });
      floodTweensRef.current.add(tw);

      gsap.to(ratioProxyRef.current, {
        v: nextContrast.ratio,
        duration: 0.7,
        ease: "power3.out",
        overwrite: true,
        onUpdate: () => {
          if (ratioNumRef.current) {
            ratioNumRef.current.textContent = ratioProxyRef.current.v.toFixed(1);
          }
        },
        onComplete: () => {
          ratioProxyRef.current.v = nextContrast.ratio;
          if (ratioNumRef.current) {
            ratioNumRef.current.textContent = nextContrast.ratio.toFixed(1);
          }
        },
      });
    },
    [darkInkName, lightInkName, reducedMotion],
  );

  const handleCopyHex = useCallback((hex: string) => {
    soundEngine.playClick();
    if (typeof navigator !== "undefined") {
      navigator.clipboard?.writeText(hex).catch(() => {});
    }

    setCopiedHex(hex);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedHex(null);
      copyTimerRef.current = null;
    }, 1400);
  }, []);

  return (
    <section
      aria-label="FIG. 02.3 Colour"
      className="mx-auto w-full max-w-[1440px] px-5 sm:px-11"
    >
      <DwFigureHeader
        fig="FIG. 02.3"
        title="Colour"
        contained={false}
        scrollContainerRef={scrollContainerRef}
        meta={
          <>
            <b>04</b> primaries / click to copy
          </>
        }
      />

      <span className="sr-only" role="status" aria-live="polite">
        {copiedHex ? `Copied ${copiedHex} to clipboard` : ""}
      </span>

      <div className="mt-5 sm:mt-7">
        <div ref={floodElRef} className="er-flood">
          <div ref={layersElRef} className="erfl-l" aria-hidden="true" />
          <DwLockupSvg className="er-lock" />
          <p ref={floodOnRef} className="erfl-on">
            {`${initialInkName} on ${initialSwatch.name}`}
          </p>
          <p className="erfl-r">
            Contrast{" "}
            <b ref={ratioNumRef}>{initialContrast.ratio.toFixed(1)}</b> : 1{" "}
            <i ref={gradeElRef}>{initialContrast.grade}</i>
          </p>
        </div>

        <div className="er-cols er-cols--flood">
          {swatches.map((sw, idx) => (
            <button
              key={sw.hex}
              type="button"
              aria-label={`${sw.name} (${sw.hex}), ${sw.role} — copy hex code`}
              className={`er-c ${SWATCH_VARIANT_CLASSES[idx] ?? ""}`}
              style={{
                backgroundColor: sw.hex,
                color: sw.light ? "#0E0E10" : "#F6F4F1",
              }}
              data-cursor="Copy"
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse" && isFineHoverPointer()) {
                  floodToSwatch(sw, e.currentTarget);
                }
              }}
              onFocus={(e) => floodToSwatch(sw, e.currentTarget)}
              onClick={(e) => {
                floodToSwatch(sw, e.currentTarget);
                handleCopyHex(sw.hex);
              }}
            >
              <i>Primary 0{idx + 1}</i>
              <span className="er-c-b">
                <b>{sw.name}</b>
                <span className="er-hex">
                  {copiedHex === sw.hex ? "Copied" : sw.hex}
                </span>
                <em>{sw.role}</em>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   FIG. 02.4 — .er-typo (#F6F4F1 Bone White Satoshi Specimen, 5 Weights)
   ===================================================================== */

function DwTypographyShowcase({
  scrollContainerRef,
}: {
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const [activeWeight, setActiveWeight] = useState<number>(900);

  return (
    <section
      aria-label="FIG. 02.4 Typography"
      className="mx-auto w-full max-w-[1440px] px-5 sm:px-11"
    >
      <DwFigureHeader
        fig="FIG. 02.4"
        title="Typography"
        contained={false}
        scrollContainerRef={scrollContainerRef}
        meta={
          <>
            Satoshi / <b>05</b> weights
          </>
        }
      />

      <div
        style={{ ["--w" as string]: activeWeight }}
        className="er-typo mt-5 sm:mt-7"
      >
        <p className="er-tn">Typeface / Satoshi</p>

        <div className="er-aa" aria-hidden="true">
          Aa
        </div>

        <div className="er-spec">
          <p className="er-sample">Zero-reload triage?</p>
          <p className="er-sub">
            Unified clinical console for live patient queues and EMR.
          </p>

          <div
            className="er-ws"
            role="group"
            aria-label="Satoshi font weights"
          >
            {TYPO_WEIGHTS.map((item) => {
              const isOn = activeWeight === item.weight;
              return (
                <button
                  key={item.weight}
                  type="button"
                  data-w={item.weight}
                  aria-pressed={isOn}
                  className={`er-w${isOn ? " is-on" : ""}`}
                  onPointerEnter={(e) => {
                    if (
                      e.pointerType === "mouse" &&
                      isFineHoverPointer() &&
                      activeWeight !== item.weight
                    ) {
                      soundEngine.playKey();
                      setActiveWeight(item.weight);
                    }
                  }}
                  onFocus={() => {
                    if (activeWeight !== item.weight) {
                      setActiveWeight(item.weight);
                    }
                  }}
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveWeight(item.weight);
                  }}
                >
                  <span>{item.weight}</span>
                  <b>{item.label}</b>
                </button>
              );
            })}
          </div>

          <p className="er-glyphs">
            ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789
            !?&amp;%/@&rarr;
          </p>
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   FIG. 02.5 — .er-show (16:9 3D Cinema Stage + 5 Cropped Console Screens)
   ===================================================================== */

function resolveShotIndexAtTime(timeSec: number): number {
  for (let i = SHOT_OFFSETS.length - 1; i >= 0; i -= 1) {
    if (timeSec >= SHOT_OFFSETS[i] - 0.001) {
      return i;
    }
  }
  return 0;
}

function DwShowConsoleShowcase({
  scrollContainerRef,
}: {
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [manualAnnouncement, setManualAnnouncement] = useState("");

  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const showElRef = useRef<HTMLDivElement | null>(null);
  const devElRef = useRef<HTMLDivElement | null>(null);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const shotCodeRef = useRef<HTMLElement | null>(null);
  const shotNameRef = useRef<HTMLSpanElement | null>(null);

  const shotIdxRef = useRef(0);
  const lastScaleStrRef = useRef("");
  const isFocusedRef = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const inViewRef = useRef(false);

  const applyShotVisuals = useCallback((nextIdx: number) => {
    const idx =
      ((nextIdx % CONSOLE_SHOTS.length) + CONSOLE_SHOTS.length) %
      CONSOLE_SHOTS.length;
    shotIdxRef.current = idx;
    const shot = CONSOLE_SHOTS[idx];

    if (showElRef.current) {
      showElRef.current.style.backgroundColor = shot.backdrop;
      showElRef.current.setAttribute(
        "aria-label",
        `Clinical console showcase — Shot ${shot.code} ${shot.name}: ${shot.alt}. Click or press Enter for next shot.`,
      );
    }
    if (shotCodeRef.current) {
      shotCodeRef.current.textContent = shot.code;
    }
    if (shotNameRef.current) {
      shotNameRef.current.textContent = shot.name;
    }
    for (let i = 0; i < CONSOLE_SHOTS.length; i += 1) {
      const img = imgRefs.current[i];
      if (img) {
        img.style.opacity = i === idx ? "1" : "0";
      }
    }
  }, []);

  // Scroll-linked entrance scale reading non-transformed wrapper: 0.86 + 0.14 * (1 - (1 - t)^2)
  useCaseScrollFrame(
    stageWrapRef,
    scrollContainerRef,
    () => {
      const wrapEl = stageWrapRef.current;
      const showEl = showElRef.current;
      if (!wrapEl || !showEl) return;
      const scroller = scrollContainerRef?.current ?? null;
      const containerTop = scroller
        ? scroller.getBoundingClientRect().top
        : 0;
      const vh = scroller ? scroller.clientHeight : window.innerHeight;
      if (vh <= 0) return;

      const rectTop = wrapEl.getBoundingClientRect().top - containerTop;
      const t = clamp01((vh - rectTop) / (vh * 0.8));
      const eased = 1 - (1 - t) * (1 - t);
      const scaleStr = (0.86 + 0.14 * eased).toFixed(4);
      if (scaleStr !== lastScaleStrRef.current) {
        lastScaleStrRef.current = scaleStr;
        showEl.style.transform = `scale(${scaleStr})`;
      }
    },
    !reducedMotion,
  );

  // Continuous 5-shot 3D GSAP cinema timeline + IntersectionObserver play/pause
  useEffect(() => {
    const showEl = showElRef.current;
    const devEl = devElRef.current;
    if (!showEl || !devEl) return;

    applyShotVisuals(shotIdxRef.current);

    if (reducedMotion) {
      lastScaleStrRef.current = "";
      showEl.style.transform = "";
      gsap.set(devEl, {
        rotationX: 0,
        rotationY: 0,
        rotationZ: 0,
        xPercent: 0,
        yPercent: 0,
        scale: 0.96,
      });
      imgRefs.current.forEach((img) => {
        if (img) {
          gsap.set(img, { clearProps: "transform" });
        }
      });
      return;
    }

    const tl = gsap.timeline({
      repeat: -1,
      paused: true,
      onUpdate: () => {
        const idx = resolveShotIndexAtTime(tl.time());
        if (idx !== shotIdxRef.current) {
          applyShotVisuals(idx);
        }
      },
    });

    for (let i = 0; i < CONSOLE_SHOTS.length; i += 1) {
      const shot = CONSOLE_SHOTS[i];
      const offset = SHOT_OFFSETS[i];
      tl.fromTo(
        devEl,
        {
          rotationX: shot.from.rotationX,
          rotationY: shot.from.rotationY,
          rotationZ: shot.from.rotationZ,
          scale: shot.from.scale,
          xPercent: shot.from.xPercent,
          yPercent: shot.from.yPercent,
        },
        {
          rotationX: shot.to.rotationX,
          rotationY: shot.to.rotationY,
          rotationZ: shot.to.rotationZ,
          scale: shot.to.scale,
          xPercent: shot.to.xPercent,
          yPercent: shot.to.yPercent,
          duration: shot.duration,
          ease: "none",
          immediateRender: i === 0,
        },
        offset,
      );

      const img = imgRefs.current[i];
      if (img) {
        tl.fromTo(
          img,
          { scale: 1.03, yPercent: 0 },
          {
            scale: 1.03,
            yPercent: -3,
            duration: shot.duration,
            ease: "none",
            immediateRender: i === 0,
          },
          offset,
        );
      }
    }

    const startOffset = SHOT_OFFSETS[shotIdxRef.current] ?? 0;
    tl.seek(startOffset + 0.001);
    tlRef.current = tl;

    if (typeof IntersectionObserver === "undefined") {
      inViewRef.current = true;
      tl.play();
      return () => {
        tl.kill();
        tlRef.current = null;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        inViewRef.current = visible;
        if (visible && !isFocusedRef.current) {
          tl.play();
        } else {
          tl.pause();
        }
      },
      {
        root: scrollContainerRef?.current ?? null,
        threshold: 0.12,
      },
    );

    observer.observe(showEl);

    return () => {
      observer.disconnect();
      tl.kill();
      tlRef.current = null;
    };
  }, [applyShotVisuals, reducedMotion, scrollContainerRef]);

  const stepShot = useCallback(
    (delta: 1 | -1) => {
      soundEngine.playClick();
      const nextIdx =
        (shotIdxRef.current + delta + CONSOLE_SHOTS.length) %
        CONSOLE_SHOTS.length;
      applyShotVisuals(nextIdx);
      const nextShot = CONSOLE_SHOTS[nextIdx];
      setManualAnnouncement(
        `Shot ${nextShot.code} ${nextShot.name} — ${nextShot.alt}`,
      );

      const tl = tlRef.current;
      if (tl && !reducedMotion) {
        tl.seek(SHOT_OFFSETS[nextIdx] + 0.02);
        if (inViewRef.current && !isFocusedRef.current) {
          tl.play();
        }
      }
    },
    [applyShotVisuals, reducedMotion],
  );

  const cutToNextShot = useCallback(() => {
    stepShot(1);
  }, [stepShot]);

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
      e.preventDefault();
      stepShot(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepShot(-1);
    }
  };

  const initialShot = CONSOLE_SHOTS[0];

  return (
    <section
      aria-label="FIG. 02.5 Clinical console"
      className="mx-auto w-full max-w-[1440px] px-5 sm:px-11"
    >
      <DwFigureHeader
        fig="FIG. 02.5"
        title="Clinical console"
        contained={false}
        scrollContainerRef={scrollContainerRef}
        meta={
          <>
            <b>05</b> moments / click for the next shot
          </>
        }
      />

      <span className="sr-only" role="status" aria-live="polite">
        {manualAnnouncement}
      </span>

      <div ref={stageWrapRef} className="mt-5 w-full sm:mt-7">
        <div
          ref={showElRef}
          role="button"
          tabIndex={0}
          data-cursor="Next shot"
          aria-label={`Clinical console showcase — Shot ${initialShot.code} ${initialShot.name}: ${initialShot.alt}. Click or press Enter for next shot.`}
          onClick={cutToNextShot}
          onKeyDown={handleKeyDown}
          onFocus={(e) => {
            if (e.currentTarget.matches(":focus-visible")) {
              isFocusedRef.current = true;
              tlRef.current?.pause();
            }
          }}
          onBlur={() => {
            isFocusedRef.current = false;
            if (inViewRef.current && !reducedMotion) {
              tlRef.current?.play();
            }
          }}
          className="er-show"
        >
          <div className="ers-cam">
            <div ref={devElRef} className="ers-dev">
              <div className="ers-screen">
                {CONSOLE_SHOTS.map((shot, idx) => (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    key={shot.src}
                    ref={(el) => {
                      imgRefs.current[idx] = el;
                    }}
                    src={shot.src}
                    alt={shot.alt}
                    loading={idx === 0 ? "eager" : "lazy"}
                    decoding="async"
                    draggable={false}
                    style={{ opacity: idx === 0 ? 1 : 0 }}
                    className="ers-img"
                  />
                ))}
              </div>
            </div>
          </div>

          <p className="ers-tag">
            <b ref={shotCodeRef}>{initialShot.code}</b>{" "}
            <span ref={shotNameRef}>{initialShot.name}</span>
          </p>
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   Public Export — ShowcaseDoctorWorkspace
   ===================================================================== */

export function ShowcaseDoctorWorkspace({
  study,
  scrollContainerRef,
}: {
  study: V3CaseStudyDetail;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const swatches =
    study.swatches && study.swatches.length === 4
      ? study.swatches
      : FALLBACK_SWATCHES;

  return (
    <div className="flex w-full flex-col gap-20 sm:gap-28 lg:gap-36">
      {/* 1. The goal (.cd-block, col 3 / span 6) */}
      <DwNarrativeBlock
        eyebrow="The goal"
        text={study.goal}
        accent={study.accent}
      />

      {/* 2. FIG. 02.1 — Full-bleed sticky 380svh Canvas 2D Logo Construction */}
      <DwBuildShowcase scrollContainerRef={scrollContainerRef} />

      {/* 3. FIG. 02.2 — Restore Bezier Artboard (.er-fix) & 4 Brand Tiles (.er-tiles) */}
      <DwRestoreShowcase scrollContainerRef={scrollContainerRef} />

      {/* 4. The challenge (.cd-block.er-alt, col 6 / span 6) */}
      <DwNarrativeBlock
        eyebrow="The challenge"
        text={study.challenge}
        accent={study.accent}
        shifted
      />

      {/* 5. FIG. 02.3 — Colour Radial Flood (.er-flood + .er-cols--flood) */}
      <DwColourShowcase
        swatches={swatches}
        scrollContainerRef={scrollContainerRef}
      />

      {/* 6. FIG. 02.4 — Satoshi Typography Specimen (.er-typo) */}
      <DwTypographyShowcase scrollContainerRef={scrollContainerRef} />

      {/* 7. FIG. 02.5 — 3D Cinema Stage Clinical Console (.er-show) */}
      <DwShowConsoleShowcase scrollContainerRef={scrollContainerRef} />
    </div>
  );
}

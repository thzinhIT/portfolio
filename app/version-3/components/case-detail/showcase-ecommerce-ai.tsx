"use client";

import gsap from "gsap";
import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CaseSwatch, V3CaseStudyDetail } from "../../data/v3-case-studies";
import { soundEngine } from "@/app/version-2/components/audio-engine";
import { clamp01, easeInOutCubic, wcagContrastRatio } from "./case-motion";
import {
  type CaseScrollFrame,
  useCaseScrollFrame,
  usePrefersReducedMotion,
} from "./case-motion-hooks";

interface ShowcaseEcommerceAiProps {
  study: V3CaseStudyDetail;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}

interface VisionMatchProduct {
  id: string;
  name: string;
  spec: string;
  score: string;
  price: string;
}

interface ChatMessage {
  id: string;
  sender: "buyer" | "support";
  role: string;
  time: string;
  text: string;
}

interface ScannedGadgetPreset {
  id: string;
  indexLabel: string;
  label: string;
  shortLabel: string;
  fileName: string;
  confidence: string;
  detectedCategory: string;
  detectedTokens: readonly string[];
  matches: readonly VisionMatchProduct[];
  roomId: string;
  latency: string;
  chatThread: readonly ChatMessage[];
}

const FALLBACK_SWATCHES: readonly CaseSwatch[] = [
  { name: "Void", hex: "#040306", role: "Deep Canvas", light: false },
  { name: "Midnight", hex: "#140C23", role: "Surface Panel", light: false },
  { name: "Lavender", hex: "#B4A1FB", role: "AI Accent", light: true },
  { name: "Canvas", hex: "#EDECF1", role: "Primary Ink", light: true },
];

const VISION_TOKENS = [
  "USB-C PD",
  "Matte Aluminum",
  "65% Form Factor",
] as const;

const SCANNED_GADGETS: readonly ScannedGadgetPreset[] = [
  {
    id: "usbc-hub",
    indexLabel: "01",
    label: "Desk USB-C Hub",
    shortLabel: "01 Desk USB-C Hub",
    fileName: "desk-hub-upload.webp",
    confidence: "98.4% MATCH",
    detectedCategory: "THUNDERBOLT / PD DOCK",
    detectedTokens: ["Anodized Alloy", "100W USB-C PD", "Dual HDMI 2.1"],
    matches: [
      {
        id: "m-hub-1",
        name: "MagSafe GaN Hub 8-in-1",
        spec: "100W PD · Dual 4K@60Hz",
        score: "98%",
        price: "$69",
      },
      {
        id: "m-hub-2",
        name: "USB-C Braided 240W Cable",
        spec: "E-Marker · 2.0m Kevlar",
        score: "94%",
        price: "$24",
      },
      {
        id: "m-hub-3",
        name: "Alloy Vertical Desk Stand",
        spec: "CNC Aluminum · Silicone Pad",
        score: "91%",
        price: "$42",
      },
    ],
    roomId: "ROOM #VS-402",
    latency: "~42ms",
    chatThread: [
      {
        id: "c1-1",
        sender: "buyer",
        role: "BUYER · IMAGE UPLOAD",
        time: "14:08:11",
        text: "Uploaded my desk setup photo — does the matched USB-C hub drive dual 4K monitors on MacBook Pro?",
      },
      {
        id: "c1-2",
        sender: "support",
        role: "SUPPORT · GEMINI CONTEXT",
        time: "14:08:14",
        text: "Gemini Vision matched the 8-in-1 GaN Hub (98%). Yes — dual 4K@60Hz via MST/Thunderbolt plus 100W pass-through charging, ready to ship today.",
      },
      {
        id: "c1-3",
        sender: "buyer",
        role: "BUYER",
        time: "14:08:29",
        text: "Awesome, adding the 240W braided cable from the match list too.",
      },
    ],
  },
  {
    id: "mech-keyboard",
    indexLabel: "02",
    label: "Mechanical Keyboard",
    shortLabel: "02 Mechanical Keyboard",
    fileName: "keeb-65-macro.webp",
    confidence: "97.6% MATCH",
    detectedCategory: "65% GASKET MOUNT",
    detectedTokens: ["PBT Double-Shot", "65% Layout", "Rotary Encoder"],
    matches: [
      {
        id: "m-kb-1",
        name: "PBT Keycap Set Pro (Violet)",
        spec: "Cherry Profile · 142 Keys",
        score: "97%",
        price: "$48",
      },
      {
        id: "m-kb-2",
        name: "Coiled Aviator USB-C Cable",
        spec: "GX16 Techflex · Matte Black",
        score: "95%",
        price: "$34",
      },
      {
        id: "m-kb-3",
        name: "Acoustic Desk Mat 900x400",
        spec: "4mm Neoprene · Stitched Edge",
        score: "89%",
        price: "$29",
      },
    ],
    roomId: "ROOM #VS-518",
    latency: "~42ms",
    chatThread: [
      {
        id: "c2-1",
        sender: "buyer",
        role: "BUYER · IMAGE UPLOAD",
        time: "16:22:04",
        text: "Scanned my 65% board. Will that PBT Keycap Set Pro fit a 1.75u right shift?",
      },
      {
        id: "c2-2",
        sender: "support",
        role: "SUPPORT · GEMINI CONTEXT",
        time: "16:22:07",
        text: "Confirmed from your scan: it's a 65% layout with 1.75u R-Shift. Our 142-key kit includes both 1.75u Shift and 1u Alt/Fn modifiers.",
      },
      {
        id: "c2-3",
        sender: "buyer",
        role: "BUYER",
        time: "16:22:19",
        text: "Perfect — pairing it with the coiled aviator cable.",
      },
    ],
  },
  {
    id: "earbuds-case",
    indexLabel: "03",
    label: "Wireless Earbuds Case",
    shortLabel: "03 Wireless Earbuds Case",
    fileName: "audio-pocket-scan.webp",
    confidence: "96.9% MATCH",
    detectedCategory: "MAGNETIC AUDIO SHELL",
    detectedTokens: ["Qi2 Wireless", "Matte Silicone", "Carabiner Loop"],
    matches: [
      {
        id: "m-eb-1",
        name: "Aramid Armor Case + Lock",
        spec: "600D Fiber · MagSafe Ring",
        score: "97%",
        price: "$36",
      },
      {
        id: "m-eb-2",
        name: "3-in-1 Qi2 Travel Pad",
        spec: "15W Fast Charge · Foldable",
        score: "93%",
        price: "$58",
      },
      {
        id: "m-eb-3",
        name: "Precision Cleaning Pen",
        spec: "Micro-Brush · Metal Nib",
        score: "90%",
        price: "$14",
      },
    ],
    roomId: "ROOM #VS-609",
    latency: "~42ms",
    chatThread: [
      {
        id: "c3-1",
        sender: "buyer",
        role: "BUYER · IMAGE UPLOAD",
        time: "19:41:50",
        text: "Snapped my earbuds case — does the Aramid Armor shell block wireless Qi2 charging?",
      },
      {
        id: "c3-2",
        sender: "support",
        role: "SUPPORT · GEMINI CONTEXT",
        time: "19:41:52",
        text: "Zero interference — the 0.8mm aramid shell embeds an aligned magnetic ring calibrated for 15W Qi2 pads.",
      },
      {
        id: "c3-3",
        sender: "buyer",
        role: "BUYER",
        time: "19:42:05",
        text: "Great, grabbing the case + travel pad bundle.",
      },
    ],
  },
];

function NarrativeBlock({
  eyebrow,
  indexLabel,
  body,
}: {
  eyebrow: string;
  indexLabel: string;
  body: string;
}) {
  return (
    <section className="mx-auto w-full max-w-[1320px] px-5 sm:px-10">
      <div className="grid grid-cols-1 gap-4 border-t border-[#EDECF1]/12 pt-8 md:grid-cols-[200px_1fr] md:gap-8 md:pt-10">
        <div className="v3-mono flex items-center gap-2.5 self-start text-[11px] tracking-[0.16em] text-[#D8B4FE] uppercase">
          <span className="text-[#A4A2A9]">{indexLabel}</span>
          <span>{eyebrow}</span>
        </div>
        <p className="text-lg leading-[1.6] font-medium text-[#EDECF1]/92 sm:text-xl md:text-2xl">
          {body}
        </p>
      </div>
    </section>
  );
}

function GadgetPreviewSvg({ gadgetId }: { gadgetId: string }) {
  if (gadgetId === "mech-keyboard") {
    return (
      <svg
        viewBox="0 0 220 120"
        className="h-28 w-full max-w-[220px]"
        aria-hidden="true"
      >
        <rect
          x="18"
          y="24"
          width="184"
          height="72"
          rx="8"
          fill="#140C23"
          stroke="#EDECF1"
          strokeOpacity="0.85"
          strokeWidth="1.6"
        />
        <rect
          x="26"
          y="32"
          width="168"
          height="56"
          rx="4"
          fill="#040306"
          stroke="#B4A1FB"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        {[0, 1, 2, 3].map((row) =>
          Array.from({ length: 10 }).map((_, col) => {
            const isAccent =
              (row === 0 && col === 0) ||
              (row === 3 && col >= 3 && col <= 6);
            const width = row === 3 && col === 3 ? 52 : 12;
            if (row === 3 && col > 3 && col <= 6) return null;
            const x = 32 + col * 15.5;
            const y = 37 + row * 12.5;
            return (
              <rect
                key={`${row}-${col}`}
                x={x}
                y={y}
                width={width}
                height="9.5"
                rx="2"
                fill={isAccent ? "#D8B4FE" : "#EDECF1"}
                fillOpacity={isAccent ? 0.85 : 0.16}
              />
            );
          }),
        )}
        <circle
          cx="182"
          cy="41"
          r="6"
          fill="#140C23"
          stroke="#D8B4FE"
          strokeWidth="1.6"
        />
      </svg>
    );
  }

  if (gadgetId === "earbuds-case") {
    return (
      <svg
        viewBox="0 0 220 120"
        className="h-28 w-full max-w-[220px]"
        aria-hidden="true"
      >
        <rect
          x="64"
          y="18"
          width="92"
          height="84"
          rx="24"
          fill="#140C23"
          stroke="#EDECF1"
          strokeOpacity="0.85"
          strokeWidth="1.8"
        />
        <line
          x1="65"
          y1="46"
          x2="155"
          y2="46"
          stroke="#D8B4FE"
          strokeOpacity="0.7"
          strokeWidth="1.4"
        />
        <circle
          cx="110"
          cy="68"
          r="14"
          fill="none"
          stroke="#B4A1FB"
          strokeDasharray="4 3"
          strokeWidth="1.5"
        />
        <circle cx="110" cy="68" r="3.5" fill="#D8B4FE" />
        <circle cx="110" cy="54" r="2" fill="#34D399" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 220 120"
      className="h-28 w-full max-w-[220px]"
      aria-hidden="true"
    >
      <rect
        x="34"
        y="36"
        width="142"
        height="48"
        rx="8"
        fill="#140C23"
        stroke="#EDECF1"
        strokeOpacity="0.88"
        strokeWidth="1.8"
      />
      <path
        d="M176 60 C194 60, 198 44, 198 28"
        fill="none"
        stroke="#B4A1FB"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect
        x="191"
        y="16"
        width="14"
        height="14"
        rx="3"
        fill="#D8B4FE"
        fillOpacity="0.85"
      />
      <rect
        x="46"
        y="53"
        width="20"
        height="14"
        rx="2.5"
        fill="#040306"
        stroke="#D8B4FE"
        strokeWidth="1.2"
      />
      <rect
        x="74"
        y="53"
        width="20"
        height="14"
        rx="2.5"
        fill="#040306"
        stroke="#B4A1FB"
        strokeWidth="1.2"
      />
      <rect
        x="102"
        y="55"
        width="16"
        height="10"
        rx="5"
        fill="#040306"
        stroke="#EDECF1"
        strokeOpacity="0.65"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="55"
        width="16"
        height="10"
        rx="5"
        fill="#040306"
        stroke="#EDECF1"
        strokeOpacity="0.65"
        strokeWidth="1.2"
      />
      <circle cx="158" cy="60" r="3" fill="#D8B4FE" />
    </svg>
  );
}

/**
 * Draws the centered VISION.AI wordmark onto the current clipped canvas context.
 */
function drawVisionWordmark(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  fontSize: number,
  scale: number,
  inkColor: string,
  dotColor: string,
) {
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(scale, scale);
  ctx.font = `900 ${fontSize}px Satoshi, Inter, system-ui, -apple-system, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  const partA = "VISION";
  const partDot = ".";
  const partB = "AI";
  const wA = ctx.measureText(partA).width;
  const wDot = ctx.measureText(partDot).width;
  const wB = ctx.measureText(partB).width;
  const totalW = wA + wDot + wB;
  const startX = -totalW / 2;

  ctx.fillStyle = inkColor;
  ctx.fillText(partA, startX, 0);

  ctx.fillStyle = dotColor;
  ctx.fillText(partDot, startX + wA, 0);

  ctx.fillStyle = inkColor;
  ctx.fillText(partB, startX + wA + wDot, 0);
  ctx.restore();
}

export function ShowcaseEcommerceAi({
  study,
  scrollContainerRef,
}: ShowcaseEcommerceAiProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  const [stageMode, setStageMode] = useState<"spec" | "scan">("scan");
  const [activeSwatchIdx, setActiveSwatchIdx] = useState(0);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [selectedGadgetIdx, setSelectedGadgetIdx] = useState(0);
  const [cartIds, setCartIds] = useState<readonly string[]>([
    "m-hub-1",
    "m-kb-2",
  ]);
  const [hoveredPostIdx, setHoveredPostIdx] = useState<number | null>(null);

  const copyTimerRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  // FIG. 05.1A — Sticky 4-Slice Canvas Identity Build refs
  const buildTrackRef = useRef<HTMLDivElement | null>(null);
  const buildStageRef = useRef<HTMLDivElement | null>(null);
  const buildCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const buildPhaseLabelRef = useRef<HTMLSpanElement | null>(null);
  const buildPctLabelRef = useRef<HTMLSpanElement | null>(null);
  const buildBarFillRef = useRef<HTMLDivElement | null>(null);
  const buildLastPRef = useRef<number>(-1);
  const buildSizeRef = useRef<{ w: number; h: number; dpr: number }>({
    w: 0,
    h: 0,
    dpr: 1,
  });

  // FIG. 05.1B — Pointer-Tracked Radial Spotlight Reticle refs
  const reticleSectionRef = useRef<HTMLDivElement | null>(null);
  const reticleStageRef = useRef<HTMLDivElement | null>(null);
  const spotlightLayerRef = useRef<HTMLDivElement | null>(null);
  const reticleRingOuterRef = useRef<SVGCircleElement | null>(null);
  const reticleRingMidRef = useRef<SVGCircleElement | null>(null);
  const reticleRingInnerRef = useRef<SVGCircleElement | null>(null);
  const reticleWordmarkRef = useRef<HTMLDivElement | null>(null);
  const reticleCoordsRef = useRef<HTMLSpanElement | null>(null);

  // FIG. 05.2 — Radial clip-path: circle() Palette Flood refs
  const floodStageRef = useRef<HTMLDivElement | null>(null);
  const floodBaseRef = useRef<HTMLDivElement | null>(null);
  const floodLayerRef = useRef<HTMLDivElement | null>(null);
  const swatchBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const floodCurrentHexRef = useRef<string>(
    study.swatches && study.swatches.length === 4
      ? study.swatches[0].hex
      : FALLBACK_SWATCHES[0].hex,
  );

  // FIG. 05.3 — Asymmetric 3D Tilt Split Cards refs
  const postsSectionRef = useRef<HTMLElement | null>(null);
  const postParallaxRefs = useRef<Array<HTMLDivElement | null>>([null, null]);
  const postCardRefs = useRef<Array<HTMLDivElement | null>>([null, null]);
  const postSheenRefs = useRef<Array<HTMLDivElement | null>>([null, null]);
  const postQuickToRef = useRef<
    Array<{ rx: gsap.QuickToFunc; ry: gsap.QuickToFunc } | null>
  >([null, null]);

  const swatches = useMemo(
    () =>
      study.swatches && study.swatches.length === 4
        ? study.swatches
        : FALLBACK_SWATCHES,
    [study.swatches],
  );

  const activeGadget =
    SCANNED_GADGETS[selectedGadgetIdx] ?? SCANNED_GADGETS[0];
  const activeSwatch = swatches[activeSwatchIdx] ?? swatches[0];

  const swatchContrast = useMemo(() => {
    const primaryInk = activeSwatch.light ? "#040306" : "#EDECF1";
    const againstPrimary = wcagContrastRatio(activeSwatch.hex, primaryInk);
    const againstVoid = wcagContrastRatio(activeSwatch.hex, "#040306");
    const againstCanvas = wcagContrastRatio(activeSwatch.hex, "#EDECF1");
    return { primaryInk, againstPrimary, againstVoid, againstCanvas };
  }, [activeSwatch]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  /* ------------------------------------------------------------------------ */
  /* FIG. 05.1A — Sticky Scroll-Scrubbed 4-Slice Canvas Identity Build        */
  /* ------------------------------------------------------------------------ */
  const drawLuaBuild = useCallback(
    (rawProgress: number, force = false) => {
      const canvas = buildCanvasRef.current;
      const stage = buildStageRef.current;
      if (!canvas || !stage) return;

      const rect = stage.getBoundingClientRect();
      const width = Math.floor(rect.width);
      const height = Math.floor(rect.height);
      if (width <= 0 || height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const p = clamp01(rawProgress);

      const prevSize = buildSizeRef.current;
      const sizeChanged =
        prevSize.w !== width || prevSize.h !== height || prevSize.dpr !== dpr;

      if (!force && !sizeChanged && Math.abs(p - buildLastPRef.current) < 0.0005) {
        return;
      }

      if (sizeChanged) {
        canvas.width = Math.max(1, Math.round(width * dpr));
        canvas.height = Math.max(1, Math.round(height * dpr));
        buildSizeRef.current = { w: width, h: height, dpr };
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      buildLastPRef.current = p;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Base Void fill
      ctx.fillStyle = "#040306";
      ctx.fillRect(0, 0, width, height);

      // Subtle dark technical grid visible before slices wipe upward
      ctx.strokeStyle = "rgba(237, 236, 241, 0.045)";
      ctx.lineWidth = 1;
      const gridStep = width < 640 ? 48 : 72;
      ctx.beginPath();
      for (let gx = gridStep; gx < width; gx += gridStep) {
        ctx.moveTo(gx + 0.5, 0);
        ctx.lineTo(gx + 0.5, height);
      }
      for (let gy = gridStep; gy < height; gy += gridStep) {
        ctx.moveTo(0, gy + 0.5);
        ctx.lineTo(width, gy + 0.5);
      }
      ctx.stroke();

      // Phase 3 (0.82–1.00): Aura bloom & wordmark scale 1.00 -> 1.08
      const auraT = easeInOutCubic(clamp01((p - 0.82) / 0.18));
      const wordScale = 1 + 0.08 * auraT;
      const fontSize = Math.max(40, Math.min(138, width * 0.132));
      const centerX = width / 2;
      const centerY = height / 2;

      // Subtle wireframe VISION.AI blueprint visible behind slices at p = 0
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.scale(wordScale, wordScale);
      ctx.font = `900 ${fontSize}px Satoshi, Inter, system-ui, -apple-system, sans-serif`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";

      const bpA = "VISION";
      const bpDot = ".";
      const bpB = "AI";
      const bpWA = ctx.measureText(bpA).width;
      const bpWDot = ctx.measureText(bpDot).width;
      const bpWB = ctx.measureText(bpB).width;
      const bpTotalW = bpWA + bpWDot + bpWB;
      const bpStartX = -bpTotalW / 2;

      ctx.strokeStyle = "rgba(180, 161, 251, 0.22)";
      ctx.lineWidth = 1.25;
      ctx.strokeText(bpA, bpStartX, 0);
      ctx.strokeStyle = "rgba(216, 180, 254, 0.34)";
      ctx.strokeText(bpDot, bpStartX + bpWA, 0);
      ctx.strokeStyle = "rgba(180, 161, 251, 0.22)";
      ctx.strokeText(bpB, bpStartX + bpWA + bpWDot, 0);

      ctx.strokeStyle = "rgba(237, 236, 241, 0.1)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.strokeRect(
        -bpTotalW / 2 - 18,
        -fontSize * 0.56,
        bpTotalW + 36,
        fontSize * 1.12,
      );
      ctx.setLineDash([]);
      ctx.restore();

      // Phase 2 (0.40–0.82): Right 3 columns collapse sequentially rightward
      const collapse3 = easeInOutCubic(clamp01((p - 0.4) / 0.14)); // Canvas (0.40–0.54)
      const collapse2 = easeInOutCubic(clamp01((p - 0.54) / 0.14)); // Lavender (0.54–0.68)
      const collapse1 = easeInOutCubic(clamp01((p - 0.68) / 0.14)); // Midnight (0.68–0.82)

      const baseColW = width / 4;
      const w3 = baseColW * (1 - collapse3);
      const w2 = baseColW * (1 - collapse2);
      const w1 = baseColW * (1 - collapse1);
      const w0 = Math.max(0, width - (w1 + w2 + w3));
      const sliceWidths = [w0, w1, w2, w3];

      // Phase 1 (0.00–0.32, staggered 0.045): 4 vertical columns wipe upward from 6% floor
      let cursorX = 0;
      for (let i = 0; i < 4; i++) {
        const sw = swatches[i] ?? FALLBACK_SWATCHES[i];
        const colW = sliceWidths[i] ?? 0;
        const xLeft = cursorX;
        cursorX += colW;

        if (colW <= 0.5) continue;

        const wipeStart = i * 0.045;
        const wipeDur = 0.185; // i=3 finishes at 0.135 + 0.185 = 0.32
        const rawWipe = easeInOutCubic(clamp01((p - wipeStart) / wipeDur));
        const wipeT = 0.06 + 0.94 * rawWipe;

        const sliceH = height * wipeT;
        const yTop = height - sliceH;

        ctx.save();
        ctx.beginPath();
        ctx.rect(xLeft, yTop, colW + 0.6, sliceH);
        ctx.clip();

        // Column background
        ctx.fillStyle = sw.hex;
        ctx.fillRect(xLeft, yTop, colW + 0.6, sliceH);

        // Radial lavender aura blooms inside full-bleed Void column (0.82–1.00)
        if (i === 0 && auraT > 0.001) {
          const maxR = Math.max(width, height) * (0.22 + 0.44 * auraT);
          const grad = ctx.createRadialGradient(
            centerX,
            centerY,
            0,
            centerX,
            centerY,
            maxR,
          );
          grad.addColorStop(0, `rgba(180, 161, 251, ${(0.28 * auraT).toFixed(3)})`);
          grad.addColorStop(0.42, `rgba(180, 161, 251, ${(0.11 * auraT).toFixed(3)})`);
          grad.addColorStop(1, "rgba(4, 3, 6, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(xLeft, yTop, colW + 0.6, sliceH);

          // Subtle concentric aura ring
          ctx.strokeStyle = `rgba(216, 180, 254, ${(0.26 * auraT).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 6]);
          ctx.beginPath();
          ctx.arc(
            centerX,
            centerY,
            Math.min(width, height) * (0.2 + 0.08 * auraT),
            0,
            Math.PI * 2,
          );
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Hairline divider between visible slices
        if (i > 0) {
          ctx.fillStyle = sw.light
            ? "rgba(4, 3, 6, 0.16)"
            : "rgba(237, 236, 241, 0.14)";
          ctx.fillRect(xLeft, yTop, 1, sliceH);
        }

        // Contrast-inverted VISION.AI wordmark aligned across all 4 slices
        const inkColor = sw.light ? "#040306" : "#EDECF1";
        const dotColor = sw.light ? "#5B21B6" : "#D8B4FE";
        drawVisionWordmark(
          ctx,
          centerX,
          centerY,
          fontSize,
          wordScale,
          inkColor,
          dotColor,
        );

        // Slice index + hex telemetry clipped inside column
        if (colW >= 54) {
          const pad = width < 640 ? 12 : 20;
          const labelAlpha = clamp01((colW - 44) / 80);
          ctx.globalAlpha = labelAlpha;
          ctx.font =
            "600 10px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
          ctx.textBaseline = "top";
          ctx.textAlign = "left";
          ctx.fillStyle = sw.light
            ? "rgba(4, 3, 6, 0.65)"
            : "rgba(237, 236, 241, 0.62)";
          ctx.fillText(`0${i + 1} / ${sw.name.toUpperCase()}`, xLeft + pad, yTop + 62);

          ctx.textBaseline = "bottom";
          ctx.fillStyle = sw.light
            ? "rgba(4, 3, 6, 0.78)"
            : "rgba(216, 180, 254, 0.85)";
          ctx.fillText(sw.hex.toUpperCase(), xLeft + pad, height - 14);
          ctx.globalAlpha = 1;
        }

        ctx.restore();
      }

      // Final lockup subcaption once aura blooms
      if (auraT > 0.05) {
        ctx.save();
        ctx.globalAlpha = auraT * 0.88;
        ctx.font =
          "600 11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = "#D8B4FE";
        ctx.fillText(
          "GEMINI VISION · MULTIMODAL COMMERCE IDENTITY",
          centerX,
          centerY + fontSize * 0.62 + 12,
        );
        ctx.restore();
      }

      ctx.restore();

      // Update lightweight DOM HUD telemetry without React re-renders
      if (buildPhaseLabelRef.current) {
        const phaseText =
          p < 0.36
            ? "01 / 4-SLICE PALETTE WIPE"
            : p < 0.82
              ? "02 / RIGHTWARD VOID COLLAPSE"
              : "03 / LAVENDER AURA BLOOM";
        buildPhaseLabelRef.current.textContent = phaseText;
      }
      if (buildPctLabelRef.current) {
        buildPctLabelRef.current.textContent = `${String(Math.round(p * 100)).padStart(3, "0")}%`;
      }
      if (buildBarFillRef.current) {
        buildBarFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    },
    [swatches],
  );

  const handleBuildFrame = useCallback(
    (frame: CaseScrollFrame) => {
      if (prefersReducedMotion) return;
      drawLuaBuild(frame.stickyProgress);
    },
    [drawLuaBuild, prefersReducedMotion],
  );

  useCaseScrollFrame(
    buildTrackRef,
    scrollContainerRef,
    handleBuildFrame,
    !prefersReducedMotion,
  );

  // Ensure initial draw & responsive canvas redraw on ResizeObserver
  useEffect(() => {
    const stage = buildStageRef.current;
    if (!stage) return;

    const initialP = prefersReducedMotion ? 1 : 0;
    drawLuaBuild(initialP, true);

    if (typeof ResizeObserver === "undefined") {
      const onResize = () => {
        const targetP = prefersReducedMotion
          ? 1
          : buildLastPRef.current >= 0
            ? buildLastPRef.current
            : 0;
        drawLuaBuild(targetP, true);
      };
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    const ro = new ResizeObserver(() => {
      const targetP = prefersReducedMotion
        ? 1
        : buildLastPRef.current >= 0
          ? buildLastPRef.current
          : 0;
      drawLuaBuild(targetP, true);
    });
    ro.observe(stage);
    return () => ro.disconnect();
  }, [drawLuaBuild, prefersReducedMotion]);

  /* ------------------------------------------------------------------------ */
  /* FIG. 05.1B — Reticle SVG Draw-In & Masked Wordmark Rise (Ea animation)   */
  /* ------------------------------------------------------------------------ */
  useEffect(() => {
    const container = reticleSectionRef.current;
    const rings = [
      reticleRingOuterRef.current,
      reticleRingMidRef.current,
      reticleRingInnerRef.current,
    ].filter((el): el is SVGCircleElement => el !== null);
    const wordmark = reticleWordmarkRef.current;

    if (!container || rings.length === 0) return;

    if (prefersReducedMotion) {
      gsap.set(rings, { strokeDashoffset: 0 });
      if (wordmark) gsap.set(wordmark, { clearProps: "opacity,transform" });
      return;
    }

    gsap.set(rings, { strokeDashoffset: 1 });
    if (wordmark) gsap.set(wordmark, { yPercent: 100, opacity: 0.25 });

    let entered = false;
    const runEntrance = () => {
      if (entered) return;
      entered = true;
      gsap.to(rings, {
        strokeDashoffset: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.12,
      });
      if (wordmark) {
        gsap.to(wordmark, {
          yPercent: 0,
          opacity: 1,
          duration: 0.95,
          ease: "expo.out",
          delay: 0.1,
          clearProps: "opacity,transform",
        });
      }
    };

    if (typeof IntersectionObserver === "undefined") {
      runEntrance();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const passedAbove =
          entry.rootBounds !== null &&
          entry.boundingClientRect.bottom < entry.rootBounds.top;
        if (entry.isIntersecting || passedAbove) {
          runEntrance();
          observer.disconnect();
        }
      },
      {
        root: scrollContainerRef?.current ?? null,
        threshold: 0.25,
      },
    );
    observer.observe(container);

    return () => {
      observer.disconnect();
      gsap.killTweensOf(rings);
      gsap.set(rings, { strokeDashoffset: 0 });
      if (wordmark) {
        gsap.killTweensOf(wordmark);
        gsap.set(wordmark, { clearProps: "opacity,transform" });
      }
    };
  }, [prefersReducedMotion, scrollContainerRef]);

  const handleReticlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const stage = reticleStageRef.current;
      const guides = spotlightLayerRef.current;
      if (!stage || !guides) return;

      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));

      guides.style.setProperty("--gx", `${x.toFixed(1)}px`);
      guides.style.setProperty("--gy", `${y.toFixed(1)}px`);
      guides.style.setProperty("--gr", "210px");

      if (reticleCoordsRef.current) {
        reticleCoordsRef.current.textContent = `X ${String(Math.round(x)).padStart(3, "0")} · Y ${String(Math.round(y)).padStart(3, "0")}`;
      }
    },
    [],
  );

  const handleReticlePointerLeave = useCallback(() => {
    const guides = spotlightLayerRef.current;
    if (guides) {
      guides.style.setProperty("--gx", "50%");
      guides.style.setProperty("--gy", "50%");
      guides.style.setProperty("--gr", "210px");
    }
    if (reticleCoordsRef.current) {
      reticleCoordsRef.current.textContent = "X 50% · Y 50%";
    }
  }, []);

  /* ------------------------------------------------------------------------ */
  /* FIG. 05.2 — Radial clip-path: circle() Palette Flood (.lua-flood)        */
  /* ------------------------------------------------------------------------ */
  const triggerPaletteFlood = useCallback(
    (idx: number) => {
      const targetSwatch = swatches[idx];
      if (!targetSwatch) return;

      setActiveSwatchIdx(idx);

      const stage = floodStageRef.current;
      const baseEl = floodBaseRef.current;
      const floodEl = floodLayerRef.current;
      if (!stage || !baseEl || !floodEl) return;

      const nextHex = targetSwatch.hex;
      if (nextHex === floodCurrentHexRef.current) return;

      const prevHex = floodCurrentHexRef.current;
      floodCurrentHexRef.current = nextHex;

      gsap.killTweensOf(floodEl);

      if (prefersReducedMotion) {
        baseEl.style.backgroundColor = nextHex;
        floodEl.style.backgroundColor = nextHex;
        floodEl.style.clipPath = "none";
        return;
      }

      const stageRect = stage.getBoundingClientRect();
      const stageW = Math.max(1, stageRect.width);
      const stageH = Math.max(1, stageRect.height);

      const btn = swatchBtnRefs.current[idx];
      let originX = ((idx + 0.5) / swatches.length) * stageW;
      if (btn) {
        const btnRect = btn.getBoundingClientRect();
        originX = btnRect.left + btnRect.width / 2 - stageRect.left;
      }
      const clampedX = Math.max(0, Math.min(stageW, originX));
      const maxRadius = Math.ceil(
        Math.hypot(Math.max(clampedX, stageW - clampedX), stageH) + 8,
      );

      baseEl.style.backgroundColor = prevHex;
      floodEl.style.backgroundColor = nextHex;

      gsap.fromTo(
        floodEl,
        { clipPath: `circle(0px at ${clampedX.toFixed(1)}px 100%)` },
        {
          clipPath: `circle(${maxRadius}px at ${clampedX.toFixed(1)}px 100%)`,
          duration: 0.9,
          ease: "expo.out",
          overwrite: "auto",
          onComplete: () => {
            if (floodBaseRef.current) {
              floodBaseRef.current.style.backgroundColor = nextHex;
            }
          },
        },
      );
    },
    [prefersReducedMotion, swatches],
  );

  useEffect(() => {
    const floodEl = floodLayerRef.current;
    return () => {
      if (floodEl) gsap.killTweensOf(floodEl);
    };
  }, []);

  /* ------------------------------------------------------------------------ */
  /* FIG. 05.3 — Asymmetric 3D Tilt Split Cards (.lua-posts)                  */
  /* ------------------------------------------------------------------------ */
  useEffect(() => {
    const section = postsSectionRef.current;
    const cards = postCardRefs.current.filter(
      (el): el is HTMLDivElement => el !== null,
    );
    if (!section || cards.length === 0) return;

    if (prefersReducedMotion) {
      gsap.set(cards, { clearProps: "opacity,transform" });
      return;
    }

    // Set up fine-pointer quickTo tilt setters
    const isFinePointer =
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: fine)").matches;

    if (isFinePointer) {
      postQuickToRef.current = cards.map((card) => ({
        rx: gsap.quickTo(card, "rotationX", {
          duration: 0.45,
          ease: "power3.out",
        }),
        ry: gsap.quickTo(card, "rotationY", {
          duration: 0.45,
          ease: "power3.out",
        }),
      }));
    } else {
      postQuickToRef.current = [null, null];
    }

    gsap.set(cards, {
      y: 80,
      rotationX: -18,
      opacity: 0,
      transformPerspective: 1100,
      transformOrigin: "50% 45%",
    });

    let entered = false;
    const runPostsEntrance = () => {
      if (entered) return;
      entered = true;
      gsap.to(cards, {
        y: 0,
        rotationX: 0,
        opacity: 1,
        duration: 0.95,
        ease: "expo.out",
        stagger: 0.12,
        clearProps: "opacity",
      });
    };

    if (typeof IntersectionObserver === "undefined") {
      runPostsEntrance();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const passedAbove =
          entry.rootBounds !== null &&
          entry.boundingClientRect.bottom < entry.rootBounds.top;
        if (entry.isIntersecting || passedAbove) {
          runPostsEntrance();
          observer.disconnect();
        }
      },
      {
        root: scrollContainerRef?.current ?? null,
        threshold: 0.12,
      },
    );
    observer.observe(section);

    return () => {
      observer.disconnect();
      gsap.killTweensOf(cards);
      gsap.set(cards, { clearProps: "opacity,transform" });
      postQuickToRef.current = [null, null];
    };
  }, [prefersReducedMotion, scrollContainerRef]);

  const handlePostsScrollFrame = useCallback(
    (frame: CaseScrollFrame) => {
      const leftWrap = postParallaxRefs.current[0];
      const rightWrap = postParallaxRefs.current[1];
      if (!leftWrap || !rightWrap) return;

      if (prefersReducedMotion || window.innerWidth < 1024) {
        leftWrap.style.transform = "translate3d(0, 0, 0)";
        rightWrap.style.transform = "translate3d(0, 0, 0)";
        return;
      }

      // Subtle opposing parallax: +24px vs -24px across viewport travel
      const offset = (frame.viewportProgress - 0.5) * 48;
      leftWrap.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
      rightWrap.style.transform = `translate3d(0, ${(-offset).toFixed(2)}px, 0)`;
    },
    [prefersReducedMotion],
  );

  useCaseScrollFrame(
    postsSectionRef,
    scrollContainerRef,
    handlePostsScrollFrame,
    !prefersReducedMotion,
  );

  useEffect(() => {
    if (!prefersReducedMotion) return;
    const wraps = postParallaxRefs.current.filter(
      (el): el is HTMLDivElement => el !== null,
    );
    if (wraps.length > 0) {
      gsap.set(wraps, { clearProps: "transform" });
    }
  }, [prefersReducedMotion]);

  const handlePostPointerEnter = useCallback(
    (idx: number) => {
      if (prefersReducedMotion) return;
      if (
        typeof window !== "undefined" &&
        !window.matchMedia("(pointer: fine)").matches
      ) {
        return;
      }
      setHoveredPostIdx(idx);
      const sheen = postSheenRefs.current[idx];
      if (sheen) sheen.style.opacity = "1";
    },
    [prefersReducedMotion],
  );

  const handlePostPointerMove = useCallback(
    (idx: number, e: ReactPointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion) return;
      const setters = postQuickToRef.current[idx];
      const card = postCardRefs.current[idx];
      if (!setters || !card) return;

      const rect = card.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;
      const nx = clamp01(relX / rect.width) - 0.5;
      const ny = clamp01(relY / rect.height) - 0.5;

      // ±10deg 3D tilt
      setters.ry(nx * 20);
      setters.rx(-ny * 20);

      const sheen = postSheenRefs.current[idx];
      if (sheen) {
        sheen.style.setProperty("--sx", `${relX.toFixed(1)}px`);
        sheen.style.setProperty("--sy", `${relY.toFixed(1)}px`);
      }
    },
    [prefersReducedMotion],
  );

  const handlePostPointerLeave = useCallback((idx: number) => {
    setHoveredPostIdx((prev) => (prev === idx ? null : prev));
    const setters = postQuickToRef.current[idx];
    if (setters) {
      setters.rx(0);
      setters.ry(0);
    }
    const sheen = postSheenRefs.current[idx];
    if (sheen) sheen.style.opacity = "0";
  }, []);

  /* ------------------------------------------------------------------------ */
  /* Interactive UI Handlers                                                  */
  /* ------------------------------------------------------------------------ */
  const handleToggleMode = (next: "spec" | "scan") => {
    if (next === stageMode) return;
    soundEngine.playClick();
    setStageMode(next);
  };

  const handleCopyHex = async (hex: string, idx: number) => {
    triggerPaletteFlood(idx);
    soundEngine.playClick();
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(hex);
      }
    } catch {
      // Clipboard API may be blocked in non-HTTPS or restricted contexts; still confirm UI feedback safely.
    }

    if (!isMountedRef.current) return;
    setCopiedHex(hex);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      if (!isMountedRef.current) return;
      setCopiedHex(null);
      copyTimerRef.current = null;
    }, 1600);
  };

  const handleSelectGadget = (idx: number) => {
    if (idx === selectedGadgetIdx) return;
    soundEngine.playDrop(idx);
    setSelectedGadgetIdx(idx);
  };

  const handleToggleCartItem = (productId: string) => {
    soundEngine.playClick();
    setCartIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const floodInkClass = activeSwatch.light
    ? "text-[#040306]"
    : "text-[#EDECF1]";
  const floodSubInkClass = activeSwatch.light
    ? "text-[#040306]/72"
    : "text-[#EDECF1]/72";
  const floodPillClass = activeSwatch.light
    ? "border-[#040306]/25 bg-[#040306]/10 text-[#040306]"
    : "border-[#EDECF1]/20 bg-[#040306]/40 text-[#EDECF1]";

  return (
    <div className="w-full space-y-16 overflow-x-clip py-6 sm:space-y-24 sm:py-10">
      {/* 1. Narrative block — The Goal */}
      <NarrativeBlock eyebrow="The goal" indexLabel="01 /" body={study.goal} />

      {/* 2A. FIG. 05.1A — Sticky Scroll-Scrubbed 4-Slice Canvas Identity Build (.lua-build) */}
      <section className="mx-auto w-full max-w-[1320px] px-5 sm:px-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="v3-mono flex flex-wrap items-center gap-2 text-[11px] tracking-[0.14em] uppercase">
            <span className="text-[#D8B4FE]">FIG. 05.1A</span>
            <span className="text-[#A4A2A9]">
              · 4-Slice Canvas Identity Build
            </span>
          </div>
          <span className="v3-mono text-[10px] tracking-[0.14em] text-[#B4A1FB] uppercase">
            {prefersReducedMotion
              ? "FINAL LOCKUP · REDUCED MOTION"
              : "SCROLL TO SCRUB IDENTITY"}
          </span>
        </div>

        <div
          ref={buildTrackRef}
          className={
            prefersReducedMotion ? "relative h-auto w-full" : "relative h-[215vh] w-full"
          }
        >
          <div
            ref={buildStageRef}
            className={
              prefersReducedMotion
                ? "relative flex h-[480px] min-h-[460px] w-full items-center justify-center overflow-hidden rounded-xl border border-[#EDECF1]/14 bg-[#040306]"
                : "sticky top-14 flex h-[calc(100svh-3.5rem)] min-h-[460px] w-full items-center justify-center overflow-hidden rounded-xl border border-[#EDECF1]/14 bg-[#040306] sm:top-16 sm:h-[calc(100svh-4rem)]"
            }
          >
            <canvas
              ref={buildCanvasRef}
              aria-hidden="true"
              className="block size-full"
            />
            <span className="sr-only">
              Four-column palette identity sequence wiping Void, Midnight,
              Lavender, and Canvas slices with contrast-inverted VISION.AI
              typography before collapsing into Void with a lavender radial
              aura.
            </span>

            {/* Top HUD telemetry bar */}
            <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex flex-wrap items-center justify-between gap-2 sm:inset-x-6">
              <span
                ref={buildPhaseLabelRef}
                className="v3-mono rounded border border-[#EDECF1]/18 bg-[#040306]/78 px-2.5 py-1 text-[10px] tracking-[0.14em] text-[#EDECF1] uppercase backdrop-blur-sm"
              >
                {prefersReducedMotion
                  ? "03 / LAVENDER AURA BLOOM"
                  : "01 / 4-SLICE PALETTE WIPE"}
              </span>

              <div className="flex items-center gap-2.5 rounded border border-[#EDECF1]/18 bg-[#040306]/78 px-2.5 py-1 backdrop-blur-sm">
                <div className="h-1 w-16 overflow-hidden rounded-full bg-[#EDECF1]/18">
                  <div
                    ref={buildBarFillRef}
                    className="h-full w-full origin-left bg-[#D8B4FE]"
                    style={{
                      transform: prefersReducedMotion
                        ? "scaleX(1)"
                        : "scaleX(0)",
                    }}
                  />
                </div>
                <span
                  ref={buildPctLabelRef}
                  className="v3-mono text-[10px] tracking-[0.14em] text-[#D8B4FE]"
                >
                  {prefersReducedMotion ? "100%" : "000%"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2B. FIG. 05.1B — Pointer-Tracked Radial Spotlight Reticle (.lua-logo) */}
      <section
        ref={reticleSectionRef}
        className="mx-auto w-full max-w-[1320px] px-5 sm:px-10"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="v3-mono flex flex-wrap items-center gap-2 text-[11px] tracking-[0.14em] uppercase">
            <span className="text-[#D8B4FE]">FIG. 05.1B</span>
            <span className="text-[#A4A2A9]">
              · Pointer-Tracked Radial Spotlight Reticle
            </span>
          </div>

          <div
            role="group"
            aria-label="Identity stage inspection mode"
            className="inline-flex rounded border border-[#EDECF1]/16 bg-[#140C23]/80 p-1"
          >
            <button
              type="button"
              onClick={() => handleToggleMode("spec")}
              aria-pressed={stageMode === "spec"}
              className={`v3-mono cursor-pointer rounded px-3 py-1.5 text-[10px] tracking-[0.12em] uppercase transition-colors ${
                stageMode === "spec"
                  ? "bg-[#B4A1FB] font-bold text-[#040306]"
                  : "text-[#A4A2A9] hover:text-[#EDECF1]"
              }`}
            >
              Brand Spec
            </button>
            <button
              type="button"
              onClick={() => handleToggleMode("scan")}
              aria-pressed={stageMode === "scan"}
              className={`v3-mono cursor-pointer rounded px-3 py-1.5 text-[10px] tracking-[0.12em] uppercase transition-colors ${
                stageMode === "scan"
                  ? "bg-[#D8B4FE] font-bold text-[#040306]"
                  : "text-[#A4A2A9] hover:text-[#EDECF1]"
              }`}
            >
              Gemini Vision Scan
            </button>
          </div>
        </div>

        <div
          ref={reticleStageRef}
          onPointerMove={handleReticlePointerMove}
          onPointerLeave={handleReticlePointerLeave}
          className="relative overflow-hidden rounded-xl border border-[#EDECF1]/14 bg-[#040306] px-6 py-14 sm:px-10 sm:py-20"
        >
          {/* Atmospheric background */}
          <div
            className="pointer-events-none absolute inset-0 opacity-85"
            style={{
              background:
                stageMode === "scan"
                  ? "radial-gradient(ellipse 72% 65% at 50% 45%, rgba(216,180,254,0.18) 0%, rgba(20,12,35,0.68) 48%, #040306 100%)"
                  : "radial-gradient(ellipse 72% 65% at 50% 45%, rgba(180,161,251,0.12) 0%, rgba(20,12,35,0.45) 48%, #040306 100%)",
            }}
          />
          <div className="v3-bg-grid pointer-events-none absolute inset-0 opacity-50" />

          {/* Pointer-tracked 210px radial spotlight revealing hidden technical guides & vision tokens */}
          <div
            ref={spotlightLayerRef}
            aria-hidden="true"
            className="cd-spotlight-guides pointer-events-none absolute inset-0 z-[5]"
            style={
              {
                "--gx": "50%",
                "--gy": "50%",
                "--gr": "210px",
              } as CSSProperties
            }
          >
            {/* Illuminated construction blueprint SVG */}
            <svg
              viewBox="0 0 1000 460"
              preserveAspectRatio="none"
              className="size-full"
            >
              <defs>
                <pattern
                  id="lua-spot-grid"
                  width="32"
                  height="32"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 32 0 L 0 0 0 32"
                    fill="none"
                    stroke="rgba(216, 180, 254, 0.28)"
                    strokeWidth="0.75"
                  />
                </pattern>
              </defs>
              <rect width="1000" height="460" fill="url(#lua-spot-grid)" />
              {/* Diagonal construction vectors */}
              <line
                x1="0"
                y1="0"
                x2="1000"
                y2="460"
                stroke="rgba(180, 161, 251, 0.35)"
                strokeDasharray="6 6"
                strokeWidth="1"
              />
              <line
                x1="1000"
                y1="0"
                x2="0"
                y2="460"
                stroke="rgba(180, 161, 251, 0.35)"
                strokeDasharray="6 6"
                strokeWidth="1"
              />
              {/* Precision center axes */}
              <line
                x1="500"
                y1="0"
                x2="500"
                y2="460"
                stroke="rgba(216, 180, 254, 0.55)"
                strokeWidth="1"
              />
              <line
                x1="0"
                y1="230"
                x2="1000"
                y2="230"
                stroke="rgba(216, 180, 254, 0.55)"
                strokeWidth="1"
              />
              {/* Bounding construction rectangles */}
              <rect
                x="230"
                y="84"
                width="540"
                height="292"
                fill="rgba(180, 161, 251, 0.06)"
                stroke="rgba(216, 180, 254, 0.72)"
                strokeDasharray="8 5"
                strokeWidth="1.2"
              />
              <rect
                x="140"
                y="46"
                width="720"
                height="368"
                fill="none"
                stroke="rgba(180, 161, 251, 0.42)"
                strokeWidth="1"
              />
            </svg>

            {/* Hidden spotlight-illuminated vision token overlays */}
            <div className="v3-mono absolute top-14 left-8 hidden rounded border border-[#D8B4FE]/65 bg-[#140C23]/92 px-2.5 py-1 text-[10px] tracking-[0.14em] text-[#D8B4FE] uppercase sm:block">
              TOKEN_01 · USB-C PD
            </div>
            <div className="v3-mono absolute top-14 right-8 hidden rounded border border-[#D8B4FE]/65 bg-[#140C23]/92 px-2.5 py-1 text-[10px] tracking-[0.14em] text-[#D8B4FE] uppercase sm:block">
              TOKEN_02 · Matte Aluminum
            </div>
            <div className="v3-mono absolute bottom-12 left-10 hidden rounded border border-[#B4A1FB]/65 bg-[#140C23]/92 px-2.5 py-1 text-[10px] tracking-[0.14em] text-[#EDECF1] uppercase sm:block">
              TOKEN_03 · 65% Form Factor
            </div>
            <div className="v3-mono absolute right-10 bottom-12 hidden rounded border border-[#B4A1FB]/65 bg-[#140C23]/92 px-2.5 py-1 text-[10px] tracking-[0.14em] text-[#EDECF1] uppercase sm:block">
              GRID · 128PX · 420×116
            </div>
          </div>

          {/* Concentric dashed SVG reticle rings drawing in via strokeDashoffset 1 -> 0 */}
          <svg
            aria-hidden="true"
            viewBox="0 0 420 420"
            className="pointer-events-none absolute top-1/2 left-1/2 z-[6] size-[340px] -translate-x-1/2 -translate-y-1/2 sm:size-[440px]"
          >
            <defs>
              <mask id="lua-reticle-mask-outer">
                <circle
                  ref={reticleRingOuterRef}
                  cx="210"
                  cy="210"
                  r="196"
                  pathLength={1}
                  fill="none"
                  stroke="#fff"
                  strokeWidth="4"
                  strokeDasharray="1"
                  strokeDashoffset={prefersReducedMotion ? 0 : 1}
                  transform="rotate(-90 210 210)"
                />
              </mask>
              <mask id="lua-reticle-mask-mid">
                <circle
                  ref={reticleRingMidRef}
                  cx="210"
                  cy="210"
                  r="150"
                  pathLength={1}
                  fill="none"
                  stroke="#fff"
                  strokeWidth="4"
                  strokeDasharray="1"
                  strokeDashoffset={prefersReducedMotion ? 0 : 1}
                  transform="rotate(45 210 210)"
                />
              </mask>
              <mask id="lua-reticle-mask-inner">
                <circle
                  ref={reticleRingInnerRef}
                  cx="210"
                  cy="210"
                  r="102"
                  pathLength={1}
                  fill="none"
                  stroke="#fff"
                  strokeWidth="4"
                  strokeDasharray="1"
                  strokeDashoffset={prefersReducedMotion ? 0 : 1}
                  transform="rotate(180 210 210)"
                />
              </mask>
            </defs>
            <circle
              cx="210"
              cy="210"
              r="196"
              fill="none"
              stroke="rgba(180, 161, 251, 0.36)"
              strokeWidth="1.2"
              strokeDasharray="8 6"
              mask="url(#lua-reticle-mask-outer)"
            />
            <circle
              cx="210"
              cy="210"
              r="150"
              fill="none"
              stroke="rgba(216, 180, 254, 0.5)"
              strokeWidth="1.25"
              strokeDasharray="5 5"
              mask="url(#lua-reticle-mask-mid)"
            />
            <circle
              cx="210"
              cy="210"
              r="102"
              fill="none"
              stroke="rgba(237, 236, 241, 0.28)"
              strokeWidth="1"
              strokeDasharray="3 5"
              mask="url(#lua-reticle-mask-inner)"
            />
          </svg>

          {/* Figma Guide Lines */}
          <div className="v3-intro-guide-h top-[24%]" />
          <div className="v3-intro-guide-h bottom-[24%]" />
          <div className="v3-intro-guide-v left-[12%] sm:left-[18%]" />
          <div className="v3-intro-guide-v right-[12%] sm:right-[18%]" />

          {/* Top-left & top-right live telemetry tags */}
          <div className="v3-mono relative z-10 mb-8 flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[0.14em] uppercase">
            <span className="rounded border border-[#EDECF1]/14 bg-[#140C23]/85 px-2.5 py-1 text-[#A4A2A9]">
              {stageMode === "scan"
                ? "RETICLE: ACTIVE · MULTIMODAL"
                : "FRAME: 420 × 116 · SATOSHI BLACK"}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span
                ref={reticleCoordsRef}
                className="rounded border border-[#EDECF1]/16 bg-[#040306]/85 px-2.5 py-1 text-[#EDECF1]/85"
              >
                X 50% · Y 50%
              </span>
              {stageMode === "scan" ? (
                <span className="rounded border border-[#D8B4FE]/50 bg-[#D8B4FE]/18 px-2.5 py-1 font-bold text-[#D8B4FE]">
                  98.4% VISUAL MATCH
                </span>
              ) : (
                <span className="rounded border border-[#B4A1FB]/40 bg-[#B4A1FB]/12 px-2.5 py-1 text-[#B4A1FB]">
                  SPOTLIGHT 210PX · MOVE POINTER
                </span>
              )}
            </div>
          </div>

          {/* Center Framed Wordmark */}
          <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center justify-center py-4">
            <div
              className={`relative w-full max-w-[440px] border px-5 py-6 text-center transition-all duration-500 sm:px-10 sm:py-9 ${
                stageMode === "scan"
                  ? "border-[#D8B4FE]/85 bg-[#140C23]/75 shadow-[0_0_48px_rgba(216,180,254,0.16)]"
                  : "border-[#B4A1FB]/70 bg-[#040306]/70"
              }`}
            >
              {/* Figma 4 corner handles */}
              <i aria-hidden="true" className="v3-intro-handle -top-1 -left-1" />
              <i aria-hidden="true" className="v3-intro-handle -top-1 -right-1" />
              <i aria-hidden="true" className="v3-intro-handle -bottom-1 -left-1" />
              <i aria-hidden="true" className="v3-intro-handle -right-1 -bottom-1" />

              {/* Animated Bounding-Box Reticle overlay in Vision Scan mode */}
              {stageMode === "scan" && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 rounded-sm border border-dashed border-[#D8B4FE]/45 sm:-inset-3"
                >
                  <span className="absolute top-0 left-0 size-3.5 border-t-2 border-l-2 border-[#D8B4FE]" />
                  <span className="absolute top-0 right-0 size-3.5 border-t-2 border-r-2 border-[#D8B4FE]" />
                  <span className="absolute bottom-0 left-0 size-3.5 border-b-2 border-l-2 border-[#D8B4FE]" />
                  <span className="absolute right-0 bottom-0 size-3.5 border-r-2 border-b-2 border-[#D8B4FE]" />
                  <span className="absolute top-1/2 -left-1.5 h-px w-3 bg-[#D8B4FE]/80 sm:-left-2 sm:w-4" />
                  <span className="absolute top-1/2 -right-1.5 h-px w-3 bg-[#D8B4FE]/80 sm:-right-2 sm:w-4" />
                  <span className="motion-safe:animate-pulse absolute inset-x-2 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[#D8B4FE]/65 to-transparent" />
                </div>
              )}

              <span className="v3-mono mb-2 block text-[10px] tracking-[0.18em] text-[#B4A1FB] uppercase">
                GEMINI VISION · AI COMMERCE
              </span>

              {/* Masked wordmark slice rise */}
              <div className="overflow-hidden py-1">
                <div
                  ref={reticleWordmarkRef}
                  className="text-4xl leading-none font-black tracking-[-0.045em] text-[#EDECF1] uppercase sm:text-6xl md:text-7xl"
                >
                  VISION<span className="text-[#D8B4FE]">.</span>AI
                </div>
              </div>

              {stageMode === "spec" ? (
                <div className="v3-mono mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10px] tracking-[0.12em] text-[#A4A2A9] uppercase">
                  <span>TRACKING -0.045EM</span>
                  <span aria-hidden="true">·</span>
                  <span>BASELINE LOCKED</span>
                </div>
              ) : (
                <div className="v3-mono mt-4 inline-flex items-center gap-2 rounded-full border border-[#D8B4FE]/35 bg-[#040306]/80 px-3 py-1 text-[10px] tracking-[0.12em] text-[#D8B4FE] uppercase">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  <span>OBJECT BOUNDING LOCKED · 180MS</span>
                </div>
              )}
            </div>

            {/* Bottom Token Bar */}
            <div className="mt-8 flex min-h-[34px] flex-wrap items-center justify-center gap-2">
              {stageMode === "scan" ? (
                VISION_TOKENS.map((token) => (
                  <span
                    key={token}
                    className="v3-mono rounded border border-[#D8B4FE]/35 bg-[#140C23]/90 px-3 py-1 text-[10px] tracking-[0.12em] text-[#EDECF1] uppercase"
                  >
                    <span className="mr-1.5 text-[#D8B4FE]">#</span>
                    {token}
                  </span>
                ))
              ) : (
                <span className="v3-mono text-[10px] tracking-[0.14em] text-[#A4A2A9] uppercase">
                  Move pointer to inspect construction guides or switch to
                  Gemini Vision Scan
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Narrative block — The Challenge */}
      <NarrativeBlock
        eyebrow="The challenge"
        indexLabel="02 /"
        body={study.challenge}
      />

      {/* 4. FIG. 05.2 — Full-Bleed Radial clip-path: circle() Palette Flood (.lua-flood) */}
      <section className="w-full">
        <div className="mx-auto mb-4 flex max-w-[1320px] flex-wrap items-center justify-between gap-2 px-5 sm:px-10">
          <div className="v3-mono flex flex-wrap items-center gap-2 text-[11px] tracking-[0.14em] uppercase">
            <span className="text-[#D8B4FE]">FIG. 05.2</span>
            <span className="text-[#A4A2A9]">
              · 04 tones · hover to flood · click to copy
            </span>
          </div>
          <span className="v3-mono text-[10px] tracking-[0.14em] text-[#A4A2A9] uppercase">
            {copiedHex ? `COPIED ${copiedHex}` : "RADIAL CLIP-PATH FLOOD"}
          </span>
        </div>

        <span className="sr-only" role="status" aria-live="polite">
          {copiedHex ? `Copied ${copiedHex} to clipboard` : ""}
        </span>

        {/* Dedicated Radial Flood Preview Stage */}
        <div
          ref={floodStageRef}
          className="relative overflow-hidden border-t border-[#EDECF1]/14"
        >
          {/* Base background color layer */}
          <div
            ref={floodBaseRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: swatches[0].hex }}
          />
          {/* GSAP clip-path: circle() expanding wash layer */}
          <div
            ref={floodLayerRef}
            aria-hidden="true"
            className="cd-flood-layer"
            style={{ backgroundColor: swatches[0].hex }}
          />

          <div
            className={`relative z-10 mx-auto flex min-h-[210px] max-w-[1320px] flex-col justify-between gap-6 px-5 py-8 transition-colors duration-300 sm:min-h-[240px] sm:flex-row sm:items-end sm:px-10 sm:py-10 ${floodInkClass}`}
          >
            <div>
              <div
                className={`v3-mono text-[10px] tracking-[0.16em] uppercase ${floodSubInkClass}`}
              >
                0{activeSwatchIdx + 1} / {activeSwatch.role}
              </div>
              <div className="mt-1.5 text-4xl leading-none font-black tracking-[-0.04em] sm:text-6xl">
                {activeSwatch.name}
              </div>
              <div
                className={`v3-mono mt-2 text-xs tracking-[0.14em] uppercase ${floodSubInkClass}`}
              >
                {activeSwatch.hex} · INK {swatchContrast.primaryInk}
              </div>
            </div>

            {/* Live WCAG 2.1 Contrast Telemetry */}
            <div className="flex flex-wrap items-end gap-3 sm:justify-end">
              <div
                className={`rounded-lg border px-4 py-3 backdrop-blur-sm ${floodPillClass}`}
              >
                <div className="v3-mono text-[9px] tracking-[0.14em] uppercase opacity-75">
                  WCAG 2.1 CONTRAST
                </div>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span className="v3-mono text-2xl font-black tracking-tight sm:text-3xl">
                    {swatchContrast.againstPrimary.ratio.toFixed(1)}:1
                  </span>
                  <span className="v3-mono rounded border border-current/35 px-2 py-0.5 text-[10px] font-bold tracking-[0.14em] uppercase">
                    {swatchContrast.againstPrimary.grade}
                  </span>
                </div>
                <div className="v3-mono mt-1.5 flex items-center gap-3 text-[9px] tracking-[0.1em] uppercase opacity-75">
                  <span>VS VOID {swatchContrast.againstVoid.ratio.toFixed(1)}:1</span>
                  <span>·</span>
                  <span>
                    VS CANVAS {swatchContrast.againstCanvas.ratio.toFixed(1)}:1
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Expandable Swatch Columns */}
        <div className="grid w-full grid-cols-2 border-y border-[#EDECF1]/14 sm:flex sm:flex-row">
          {swatches.map((swatch, idx) => {
            const isActive = activeSwatchIdx === idx;
            const isCopied = copiedHex === swatch.hex;
            const inkClass = swatch.light
              ? "text-[#040306]"
              : "text-[#EDECF1]";
            const subInkClass = swatch.light
              ? "text-[#040306]/70"
              : "text-[#A4A2A9]";
            const badgeClass = swatch.light
              ? "border-[#040306]/30 bg-[#040306] text-[#EDECF1]"
              : "border-[#D8B4FE]/60 bg-[#D8B4FE] text-[#040306]";

            return (
              <button
                key={swatch.hex}
                ref={(el) => {
                  swatchBtnRefs.current[idx] = el;
                }}
                type="button"
                onMouseEnter={() => triggerPaletteFlood(idx)}
                onFocus={() => triggerPaletteFlood(idx)}
                onClick={() => void handleCopyHex(swatch.hex, idx)}
                data-cursor="COPY"
                aria-label={`Copy ${swatch.name} color ${swatch.hex}`}
                aria-pressed={isActive}
                style={{ backgroundColor: swatch.hex }}
                className={`group relative flex min-h-[180px] cursor-pointer flex-col justify-between border-r border-b border-[#EDECF1]/12 p-5 text-left transition-[flex-grow,transform] duration-500 ease-out last:border-r-0 hover:z-10 sm:min-h-[240px] sm:border-b-0 sm:p-7 ${
                  isActive ? "sm:flex-[1.65]" : "sm:flex-1"
                } ${inkClass}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`v3-mono text-[10px] tracking-[0.14em] uppercase ${subInkClass}`}
                  >
                    {swatch.role}
                  </span>
                  {isCopied ? (
                    <span
                      className={`v3-mono rounded px-2 py-0.5 text-[9px] font-bold tracking-[0.14em] uppercase ${badgeClass}`}
                    >
                      COPIED
                    </span>
                  ) : (
                    <span
                      className={`v3-mono text-[9px] tracking-[0.12em] uppercase transition-opacity ${
                        isActive
                          ? "opacity-90"
                          : "opacity-0 group-hover:opacity-80 group-focus-visible:opacity-100"
                      } ${subInkClass}`}
                    >
                      COPY
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-xl font-black tracking-tight sm:text-2xl">
                    {swatch.name}
                  </div>
                  <div
                    className={`v3-mono mt-1 text-xs tracking-[0.1em] uppercase ${subInkClass}`}
                  >
                    {swatch.hex}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. FIG. 05.3 — Asymmetric 3D Tilt Split Showcase (.lua-posts) */}
      <section
        ref={postsSectionRef}
        className="mx-auto w-full max-w-[1320px] px-5 sm:px-10"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="v3-mono flex flex-wrap items-center gap-2 text-[11px] tracking-[0.14em] uppercase">
            <span className="text-[#D8B4FE]">FIG. 05.3</span>
            <span className="text-[#A4A2A9]">
              · 02 formats · visual search &amp; live socket.io chat
            </span>
          </div>
          <span className="v3-mono text-[10px] tracking-[0.14em] text-[#B4A1FB] uppercase">
            SYNCED PIPELINE · 3D TILT
          </span>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 [perspective:1200px] lg:grid-cols-[0.9fr_1.1fr]">
          {/* Left Column: Visual Search Photo Selector + Reticle + Top 3 Matches */}
          <div
            ref={(el) => {
              postParallaxRefs.current[0] = el;
            }}
            className="min-w-0 will-change-transform"
          >
            <div
              ref={(el) => {
                postCardRefs.current[0] = el;
              }}
              onPointerEnter={() => handlePostPointerEnter(0)}
              onPointerMove={(e) => handlePostPointerMove(0, e)}
              onPointerLeave={() => handlePostPointerLeave(0)}
              className={`relative flex min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-[#EDECF1]/14 bg-[#0B0714] p-4 transition-opacity duration-300 will-change-transform sm:p-6 ${
                hoveredPostIdx === 1 ? "lg:opacity-60" : "opacity-100"
              }`}
            >
              <div
                ref={(el) => {
                  postSheenRefs.current[0] = el;
                }}
                aria-hidden="true"
                className="cd-tilt-sheen z-20"
              />

              <div className="relative z-10">
                <div className="v3-mono mb-3 flex items-center justify-between gap-2 text-[10px] tracking-[0.14em] uppercase">
                  <span className="text-[#D8B4FE]">
                    01 / GEMINI VISION SEARCH
                  </span>
                  <span className="text-[#A4A2A9]">
                    {activeGadget.fileName}
                  </span>
                </div>

                {/* Interactive Gadget Photo Selector */}
                <div
                  role="group"
                  aria-label="Sample gadget photos for Gemini Vision search"
                  className="grid grid-cols-1 gap-2 sm:grid-cols-3"
                >
                  {SCANNED_GADGETS.map((preset, idx) => {
                    const isActive = idx === selectedGadgetIdx;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => handleSelectGadget(idx)}
                        className={`v3-mono cursor-pointer rounded border px-3 py-2 text-left text-[10px] tracking-[0.08em] uppercase transition-colors ${
                          isActive
                            ? "border-[#D8B4FE] bg-[#D8B4FE]/18 font-bold text-[#EDECF1]"
                            : "border-[#EDECF1]/12 bg-[#040306]/70 text-[#A4A2A9] hover:border-[#B4A1FB]/45 hover:text-[#EDECF1]"
                        }`}
                      >
                        {preset.shortLabel}
                      </button>
                    );
                  })}
                </div>

                {/* SVG Visual Preview + Bounding Reticle */}
                <div className="relative mt-4 flex flex-col items-center justify-center overflow-hidden rounded-lg border border-[#D8B4FE]/35 bg-[#040306] px-4 py-6">
                  <div className="v3-bg-grid pointer-events-none absolute inset-0 opacity-60" />

                  <span className="pointer-events-none absolute top-2.5 left-2.5 size-3 border-t-2 border-l-2 border-[#D8B4FE]" />
                  <span className="pointer-events-none absolute top-2.5 right-2.5 size-3 border-t-2 border-r-2 border-[#D8B4FE]" />
                  <span className="pointer-events-none absolute bottom-2.5 left-2.5 size-3 border-b-2 border-l-2 border-[#D8B4FE]" />
                  <span className="pointer-events-none absolute right-2.5 bottom-2.5 size-3 border-r-2 border-b-2 border-[#D8B4FE]" />

                  <div className="v3-mono relative z-10 mb-2 flex w-full items-center justify-between text-[9px] tracking-[0.14em] uppercase">
                    <span className="text-[#A4A2A9]">
                      {activeGadget.detectedCategory}
                    </span>
                    <span className="rounded bg-[#D8B4FE]/20 px-2 py-0.5 font-bold text-[#D8B4FE]">
                      {activeGadget.confidence}
                    </span>
                  </div>

                  <div className="relative z-10 my-1 flex w-full justify-center">
                    <GadgetPreviewSvg gadgetId={activeGadget.id} />
                  </div>

                  <div className="relative z-10 mt-3 flex flex-wrap items-center justify-center gap-1.5">
                    {activeGadget.detectedTokens.map((tok) => (
                      <span
                        key={tok}
                        className="v3-mono rounded border border-[#EDECF1]/12 bg-[#140C23]/85 px-2 py-0.5 text-[9px] tracking-[0.1em] text-[#EDECF1]/85 uppercase"
                      >
                        {tok}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dynamic Top 3 Matched Products */}
              <div className="relative z-10 mt-4 space-y-2">
                <div className="v3-mono flex items-center justify-between text-[10px] tracking-[0.14em] text-[#A4A2A9] uppercase">
                  <span>TOP 03 CATALOG MATCHES</span>
                  <span className="text-[#D8B4FE]">TAP TO STAGE IN CART</span>
                </div>

                {activeGadget.matches.map((item) => {
                  const inCart = cartIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#EDECF1]/12 bg-[#040306]/85 px-3.5 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold text-[#EDECF1]">
                          {item.name}
                        </div>
                        <div className="v3-mono mt-0.5 flex flex-wrap items-center gap-2 text-[10px] text-[#A4A2A9]">
                          <span>{item.spec}</span>
                          <span className="text-[#D8B4FE]">
                            MATCH {item.score}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span className="v3-mono text-sm font-bold text-[#D8B4FE]">
                          {item.price}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleCartItem(item.id)}
                          aria-pressed={inCart}
                          className={`v3-mono min-h-[36px] cursor-pointer rounded border px-2.5 py-1 text-[9px] tracking-[0.12em] uppercase transition-colors ${
                            inCart
                              ? "border-[#B4A1FB] bg-[#B4A1FB] font-bold text-[#040306]"
                              : "border-[#EDECF1]/18 bg-[#140C23] text-[#EDECF1] hover:border-[#D8B4FE]"
                          }`}
                        >
                          {inCart ? "IN CART" : "+ CART"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Synchronized Live Socket.io Buyer-to-Support Chat */}
          <div
            ref={(el) => {
              postParallaxRefs.current[1] = el;
            }}
            className="min-w-0 will-change-transform"
          >
            <div
              ref={(el) => {
                postCardRefs.current[1] = el;
              }}
              onPointerEnter={() => handlePostPointerEnter(1)}
              onPointerMove={(e) => handlePostPointerMove(1, e)}
              onPointerLeave={() => handlePostPointerLeave(1)}
              className={`relative flex min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-[#EDECF1]/14 bg-[#0B0714] p-4 transition-opacity duration-300 will-change-transform sm:p-6 ${
                hoveredPostIdx === 0 ? "lg:opacity-60" : "opacity-100"
              }`}
            >
              <div
                ref={(el) => {
                  postSheenRefs.current[1] = el;
                }}
                aria-hidden="true"
                className="cd-tilt-sheen z-20"
              />

              <div className="relative z-10">
                {/* Socket.io Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDECF1]/12 pb-3.5">
                  <div>
                    <div className="v3-mono text-[10px] tracking-[0.14em] text-[#B4A1FB] uppercase">
                      02 / SOCKET.IO LIVE SUPPORT
                    </div>
                    <div className="v3-mono mt-1 text-[10px] tracking-[0.1em] text-[#A4A2A9] uppercase">
                      {activeGadget.roomId} · CONTEXT: {activeGadget.label}
                    </div>
                  </div>

                  <div className="v3-mono flex items-center gap-2 text-[10px] tracking-[0.12em] uppercase">
                    <span className="rounded border border-[#EDECF1]/14 bg-[#040306] px-2 py-0.5 text-[#A4A2A9]">
                      {activeGadget.latency}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded border border-emerald-400/35 bg-emerald-400/10 px-2.5 py-0.5 text-emerald-300">
                      <span className="size-1.5 rounded-full bg-emerald-400" />
                      ONLINE
                    </span>
                  </div>
                </div>

                {/* Context Attachment Pill */}
                <div className="v3-mono mt-4 flex flex-wrap items-center justify-between gap-2 rounded border border-[#D8B4FE]/30 bg-[#140C23]/80 px-3 py-2 text-[10px] tracking-[0.1em] uppercase">
                  <span className="text-[#D8B4FE]">
                    ATTACHED SCAN: {activeGadget.fileName}
                  </span>
                  <span className="text-[#A4A2A9]">
                    {activeGadget.matches[0]?.name}
                  </span>
                </div>

                {/* Dynamic Conversation Thread */}
                <div className="mt-4 space-y-3">
                  {activeGadget.chatThread.map((msg) => {
                    const isSupport = msg.sender === "support";
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isSupport ? "items-end" : "items-start"
                        }`}
                      >
                        <div className="v3-mono mb-1 flex items-center gap-2 text-[9px] tracking-[0.12em] text-[#A4A2A9] uppercase">
                          <span>{msg.role}</span>
                          <span>·</span>
                          <span>{msg.time}</span>
                        </div>
                        <div
                          className={`max-w-[92%] rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed sm:max-w-[86%] ${
                            isSupport
                              ? "border-[#B4A1FB]/45 bg-[#B4A1FB]/14 text-[#EDECF1]"
                              : "border-[#EDECF1]/12 bg-[#140C23]/90 text-[#EDECF1]/90"
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Socket.io Footer Telemetry + Cart Count */}
              <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#EDECF1]/12 pt-3.5">
                <span className="v3-mono text-[10px] tracking-[0.12em] text-[#A4A2A9] uppercase">
                  NEXT.JS · NODE.JS · SOCKET.IO
                </span>
                <span className="v3-mono rounded border border-[#B4A1FB]/45 bg-[#B4A1FB]/14 px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-[#D8B4FE] uppercase">
                  CART ({cartIds.length})
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Narrative block — The Result */}
      <NarrativeBlock
        eyebrow="The result"
        indexLabel="03 /"
        body={study.result}
      />
    </div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CaseStudy } from "@/app/version-2/data/v2-portfolio";
import { WORK_METRICS } from "../data/v3-data";
import { FlipText } from "./flip-text";
import { V3FlexCarousel, type FlexCarouselSlide } from "./v3-flex-carousel";
import { V3WorkReel } from "./v3-work-reels";

/**
 * Drop real screenshot paths (e.g. "/work/youmed-1.webp") into each project's
 * array whenever ready. Any `null` slot renders a sleek editorial frame.
 */
export const WORK_GALLERY_IMAGES: Record<string, Array<string | null>> = {
  youmed: [
    "/work/youmed-1.png",
    "/work/youmed-2.png",
    "/work/youmed-3.png",
    "/work/youmed-4.png",
    "/work/youmed-5.png",
  ],
  "doctor-workspace": [null, null, null, null, null],
  y360: [null, null, null, null, null],
  "kcb-portal": [null, null, null, null, null],
  "ecommerce-ai": [null, null, null, null, null],
};

const YOUMED_SLIDE_META: ReadonlyArray<{
  label: string;
  sublabel: string;
  dimensions: string;
}> = [
  {
    label: "YouMed · Home & Triage",
    sublabel: "Symptom routing & specialty search",
    dimensions: "784 × 1392",
  },
  {
    label: "YouMed · Hospital Booking",
    sublabel: "Official hospital queue slots",
    dimensions: "784 × 1392",
  },
  {
    label: "YouMed · Doctor Discovery",
    sublabel: "Verified profiles & credentials",
    dimensions: "784 × 1392",
  },
  {
    label: "YouMed · Video Consult",
    sublabel: "Real-time telemedicine visits",
    dimensions: "784 × 1392",
  },
  {
    label: "YouMed · Pharmacy Store",
    sublabel: "Prescriptions & health essentials",
    dimensions: "784 × 1392",
  },
];

interface V3WorkShowcaseProps {
  project: CaseStudy;
  total: number;
  onOpenCase: (slug: string) => void;
  onSoundClick?: () => void;
}

export function V3WorkShowcase({
  project,
  total,
  onOpenCase,
  onSoundClick,
}: V3WorkShowcaseProps) {
  const isFlexCarousel = project.index === 1;
  const isReversed = project.index % 2 === 0;
  const [activeSlot, setActiveSlot] = useState(isFlexCarousel ? 0 : 2);
  const [isMediaHovered, setIsMediaHovered] = useState(false);

  const tiltRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const tiltStateRef = useRef({
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    rafId: 0,
    active: false,
  });

  const startTiltLoop = useCallback(() => {
    const state = tiltStateRef.current;
    if (state.rafId) return;

    const step = () => {
      const el = tiltRef.current;
      if (!el) {
        state.rafId = 0;
        return;
      }

      state.currentX += (state.targetX - state.currentX) * 0.12;
      state.currentY += (state.targetY - state.currentY) * 0.12;

      el.style.transform = `perspective(1000px) rotateX(${state.currentX.toFixed(2)}deg) rotateY(${state.currentY.toFixed(2)}deg)`;

      const settled =
        !state.active &&
        Math.abs(state.currentX) < 0.03 &&
        Math.abs(state.currentY) < 0.03;

      if (settled) {
        state.currentX = 0;
        state.currentY = 0;
        el.style.transform = "";
        state.rafId = 0;
        return;
      }

      state.rafId = requestAnimationFrame(step);
    };

    state.rafId = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    const state = tiltStateRef.current;
    return () => {
      if (state.rafId) cancelAnimationFrame(state.rafId);
    };
  }, []);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const nx = px / rect.width - 0.5; // -0.5 -> +0.5
    const ny = py / rect.height - 0.5; // -0.5 -> +0.5

    // Subtle ~6deg max 3D tilt following cursor
    const maxTilt = 6;
    const state = tiltStateRef.current;
    state.targetX = -ny * maxTilt * 2;
    state.targetY = nx * maxTilt * 2;
    state.active = true;

    if (spotlightRef.current) {
      spotlightRef.current.style.background = `radial-gradient(420px circle at ${px.toFixed(1)}px ${py.toFixed(1)}px, rgba(180, 161, 251, 0.24), transparent 64%)`;
    }

    startTiltLoop();
  };

  const handleStageEnter = () => {
    setIsMediaHovered(true);
    tiltStateRef.current.active = true;
  };

  const handleStageLeave = () => {
    setIsMediaHovered(false);
    const state = tiltStateRef.current;
    state.active = false;
    state.targetX = 0;
    state.targetY = 0;
    startTiltLoop();
  };

  const metric = useMemo(
    () =>
      WORK_METRICS[project.slug] ?? {
        badge: `FIG. ${String(project.index).padStart(2, "0")}`,
        statValue: "PROD",
        statLabel: project.category,
        tint: "#B4A1FB",
      },
    [project.slug, project.index, project.category]
  );

  const slots = useMemo(
    () => WORK_GALLERY_IMAGES[project.slug] ?? [null, null, null, null, null],
    [project.slug]
  );

  const flexSlides = useMemo<FlexCarouselSlide[]>(
    () =>
      slots.map((src, idx) => {
        if (project.slug === "youmed") {
          const meta = YOUMED_SLIDE_META[idx % YOUMED_SLIDE_META.length];
          return {
            src,
            label: meta.label,
            sublabel: meta.sublabel,
            metric:
              idx === 0 ? metric.statValue : String(idx + 1).padStart(2, "0"),
            dimensions: meta.dimensions,
          };
        }
        const node = project.diagramNodes[idx % project.diagramNodes.length];
        return {
          src,
          label: node?.label ?? `Screen ${String(idx + 1).padStart(2, "0")}`,
          sublabel: node?.sublabel,
          metric: idx === 0 ? metric.statValue : String(idx + 1).padStart(2, "0"),
        };
      }),
    [slots, project.slug, project.diagramNodes, metric.statValue]
  );

  const shortName = project.title.split("—")[0].trim();

  return (
    <article
      data-work-card=""
      className={`grid gap-10 py-16 will-change-transform lg:min-h-screen lg:items-center lg:gap-12 lg:py-24 ${
        isReversed
          ? "lg:grid-cols-[0.62fr_0.38fr]"
          : "lg:grid-cols-[0.38fr_0.62fr]"
      }`}
    >
      {/* Info Column: Editorial Metadata & CTA (Left on odd items, Right on even items) */}
      <div
        className={`flex flex-col items-start ${
          isReversed ? "lg:order-2" : "lg:order-1"
        }`}
      >
        <div className="v3-mono text-[11px] tracking-[0.18em]">
          <span className="text-[#EDECF1]">
            {String(project.index).padStart(2, "0")}
          </span>
          <span className="text-[#A4A2A9]/60">
            {" "}
            / {String(total).padStart(2, "0")}
          </span>
        </div>

        <h3 className="v3-flip-trigger group/title mt-3 text-[clamp(2.1rem,4.1vw,3.9rem)] leading-[0.94] font-black tracking-[-0.04em] text-[#EDECF1] uppercase">
          <button
            type="button"
            onClick={() => {
              onSoundClick?.();
              onOpenCase(project.slug);
            }}
            data-cursor="Open"
            className="relative inline-block pb-1.5 text-left uppercase"
          >
            <FlipText text={shortName} backClassName="text-[#B4A1FB]" />
            <span
              aria-hidden="true"
              className={`block h-[2px] w-full origin-left bg-[#B4A1FB] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isMediaHovered
                  ? "scale-x-100"
                  : "scale-x-0 group-hover/title:scale-x-100"
              }`}
            />
          </button>
        </h3>

        <div className="my-5 h-px w-full bg-[#EDECF1]/12" />

        {/* 2-row Key-Value Metadata Grid */}
        <dl className="v3-mono grid w-full grid-cols-[76px_1fr] gap-x-4 gap-y-2.5 text-[10px] tracking-[0.14em] uppercase">
          <dt className="text-[#A4A2A9]/75">TYPE</dt>
          <dd className="flex flex-wrap items-center gap-2 text-[#EDECF1]">
            <span>{project.category}</span>
            <span className="border border-[#EDECF1]/20 px-1.5 py-0.5 text-[9px] text-[#A4A2A9]">
              {project.role}
            </span>
          </dd>

          <dt className="text-[#A4A2A9]/75">STACK</dt>
          <dd className="text-[#EDECF1]/90">{project.stack.join(", ")}</dd>
        </dl>

        <p className="mt-5 max-w-[40ch] text-sm leading-relaxed text-[#A4A2A9]">
          {project.summary}
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => {
              onSoundClick?.();
              onOpenCase(project.slug);
            }}
            data-cursor="Open"
            data-magnetic="0.18"
            className={`v3-flip-trigger v3-mono border px-5 py-3 text-[11px] tracking-[0.16em] uppercase transition-all duration-300 ${
              isMediaHovered
                ? "border-[#B4A1FB] bg-[#B4A1FB] font-bold text-[#040306] shadow-[0_0_28px_rgba(180,161,251,0.34)]"
                : "border-[#EDECF1]/25 bg-transparent text-[#EDECF1] hover:border-[#B4A1FB] hover:bg-[#B4A1FB] hover:text-[#040306]"
            }`}
          >
            <FlipText text="VIEW CASE →" backClassName="text-[#040306]" />
          </button>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              data-cursor="Live"
              className="v3-flip-trigger v3-mono text-[11px] tracking-[0.16em] text-[#A4A2A9] uppercase transition hover:text-[#B4A1FB]"
            >
              <FlipText text="LIVE ↗" backClassName="text-[#B4A1FB]" />
            </a>
          )}
        </div>
      </div>

      {/* Showcase Column: Framed 3D Stage (Right on odd items, Left on even items) */}
      <div className={isReversed ? "lg:order-1" : "lg:order-2"}>
        <div className="v3-mono mb-3 flex items-center justify-between text-[11px] tracking-[0.12em] text-[#A4A2A9]">
          <span>
            FIG. {String(project.index).padStart(2, "0")} — {shortName}
          </span>
          <span className="hidden text-[10px] text-[#A4A2A9]/65 sm:inline">
            {project.industry}
          </span>
        </div>

        {isFlexCarousel ? (
          <div
            ref={tiltRef}
            data-figma-frame=""
            onPointerEnter={handleStageEnter}
            onPointerMove={handleStagePointerMove}
            onPointerLeave={handleStageLeave}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSoundClick?.();
                onOpenCase(project.slug);
              }
            }}
            aria-label={`Open ${project.title} case study`}
            className={`group relative h-[340px] w-full overflow-hidden border bg-[#08060D] transition-[border-color,box-shadow] duration-500 will-change-transform sm:h-[410px] lg:h-[min(66vh,43vw)] ${
              isMediaHovered
                ? "border-[#EDECF1]/65 shadow-[0_0_52px_rgba(180,161,251,0.18)]"
                : "border-[#EDECF1]/16"
            }`}
          >
            {/* Cursor-tracking lavender spotlight */}
            <div
              ref={spotlightRef}
              className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-300 ${
                isMediaHovered ? "opacity-100" : "opacity-0"
              }`}
              aria-hidden="true"
            />

            <V3FlexCarousel
              slides={flexSlides}
              accentColor={metric.tint}
              hovered={isMediaHovered}
              variant="card"
              onActiveChange={setActiveSlot}
              onCardClick={() => {
                onSoundClick?.();
                onOpenCase(project.slug);
              }}
            />

            {/* Bottom-left live reel stage caption matching Items 02-05 */}
            <div className="v3-mono pointer-events-none absolute bottom-3.5 left-4 z-30 border border-[#EDECF1]/16 bg-[#08060D]/85 px-2.5 py-1 text-[10px] tracking-[0.12em] text-[#EDECF1]/85 backdrop-blur-sm">
              {shortName} / screen {String(activeSlot + 1).padStart(2, "0")} of{" "}
              {String(slots.length).padStart(2, "0")}
            </div>

            {/* Subtle bottom-right desktop interaction hint */}
            <div className="v3-mono pointer-events-none absolute right-4 bottom-3.5 z-30 hidden text-[9px] tracking-[0.16em] text-[#A4A2A9]/65 uppercase sm:inline">
              DRAG · CLICK TO OPEN
            </div>
          </div>
        ) : (
        <div
          ref={tiltRef}
          data-figma-frame=""
          onPointerEnter={handleStageEnter}
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStageLeave}
          onClick={() => {
            onSoundClick?.();
            onOpenCase(project.slug);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSoundClick?.();
              onOpenCase(project.slug);
            }
          }}
          data-cursor="Open"
          aria-label={`Open ${project.title} case study`}
          className={`group relative h-[340px] w-full overflow-hidden border bg-[#08060D] transition-[border-color,box-shadow] duration-500 will-change-transform sm:h-[410px] lg:h-[min(66vh,43vw)] ${
            isMediaHovered
              ? "border-[#EDECF1]/65 shadow-[0_0_52px_rgba(180,161,251,0.18)]"
              : "border-[#EDECF1]/16"
          }`}
        >
          {/* Cursor-tracking lavender spotlight */}
          <div
            ref={spotlightRef}
            className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-300 ${
              isMediaHovered ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden="true"
          />

          {/* Bespoke animated showcase reel matching diegogomes.nl items 02-05 */}
          <V3WorkReel
            project={project}
            hovered={isMediaHovered}
            tintColor={metric.tint}
          />
        </div>
        )}
      </div>
    </article>
  );
}

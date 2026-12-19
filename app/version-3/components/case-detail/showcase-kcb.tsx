"use client";

import type React from "react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { soundEngine } from "@/app/version-2/components/audio-engine";
import type { V3CaseStudyDetail } from "../../data/v3-case-studies";
import { clamp01 } from "./case-motion";
import {
  useCaseScrollFrame,
  usePrefersReducedMotion,
} from "./case-motion-hooks";
import {
  ROADMAP_LANDSCAPE_POINTS,
  ROADMAP_PORTRAIT_POINTS,
  buildHexPoints,
  buildRoadmapCurves,
  computeFidelityPercent,
  computeScrollSplitPos,
  sampleRoadmapProgress,
} from "./showcase-media-math";

export interface ShowcaseKcbProps {
  study: V3CaseStudyDetail;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}

interface KcbFlowScreen {
  step: string;
  label: string;
  src: string;
  alt: string;
}

const KCB_FLOW_SCREENS: readonly KcbFlowScreen[] = [
  {
    step: "01",
    label: "Trang chủ",
    src: "/work/kcb/kcb-screen-1.png",
    alt: "KCB Portal homepage showing Vietnam map hero and licensed medical facility filter bar",
  },
  {
    step: "02",
    label: "Danh bạ & Bản đồ",
    src: "/work/kcb/kcb-screen-2.png",
    alt: "KCB Portal nearby licensed hospitals directory paired with interactive Goong map",
  },
  {
    step: "03",
    label: "Tin tức Bộ Y tế",
    src: "/work/kcb/kcb-screen-3.png",
    alt: "KCB Portal featured official Ministry of Health announcements and regulatory updates",
  },
  {
    step: "04",
    label: "Đăng nhập",
    src: "/work/kcb/kcb-screen-4.png",
    alt: "KCB Portal healthcare facility portal authentication screen",
  },
  {
    step: "05",
    label: "Đăng ký CSKCB",
    src: "/work/kcb/kcb-screen-5.png",
    alt: "KCB Portal medical facility registration and operating license upload flow",
  },
  {
    step: "06",
    label: "Khôi phục",
    src: "/work/kcb/kcb-screen-6.png",
    alt: "KCB Portal account verification and recovery screen",
  },
];

interface RoadmapMilestone {
  step: string;
  label: string;
  kind: "stop" | "award";
}

const ROADMAP_MILESTONES: readonly RoadmapMilestone[] = [
  { step: "01", label: "Portal lookup", kind: "stop" },
  { step: "02", label: "RxJS stream", kind: "stop" },
  { step: "03", label: "MOH verified", kind: "award" },
  { step: "04", label: "License audit", kind: "stop" },
  { step: "05", label: "Regional sync", kind: "stop" },
  { step: "06", label: "63+ Provinces", kind: "award" },
];

const ROADMAP_HEX_POINTS = buildHexPoints(40);
const ROADMAP_MAX_NODES = 521;

/* =====================================================================
   Asymmetric 12-Col Narrative Block (.cd-block) & Figure Header (.vs-k)
   ===================================================================== */

function KcbNarrativeBlock({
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
    <div className="cd-block mx-auto grid w-full max-w-[1440px] px-5 sm:px-11 lg:grid-cols-12">
      <div
        className={
          shifted
            ? "lg:col-span-6 lg:col-start-6"
            : "lg:col-span-6 lg:col-start-3"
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

function KcbFigureHeader({
  fig,
  title,
  meta,
  scrollContainerRef,
}: {
  fig: string;
  title: string;
  meta: React.ReactNode;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [revealed, setRevealed] = useState(false);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || revealed) return;
    const el = barRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      const raf = window.requestAnimationFrame(() => {
        setRevealed(true);
      });
      return () => window.cancelAnimationFrame(raf);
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
          setRevealed(true);
        }
      },
      {
        root: scrollContainerRef?.current ?? null,
        threshold: 0.1,
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, revealed, scrollContainerRef]);

  const isOn = reducedMotion || revealed;

  return (
    <div ref={barRef} className={`vs-k v3-mono${isOn ? " is-on" : ""}`}>
      <span>{fig}</span> {title}{" "}
      <i className="vs-k-line" aria-hidden="true" /> <small>{meta}</small>
    </div>
  );
}

/* =====================================================================
   FIG. 04.1 — Six screens from the flow (.ex-flow)
   ===================================================================== */

function KcbFlowShowcase({
  scrollContainerRef,
}: {
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  return (
    <section
      aria-label="FIG. 04.1 Six screens from the flow"
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-5 sm:gap-8 sm:px-11"
    >
      <KcbFigureHeader
        fig="FIG. 04.1"
        title="Six screens from the flow"
        scrollContainerRef={scrollContainerRef}
        meta={
          <>
            <b>06</b> screens &nbsp;/&nbsp; portal lookup to facility auth
          </>
        }
      />

      <ol
        className="ex-flow"
        tabIndex={0}
        aria-label="The KCB Portal mobile flow across six real screens from thongtinkcb.gov.vn"
      >
        {KCB_FLOW_SCREENS.map((screen) => (
          <li key={screen.step}>
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={screen.src}
                width={430}
                height={932}
                loading="lazy"
                decoding="async"
                draggable={false}
                alt={screen.alt}
              />
            </figure>
            <p>
              <b>{screen.step}</b>
              {screen.label}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* =====================================================================
   FIG. 04.2 — Wireframe to design split-line comparison slider (.ex-cmp)
   ===================================================================== */

function KcbCompareShowcase({
  scrollContainerRef,
}: {
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const cmpRef = useRef<HTMLDivElement | null>(null);
  const phRef = useRef<HTMLDivElement | null>(null);
  const fidelityNumRef = useRef<HTMLElement | null>(null);

  const userPosRef = useRef<number | null>(null);
  const currentPosRef = useRef<number>(-1);
  const activePointerIdRef = useRef<number | null>(null);
  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    captured: boolean;
  } | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [userPosAria, setUserPosAria] = useState<number | null>(null);

  const applyPos = useCallback((pos01: number, syncAriaState = false) => {
    const cmpEl = cmpRef.current;
    if (!cmpEl) return;

    const clamped = clamp01(pos01);
    const posPct = Math.round(clamped * 100);
    const fidelityPct = computeFidelityPercent(clamped);

    if (Math.abs(clamped - currentPosRef.current) < 5e-4) {
      if (syncAriaState) {
        setUserPosAria(posPct);
      }
      return;
    }

    currentPosRef.current = clamped;
    cmpEl.style.setProperty("--pos", `${(clamped * 100).toFixed(2)}%`);
    if (fidelityNumRef.current) {
      fidelityNumRef.current.textContent = String(fidelityPct).padStart(3, "0");
    }
    cmpEl.setAttribute("aria-valuenow", String(posPct));
    cmpEl.setAttribute(
      "aria-valuetext",
      `${fidelityPct}% real design, ${100 - fidelityPct}% concept wireframe`,
    );

    if (syncAriaState) {
      setUserPosAria(posPct);
    }
  }, []);

  // Initialize split position on mount & when reduced-motion preference changes
  useEffect(() => {
    if (userPosRef.current !== null) {
      applyPos(userPosRef.current, false);
      return;
    }
    applyPos(reducedMotion ? 0.5 : 0.92, false);
  }, [reducedMotion, applyPos]);

  // Scroll auto-wipe (0.92 -> 0.50) until first user interaction
  const handleScrollFrame = useCallback(() => {
    if (userPosRef.current !== null) return;
    const cmpEl = cmpRef.current;
    if (!cmpEl) return;

    const scroller = scrollContainerRef?.current ?? null;
    const viewportH = scroller ? scroller.clientHeight : window.innerHeight;
    const containerTop = scroller ? scroller.getBoundingClientRect().top : 0;
    const cmpRect = cmpEl.getBoundingClientRect();
    const denom = viewportH * 0.85 + cmpRect.height * 0.1;
    if (denom <= 0) return;

    const topRel = cmpRect.top - containerTop;
    const vpProgress = (viewportH * 0.85 - topRel) / denom;
    applyPos(computeScrollSplitPos(vpProgress), false);
  }, [scrollContainerRef, applyPos]);

  useCaseScrollFrame(
    cmpRef,
    scrollContainerRef,
    handleScrollFrame,
    !reducedMotion && !hasInteracted,
  );

  const computePosFromClientX = useCallback((clientX: number): number | null => {
    const phEl = phRef.current;
    if (!phEl) return null;
    const phRect = phEl.getBoundingClientRect();
    if (phRect.width <= 0) return null;
    return clamp01((clientX - phRect.left) / phRect.width);
  }, []);

  const handlePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;

      activePointerIdRef.current = e.pointerId;

      if (e.pointerType === "touch") {
        // Defer pointer capture until horizontal drag intent is clear so vertical scrolling stays native
        dragStateRef.current = {
          startX: e.clientX,
          startY: e.clientY,
          captured: false,
        };
        return;
      }

      const pos = computePosFromClientX(e.clientX);
      if (pos === null) return;

      dragStateRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        captured: true,
      };
      userPosRef.current = pos;
      setHasInteracted(true);
      applyPos(pos, false);
      setIsDragging(true);
      if (soundEngine.isEnabled()) {
        soundEngine.playClick();
      }
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic/unsupported pointer capture errors
      }
    },
    [computePosFromClientX, applyPos],
  );

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      const state = dragStateRef.current;
      if (!state) return;

      if (!state.captured) {
        const dx = e.clientX - state.startX;
        const dy = e.clientY - state.startY;
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          activePointerIdRef.current = null;
          dragStateRef.current = null;
          setIsDragging(false);
          return;
        }
        state.captured = true;
        setHasInteracted(true);
        setIsDragging(true);
        if (soundEngine.isEnabled()) {
          soundEngine.playClick();
        }
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic/unsupported pointer capture errors
        }
      }

      const pos = computePosFromClientX(e.clientX);
      if (pos === null) return;
      userPosRef.current = pos;
      applyPos(pos, false);
    },
    [computePosFromClientX, applyPos],
  );

  const handlePointerEnd = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      const state = dragStateRef.current;

      // Support single touch tap on the phone mockup without blocking vertical scroll gestures
      if (e.type === "pointerup" && state && !state.captured) {
        const dx = e.clientX - state.startX;
        const dy = e.clientY - state.startY;
        if (Math.hypot(dx, dy) < 8) {
          const pos = computePosFromClientX(e.clientX);
          if (pos !== null) {
            userPosRef.current = pos;
            setHasInteracted(true);
            applyPos(pos, true);
            if (soundEngine.isEnabled()) {
              soundEngine.playClick();
            }
          }
        }
      } else if (userPosRef.current !== null) {
        applyPos(userPosRef.current, true);
      }

      activePointerIdRef.current = null;
      dragStateRef.current = null;
      setIsDragging(false);

      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore pointer capture release errors
      }
    },
    [computePosFromClientX, applyPos],
  );

  const handleKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>) => {
      const basePos =
        userPosRef.current ??
        (currentPosRef.current >= 0
          ? currentPosRef.current
          : reducedMotion
            ? 0.5
            : 0.92);

      let nextPos: number | null = null;
      if (e.key === "ArrowLeft") {
        nextPos = clamp01(basePos - 0.05);
      } else if (e.key === "ArrowRight") {
        nextPos = clamp01(basePos + 0.05);
      } else if (e.key === "Home") {
        nextPos = 0;
      } else if (e.key === "End") {
        nextPos = 1;
      }

      if (nextPos === null) return;
      e.preventDefault();
      userPosRef.current = nextPos;
      setHasInteracted(true);
      applyPos(nextPos, true);
      if (soundEngine.isEnabled()) {
        soundEngine.playKey();
      }
    },
    [reducedMotion, applyPos],
  );

  const sliderPosAria = userPosAria ?? (reducedMotion ? 50 : 92);
  const fidelityPctAria = 100 - sliderPosAria;

  return (
    <section
      aria-label="FIG. 04.2 Wireframe to design"
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-5 sm:gap-8 sm:px-11"
    >
      <KcbFigureHeader
        fig="FIG. 04.2"
        title="Wireframe to design"
        scrollContainerRef={scrollContainerRef}
        meta={
          <>
            Fidelity{" "}
            <b ref={fidelityNumRef} className="exc-n">
              {reducedMotion ? "050" : "008"}
            </b>
            % &nbsp;/&nbsp; drag the line
          </>
        }
      />

      <div
        ref={cmpRef}
        className={`ex-cmp${isDragging ? " is-drag" : ""}`}
        tabIndex={0}
        role="slider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={sliderPosAria}
        aria-valuetext={`${fidelityPctAria}% real design, ${sliderPosAria}% concept wireframe`}
        aria-label="The KCB Portal homepage as concept wireframe and as real Ministry of Health UI. Drag the line or use the left and right arrow keys to compare"
        data-cursor="Drag"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={handlePointerEnd}
        onKeyDown={handleKeyDown}
      >
        <span className="exc-k exc-l">Concept wireframe</span>
        <span className="exc-k exc-r">Real design</span>

        <div ref={phRef} className="exc-ph">
          <div className="exc-ph-clip">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="exc-rd"
              src="/work/kcb/kcb-cmp-real.png"
              width={430}
              height={932}
              loading="lazy"
              decoding="async"
              draggable={false}
              alt="KCB Portal homepage in real production UI"
            />
            <div className="exc-wf">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/work/kcb/kcb-cmp-wire.png"
                width={430}
                height={932}
                loading="lazy"
                decoding="async"
                draggable={false}
                alt="KCB Portal homepage as structural concept wireframe"
              />
            </div>
          </div>
          <span className="exc-line" aria-hidden="true">
            <i />
          </span>
        </div>

        <i className="cd-hd tl" aria-hidden="true" />
        <i className="cd-hd tr" aria-hidden="true" />
        <i className="cd-hd bl" aria-hidden="true" />
        <i className="cd-hd br" aria-hidden="true" />
      </div>
    </section>
  );
}

/* =====================================================================
   FIG. 04.3 — National Verification Roadmap (.er-build.ex-road, 300svh)
   ===================================================================== */

function PadlockGlyph() {
  return (
    <>
      <path
        d="M-5 -2 V-6 A5 5 0 0 1 5 -6 V-2"
        fill="none"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="-8"
        y="-2"
        width="16"
        height="12"
        rx="2.5"
        fill="none"
        strokeWidth="1.9"
      />
      <path
        d="M0 2 V5.5"
        fill="none"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </>
  );
}

function AwardLockedGlyph() {
  return (
    <>
      <path
        d="M0 -11 L9 -7 V0 C9 6 5 10 0 12 C-5 10 -9 6 -9 0 V-7 Z"
        fill="none"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M-3.5 0 H3.5 M0 -3.5 V3.5"
        fill="none"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </>
  );
}

function AwardUnlockedGlyph() {
  return (
    <>
      <path
        d="M0 -12 L10 -7.5 V0.5 C10 6.8 5.6 11 0 13 C-5.6 11 -10 6.8 -10 0.5 V-7.5 Z"
        fill="none"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M0 -5.2 L1.4 -1.8 L5 -1.5 L2.2 0.8 L3.1 4.4 L0 2.5 L-3.1 4.4 L-2.2 0.8 L-5 -1.5 L-1.4 -1.8 Z"
        stroke="none"
      />
    </>
  );
}

function KcbRoadmapShowcase({
  scrollContainerRef,
}: {
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [isPortrait, setIsPortrait] = useState(false);

  const roadRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLSpanElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const routeRefs = useRef<(SVGPathElement | null)[]>([]);
  const nodeRefs = useRef<(SVGGElement | null)[]>([]);
  const ringArcRef = useRef<SVGCircleElement | null>(null);
  const ringPctRef = useRef<HTMLElement | null>(null);
  const ptsValRef = useRef<HTMLElement | null>(null);
  const hintRef = useRef<HTMLParagraphElement | null>(null);
  const barRef = useRef<HTMLElement | null>(null);

  const scrollSpanRef = useRef<number>(1);
  const routeLengthsRef = useRef<number[]>([]);
  const lastScrollRef = useRef<number>(-1);
  const prevOpenStatesRef = useRef<boolean[]>(
    Array(ROADMAP_MILESTONES.length).fill(false),
  );

  const points = isPortrait
    ? ROADMAP_PORTRAIT_POINTS
    : ROADMAP_LANDSCAPE_POINTS;

  const curves = useMemo(
    () => buildRoadmapCurves(points, isPortrait),
    [points, isPortrait],
  );

  const applyRoadmapAtCurrentScroll = useCallback(
    (allowSound: boolean) => {
      const roadEl = roadRef.current;
      if (!roadEl) return;

      const scroller = scrollContainerRef?.current ?? null;
      const containerTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const roadRect = roadEl.getBoundingClientRect();
      const scrollSpan = Math.max(1, scrollSpanRef.current);

      const k = reducedMotion
        ? 1
        : clamp01((containerTop - roadRect.top) / scrollSpan);

      if (Math.abs(k - lastScrollRef.current) < 4e-4) return;

      const scrollingForward =
        lastScrollRef.current >= 0 && k > lastScrollRef.current;
      lastScrollRef.current = k;

      const sample = sampleRoadmapProgress(k, points, ROADMAP_MAX_NODES);

      // Update the 5 animated green route paths
      const lengths = routeLengthsRef.current;
      for (let i = 0; i < sample.dashProgresses.length; i += 1) {
        const pathEl = routeRefs.current[i];
        const len = lengths[i] ?? 0;
        if (pathEl && len > 0) {
          pathEl.style.strokeDashoffset = String(
            len * (1 - sample.dashProgresses[i]),
          );
        }
      }

      // Toggle .is-open on each milestone node with subtle audio tick on forward unlock
      let playedSoundThisFrame = false;
      for (let i = 0; i < sample.openStates.length; i += 1) {
        const isOpen = sample.openStates[i];
        const wasOpen = prevOpenStatesRef.current[i] ?? false;
        const nodeEl = nodeRefs.current[i];
        if (nodeEl) {
          nodeEl.classList.toggle("is-open", isOpen);
        }
        if (
          allowSound &&
          scrollingForward &&
          !wasOpen &&
          isOpen &&
          !playedSoundThisFrame &&
          soundEngine.isEnabled()
        ) {
          playedSoundThisFrame = true;
          soundEngine.playKey();
        }
        prevOpenStatesRef.current[i] = isOpen;
      }

      // Project SVG glow coordinates into sticky viewport coordinates via getScreenCTM()
      const glowEl = glowRef.current;
      const svgEl = svgRef.current;
      const stickyEl = stickyRef.current;
      if (glowEl && svgEl && stickyEl) {
        const ctm = svgEl.getScreenCTM();
        if (ctm) {
          const stickyRect = stickyEl.getBoundingClientRect();
          const sx = ctm.a * sample.glowX + ctm.e - stickyRect.left;
          const sy = ctm.d * sample.glowY + ctm.f - stickyRect.top;
          glowEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
        }
      }

      // Update HUD counter, percentage ring, bottom progress bar, hint & completion banner
      if (ptsValRef.current) {
        ptsValRef.current.textContent = String(sample.countValue).padStart(
          3,
          "0",
        );
      }
      if (ringPctRef.current) {
        ringPctRef.current.textContent = `${sample.percent}%`;
      }
      if (ringArcRef.current) {
        ringArcRef.current.style.strokeDashoffset = String(
          100 - sample.progress * 100,
        );
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${sample.progress.toFixed(4)})`;
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = sample.isDone ? "0" : "";
      }
      roadEl.classList.toggle("is-done", sample.isDone);
    },
    [points, reducedMotion, scrollContainerRef],
  );

  const applySampleRef = useRef(applyRoadmapAtCurrentScroll);
  useEffect(() => {
    applySampleRef.current = applyRoadmapAtCurrentScroll;
  }, [applyRoadmapAtCurrentScroll]);

  // Measure route path total lengths & seed initial/orientation-updated visuals
  useEffect(() => {
    const roadEl = roadRef.current;
    const stickyEl = stickyRef.current;
    if (roadEl && stickyEl) {
      scrollSpanRef.current = Math.max(
        1,
        roadEl.offsetHeight - stickyEl.clientHeight,
      );
    }

    const measuredLengths: number[] = [];
    for (let i = 0; i < curves.length; i += 1) {
      const pathEl = routeRefs.current[i];
      let len = 0;
      if (pathEl) {
        try {
          const total = pathEl.getTotalLength();
          if (Number.isFinite(total) && total > 0) {
            len = total;
          }
        } catch {
          len = 0;
        }
        if (len > 0) {
          pathEl.style.strokeDasharray = `${len} ${len}`;
          pathEl.style.strokeDashoffset = `${len}`;
        }
      }
      measuredLengths.push(len);
    }

    routeLengthsRef.current = measuredLengths;
    lastScrollRef.current = -1;
    applyRoadmapAtCurrentScroll(false);
  }, [curves, reducedMotion, applyRoadmapAtCurrentScroll]);

  // Observe sticky container size to switch landscape/portrait SVG & refresh scrollSpan
  useEffect(() => {
    const roadEl = roadRef.current;
    const stickyEl = stickyRef.current;
    if (!roadEl || !stickyEl) return;

    const handleResize = () => {
      const w = stickyEl.clientWidth;
      const h = stickyEl.clientHeight;
      if (w > 0 && h > 0) {
        const tall = h > w * 1.1;
        setIsPortrait((prev) => (prev === tall ? prev : tall));
      }
      scrollSpanRef.current = Math.max(
        1,
        roadEl.offsetHeight - stickyEl.clientHeight,
      );
      lastScrollRef.current = -1;
      applySampleRef.current(false);
    };

    if (typeof ResizeObserver === "undefined") {
      const raf = window.requestAnimationFrame(handleResize);
      window.addEventListener("resize", handleResize);
      return () => {
        window.cancelAnimationFrame(raf);
        window.removeEventListener("resize", handleResize);
      };
    }

    const observer = new ResizeObserver(handleResize);
    observer.observe(stickyEl);
    observer.observe(roadEl);

    return () => {
      observer.disconnect();
    };
  }, []);

  const handleRoadScrollFrame = useCallback(() => {
    applyRoadmapAtCurrentScroll(true);
  }, [applyRoadmapAtCurrentScroll]);

  useCaseScrollFrame(
    roadRef,
    scrollContainerRef,
    handleRoadScrollFrame,
    !reducedMotion,
  );

  return (
    <section
      ref={roadRef}
      className={`er-build ex-road${reducedMotion ? " is-still" : ""}`}
      aria-label="The KCB Portal national facility verification roadmap, walked as you scroll: six milestones across 63+ provinces and 521+ synced regional nodes"
    >
      <div ref={stickyRef} className="erb-sticky exr-sticky">
        <span ref={glowRef} className="exr-glow" aria-hidden="true" />

        <svg
          ref={svgRef}
          className={`exr-map${isPortrait ? " is-tall" : ""}`}
          viewBox={isPortrait ? "0 0 640 1000" : "0 0 1200 640"}
          aria-hidden="true"
        >
          {curves.map((d, idx) => (
            <path key={`track-${idx}`} className="exr-track" d={d} />
          ))}

          {curves.map((d, idx) => (
            <path
              key={`route-${idx}`}
              ref={(el) => {
                routeRefs.current[idx] = el;
              }}
              className="exr-route"
              d={d}
            />
          ))}

          {ROADMAP_MILESTONES.map((node, idx) => {
            const pt = points[idx];
            if (!pt) return null;
            const isAward = node.kind === "award";
            const labelX = isPortrait ? (pt.x < 320 ? 62 : -62) : 0;
            const labelY = isPortrait ? 0 : idx % 2 ? -72 : 74;
            const labelAnchor = isPortrait
              ? pt.x < 320
                ? "start"
                : "end"
              : "middle";

            return (
              <g
                key={node.step}
                ref={(el) => {
                  nodeRefs.current[idx] = el;
                }}
                className={`exr-node${isAward ? " is-award" : ""}${reducedMotion ? " is-open" : ""}`}
                transform={`translate(${pt.x} ${pt.y})`}
              >
                <polygon className="exr-hex" points={ROADMAP_HEX_POINTS} />
                <g className="exr-ic exr-lock">
                  {isAward ? <AwardLockedGlyph /> : <PadlockGlyph />}
                </g>
                <g className="exr-ic exr-open">
                  {isAward ? (
                    <AwardUnlockedGlyph />
                  ) : (
                    <text y="1">{idx + 1}</text>
                  )}
                </g>
                <text
                  className="exr-lbl"
                  x={labelX}
                  y={labelY}
                  textAnchor={labelAnchor}
                >
                  {`${String(idx + 1).padStart(2, "0")}  ${node.label}`}
                </text>
              </g>
            );
          })}
        </svg>

        <p className="erb-k">
          <span>FIG. 04.3</span> Registry roadmap
        </p>

        <div className="exr-hud" aria-hidden="true">
          <span className="exr-ring">
            <svg viewBox="0 0 40 40">
              <circle cx="20" cy="20" r="15.9155" />
              <circle
                ref={ringArcRef}
                cx="20"
                cy="20"
                r="15.9155"
                strokeDasharray="100"
              />
            </svg>
            <b ref={ringPctRef}>{reducedMotion ? "100%" : "0%"}</b>
          </span>
          <p className="exr-pts">
            <small>Verified</small>
            <b ref={ptsValRef}>{reducedMotion ? "521" : "000"}</b>
          </p>
        </div>

        <p ref={hintRef} className="erb-hint">
          Scroll to walk
        </p>

        <p className="exr-done" aria-hidden="true">
          <b>Registry synced</b>
          <span>6 stages</span>
          <span>2 MOH audits</span>
          <span>521 nodes</span>
        </p>

        <span className="erb-bar" aria-hidden="true">
          <i ref={barRef} />
        </span>

        <ol className="sr-only">
          {ROADMAP_MILESTONES.map((node) => (
            <li key={node.step}>
              Stage {node.step}: {node.label}
              {node.kind === "award" ? " (Ministry of Health audit milestone)" : ""}
            </li>
          ))}
          <li>Registry synced: 6 stages, 2 MOH audits, 521 verified nodes across 63+ provinces.</li>
        </ol>
      </div>
    </section>
  );
}

/* =====================================================================
   Public Export — ShowcaseKcb
   ===================================================================== */

export const ShowcaseKcb = memo(function ShowcaseKcb({
  study,
  scrollContainerRef,
}: ShowcaseKcbProps) {
  return (
    <div className="flex w-full flex-col gap-20 sm:gap-28 lg:gap-36">
      {/* 1. The goal (.cd-block, col 3 / span 6) */}
      <KcbNarrativeBlock
        eyebrow="The goal"
        text={study.goal}
        accent={study.accent}
      />

      {/* 2. FIG. 04.1 — Six screens from the flow (.ex-flow) */}
      <KcbFlowShowcase scrollContainerRef={scrollContainerRef} />

      {/* 3. The challenge (.cd-block, col 6 / span 6) */}
      <KcbNarrativeBlock
        eyebrow="The challenge"
        text={study.challenge}
        accent={study.accent}
        shifted
      />

      {/* 4. FIG. 04.2 — Wireframe to design split-line comparison slider (.ex-cmp) */}
      <KcbCompareShowcase scrollContainerRef={scrollContainerRef} />

      {/* 5. FIG. 04.3 — Full-bleed sticky 300svh national verification roadmap (.er-build.ex-road) */}
      <KcbRoadmapShowcase scrollContainerRef={scrollContainerRef} />

      {/* 6. The result (.cd-block, col 3 / span 6) */}
      <KcbNarrativeBlock
        eyebrow="The result"
        text={study.result}
        accent={study.accent}
      />
    </div>
  );
});

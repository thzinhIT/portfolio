"use client";

import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { soundEngine } from "@/app/version-2/components/audio-engine";
import type { V3CaseStudyDetail } from "../../data/v3-case-studies";
import { clamp } from "./case-motion";
import {
  type CaseScrollFrame,
  useCaseScrollFrame,
  usePrefersReducedMotion,
} from "./case-motion-hooks";

const YOUMED_SCREENS = [
  { src: "/work/youmed-1.png", title: "Home & Quick Triage", dim: "784 × 1392" },
  { src: "/work/youmed-2.png", title: "Hospital Fee & Booking", dim: "784 × 1392" },
  { src: "/work/youmed-3.png", title: "Specialist Discovery", dim: "784 × 1392" },
  { src: "/work/youmed-4.png", title: "Live Video Tele-Consult", dim: "784 × 1392" },
  { src: "/work/youmed-5.png", title: "YouMed Pharmacy Store", dim: "1080 × 1920" },
  { src: "/work/youmed-6.png", title: "Lab Results & Care Hub", dim: "1080 × 1920" },
  { src: "/work/youmed-7.png", title: "Public Hospital Directory", dim: "1080 × 1920" },
  { src: "/work/youmed-8.png", title: "Real-Time Doctor Call", dim: "1080 × 1920" },
] as const;

const DESKTOP_DEPTH_WEIGHTS = [-0.35, 0.55, -0.1, 0.8] as const;
const MOBILE_DEPTH_WEIGHTS = [-0.3, 0.6] as const;

const BEND_ROW_ONE_INDICES = [
  0, 1, 2, 3, 4, 5,
  0, 1, 2, 3, 4, 5,
  0, 1, 2, 3, 4, 5,
] as const;
const BEND_ROW_TWO_INDICES = [
  4, 5, 6, 7, 0, 1,
  4, 5, 6, 7, 0, 1,
  4, 5, 6, 7, 0, 1,
] as const;
const BEND_UNIQUE_COUNT = 6;

const RING_CARD_COUNT = 16;
const RING_BASE_ANGLES: readonly number[] = Array.from(
  { length: RING_CARD_COUNT },
  (_, i) => {
    const m = (i / RING_CARD_COUNT) * Math.PI * 2;
    return m > Math.PI ? m - Math.PI * 2 : m;
  },
);
const RING_SCREENS = Array.from(
  { length: RING_CARD_COUNT },
  (_, i) => YOUMED_SCREENS[i % YOUMED_SCREENS.length],
);

function isFineHoverPointer(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}

function VsNarrativeBlock({
  eyebrow,
  text,
  shifted = false,
}: {
  eyebrow: string;
  text: string;
  shifted?: boolean;
}) {
  return (
    <div className="cd-block mx-auto grid max-w-[1440px] px-5 sm:px-11 lg:grid-cols-12">
      <div
        className={
          shifted
            ? "lg:col-start-6 lg:col-span-6"
            : "lg:col-start-3 lg:col-span-6"
        }
      >
        <h3 className="v3-mono text-[11px] tracking-[0.16em] text-[#B4A1FB] uppercase">
          {eyebrow}
        </h3>
        <p className="mt-3.5 text-[clamp(1.2rem,1.75vw,2rem)] leading-[1.42] text-[#EDECF1]/90">
          {text}
        </p>
      </div>
    </div>
  );
}

function VsFigureHeader({
  fig,
  title,
  meta,
  scrollContainerRef,
  contained = true,
}: {
  fig: string;
  title: string;
  meta: React.ReactNode;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  contained?: boolean;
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
  const headerBar = (
    <div ref={barRef} className={`vs-k v3-mono${isOn ? " is-on" : ""}`}>
      <span>{fig}</span> {title}{" "}
      <i className="vs-k-line" aria-hidden="true" /> <small>{meta}</small>
    </div>
  );

  if (!contained) return headerBar;
  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-11">{headerBar}</div>
  );
}

interface DepthQuickSetters {
  rotX: (value: number) => gsap.core.Tween;
  rotY: (value: number) => gsap.core.Tween;
  z: (value: number) => gsap.core.Tween;
  imgScale: (value: number) => gsap.core.Tween;
  imgX: (value: number) => gsap.core.Tween;
  imgY: (value: number) => gsap.core.Tween;
  lightX: (value: number) => gsap.core.Tween;
  lightY: (value: number) => gsap.core.Tween;
}

function VsDepthShowcase({
  scrollContainerRef,
}: {
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const depthRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const lightRefs = useRef<(HTMLElement | null)[]>([]);

  const readyRef = useRef<boolean[]>(
    Array(YOUMED_SCREENS.length).fill(false),
  );
  const parallaxYRef = useRef<number[]>(
    Array(YOUMED_SCREENS.length).fill(0),
  );
  const parallaxSeededRef = useRef(false);
  const quickSettersRef = useRef<(DepthQuickSetters | null)[]>(
    Array(YOUMED_SCREENS.length).fill(null),
  );
  const leaveTimerRef = useRef<number | null>(null);
  const hotTimersRef = useRef<(number | null)[]>(
    Array(YOUMED_SCREENS.length).fill(null),
  );
  const activeHoverIdxRef = useRef(-1);

  // Per-card scroll entrance reveal (os() parity)
  useEffect(() => {
    const depthEl = depthRef.current;
    const cards = cardRefs.current.filter(
      (el): el is HTMLElement => el !== null,
    );
    const imgs = imgRefs.current.filter(
      (el): el is HTMLImageElement => el !== null,
    );
    const lights = lightRefs.current.filter(
      (el): el is HTMLElement => el !== null,
    );

    quickSettersRef.current = Array(YOUMED_SCREENS.length).fill(null);
    activeHoverIdxRef.current = -1;

    const clearHoverTimers = () => {
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = null;
      }
      for (let i = 0; i < hotTimersRef.current.length; i++) {
        const timerId = hotTimersRef.current[i];
        if (timerId !== null) {
          window.clearTimeout(timerId);
          hotTimersRef.current[i] = null;
        }
      }
    };

    const resetDomStyles = () => {
      clearHoverTimers();
      quickSettersRef.current = Array(YOUMED_SCREENS.length).fill(null);
      activeHoverIdxRef.current = -1;
      parallaxYRef.current.fill(0);
      parallaxSeededRef.current = false;

      gsap.killTweensOf(cards);
      gsap.killTweensOf(imgs);
      gsap.killTweensOf(lights);
      gsap.set(cards, {
        clearProps: "opacity,transform,transformPerspective,transformOrigin",
      });
      gsap.set(imgs, { clearProps: "transform" });
      gsap.set(lights, { clearProps: "transform" });

      for (const card of cards) {
        card.style.translate = "";
        card.classList.remove("is-on", "is-hot");
      }
      depthEl?.classList.remove("is-focus");
    };

    if (cards.length === 0) return;

    if (reducedMotion) {
      readyRef.current = Array(YOUMED_SCREENS.length).fill(true);
      resetDomStyles();
      return () => {
        resetDomStyles();
      };
    }

    readyRef.current = Array(YOUMED_SCREENS.length).fill(false);
    gsap.set(cards, {
      opacity: 0,
      y: 120,
      rotationX: -26,
      transformPerspective: 900,
      transformOrigin: "50% 0%",
    });
    gsap.set(imgs, { scale: 1.3 });

    const cardIndexMap = new Map<Element, number>();
    cardRefs.current.forEach((el, idx) => {
      if (el) cardIndexMap.set(el, idx);
    });

    const revealed = new Set<number>();
    const revealBatch = (indices: number[]) => {
      const sorted = [...indices].sort((a, b) => a - b);
      let order = 0;
      for (const idx of sorted) {
        if (revealed.has(idx)) continue;
        revealed.add(idx);

        const card = cardRefs.current[idx];
        const img = imgRefs.current[idx];
        const delay = order * 0.09;
        order += 1;

        if (card) {
          gsap.to(card, {
            opacity: 1,
            y: 0,
            rotationX: 0,
            duration: 1.4,
            delay,
            ease: "expo.out",
            overwrite: "auto",
            onComplete: () => {
              gsap.set(card, {
                transformOrigin: "50% 50%",
                transformPerspective: 900,
              });
              readyRef.current[idx] = true;
            },
          });
        }

        if (img) {
          gsap.to(img, {
            scale: 1,
            duration: 1.9,
            delay,
            ease: "expo.out",
            overwrite: "auto",
          });
        }
      }
    };

    if (typeof IntersectionObserver === "undefined") {
      revealBatch(YOUMED_SCREENS.map((_, idx) => idx));
      return () => {
        resetDomStyles();
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const batch: number[] = [];
        for (const entry of entries) {
          const idx = cardIndexMap.get(entry.target);
          if (idx === undefined || revealed.has(idx)) continue;
          const passedAbove =
            entry.rootBounds !== null &&
            entry.boundingClientRect.bottom < entry.rootBounds.top;
          if (entry.isIntersecting || passedAbove) {
            observer.unobserve(entry.target);
            batch.push(idx);
          }
        }
        if (batch.length > 0) {
          revealBatch(batch);
        }
      },
      {
        root: scrollContainerRef?.current ?? null,
        threshold: 0.08,
      },
    );

    for (const card of cards) {
      observer.observe(card);
    }

    return () => {
      observer.disconnect();
      resetDomStyles();
    };
  }, [reducedMotion, scrollContainerRef]);

  // Column-indexed opposing scroll parallax via CSS individual `translate`
  const onDepthScrollFrame = useCallback(
    (frame: CaseScrollFrame) => {
      if (!frame.inView || typeof window === "undefined") return;

      const isMobile = window.innerWidth <= 760;
      const weights = isMobile ? MOBILE_DEPTH_WEIGHTS : DESKTOP_DEPTH_WEIGHTS;
      const cols = isMobile ? 2 : 4;
      const scroller = scrollContainerRef?.current;
      const vh = scroller ? scroller.clientHeight : window.innerHeight;
      const maxShift = Math.min(220, vh * 0.22);
      const k = frame.viewportProgress - 0.5;
      const yArr = parallaxYRef.current;
      const seeded = parallaxSeededRef.current;

      for (let idx = 0; idx < YOUMED_SCREENS.length; idx++) {
        const card = cardRefs.current[idx];
        if (!card) continue;

        const col = idx % cols;
        const targetY = -k * maxShift * weights[col];
        if (!seeded) {
          yArr[idx] = targetY;
        } else if (frame.dt > 0) {
          yArr[idx] +=
            (targetY - yArr[idx]) * Math.min(1, frame.dt * (7 - col * 1.2));
        }

        card.style.translate = `0 ${yArr[idx].toFixed(1)}px`;
      }

      parallaxSeededRef.current = true;
    },
    [scrollContainerRef],
  );

  useCaseScrollFrame(
    depthRef,
    scrollContainerRef,
    onDepthScrollFrame,
    !reducedMotion,
  );

  const ensureQuickSetters = (idx: number): DepthQuickSetters | null => {
    const existing = quickSettersRef.current[idx];
    if (existing) return existing;
    if (!readyRef.current[idx]) return null;

    const card = cardRefs.current[idx];
    const img = imgRefs.current[idx];
    const light = lightRefs.current[idx];
    if (!card || !img || !light) return null;

    gsap.killTweensOf(img);
    gsap.set(card, { transformPerspective: 900, transformOrigin: "50% 50%" });
    const created: DepthQuickSetters = {
      rotX: gsap.quickTo(card, "rotationX", {
        duration: 0.6,
        ease: "power3.out",
      }),
      rotY: gsap.quickTo(card, "rotationY", {
        duration: 0.6,
        ease: "power3.out",
      }),
      z: gsap.quickTo(card, "z", { duration: 0.8, ease: "power3.out" }),
      imgScale: gsap.quickTo(img, "scale", {
        duration: 0.9,
        ease: "power3.out",
      }),
      imgX: gsap.quickTo(img, "x", { duration: 0.8, ease: "power3.out" }),
      imgY: gsap.quickTo(img, "y", { duration: 0.8, ease: "power3.out" }),
      lightX: gsap.quickTo(light, "x", { duration: 0.35, ease: "power2.out" }),
      lightY: gsap.quickTo(light, "y", { duration: 0.35, ease: "power2.out" }),
    };
    quickSettersRef.current[idx] = created;
    return created;
  };

  const resetCardQuickSetters = (idx: number) => {
    const q = quickSettersRef.current[idx];
    if (!q) return;
    q.rotX(0);
    q.rotY(0);
    q.z(0);
    q.imgScale(1);
    q.imgX(0);
    q.imgY(0);
    q.lightX(0);
    q.lightY(0);
  };

  const handleCardPointerEnter = (
    idx: number,
    e: React.PointerEvent<HTMLElement>,
  ) => {
    if (e.pointerType !== "mouse" || !isFineHoverPointer()) return;

    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }

    const pendingHotTimer = hotTimersRef.current[idx];
    if (pendingHotTimer !== null) {
      window.clearTimeout(pendingHotTimer);
      hotTimersRef.current[idx] = null;
    }

    const prevIdx = activeHoverIdxRef.current;
    if (prevIdx >= 0 && prevIdx !== idx) {
      cardRefs.current[prevIdx]?.classList.remove("is-on");
      resetCardQuickSetters(prevIdx);
      const prevHot = hotTimersRef.current[prevIdx];
      if (prevHot !== null) {
        window.clearTimeout(prevHot);
      }
      hotTimersRef.current[prevIdx] = window.setTimeout(() => {
        hotTimersRef.current[prevIdx] = null;
        if (activeHoverIdxRef.current !== prevIdx) {
          cardRefs.current[prevIdx]?.classList.remove("is-hot");
        }
      }, 240);
    }

    activeHoverIdxRef.current = idx;
    depthRef.current?.classList.add("is-focus");
    cardRefs.current[idx]?.classList.add("is-on", "is-hot");

    if (!reducedMotion) {
      const q = ensureQuickSetters(idx);
      if (q) {
        q.z(70);
        q.imgScale(1.06);
      }
    }
  };

  const handleCardPointerMove = (
    idx: number,
    e: React.PointerEvent<HTMLElement>,
  ) => {
    if (reducedMotion || e.pointerType !== "mouse" || !isFineHoverPointer()) {
      return;
    }

    const card = cardRefs.current[idx];
    const q = ensureQuickSetters(idx);
    if (!card || !q) return;

    const rect = card.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w <= 0 || h <= 0) return;

    const nx = clamp((e.clientX - rect.left) / w - 0.5, -0.5, 0.5);
    const ny = clamp((e.clientY - rect.top) / h - 0.5, -0.5, 0.5);

    q.z(70);
    q.imgScale(1.06);
    q.rotX(-ny * 16);
    q.rotY(nx * 16);
    q.imgX(-nx * w * 0.05);
    q.imgY(-ny * h * 0.05);
    q.lightX(nx * w);
    q.lightY(ny * h);
  };

  const handleCardPointerLeave = (
    idx: number,
    e: React.PointerEvent<HTMLElement>,
  ) => {
    if (e.pointerType !== "mouse") return;

    cardRefs.current[idx]?.classList.remove("is-on");
    if (activeHoverIdxRef.current === idx) {
      activeHoverIdxRef.current = -1;
    }

    if (!reducedMotion) {
      resetCardQuickSetters(idx);
    }

    const existingHot = hotTimersRef.current[idx];
    if (existingHot !== null) {
      window.clearTimeout(existingHot);
    }
    hotTimersRef.current[idx] = window.setTimeout(() => {
      hotTimersRef.current[idx] = null;
      if (activeHoverIdxRef.current !== idx) {
        cardRefs.current[idx]?.classList.remove("is-hot");
      }
    }, 240);

    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
    }
    leaveTimerRef.current = window.setTimeout(() => {
      leaveTimerRef.current = null;
      if (activeHoverIdxRef.current < 0) {
        depthRef.current?.classList.remove("is-focus");
      }
    }, 240);
  };

  return (
    <section
      aria-label="FIG. 01.1 Patient Discovery and Booking Flows"
      className="mx-auto max-w-[1440px] px-5 sm:px-11"
    >
      <VsFigureHeader
        fig="FIG. 01.1"
        title="Patient Discovery & Booking Flows"
        contained={false}
        scrollContainerRef={scrollContainerRef}
        meta={
          <>
            <b>08</b> screens &nbsp;/&nbsp; <b>784</b> &times; <b>1392</b>
          </>
        }
      />

      <div ref={depthRef} className="vs-depth">
        {YOUMED_SCREENS.map((scr, idx) => (
          <figure
            key={scr.src}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className="dc"
            onPointerEnter={(e) => handleCardPointerEnter(idx, e)}
            onPointerMove={(e) => handleCardPointerMove(idx, e)}
            onPointerLeave={(e) => handleCardPointerLeave(idx, e)}
          >
            <div className="dc-in">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={(el) => {
                  imgRefs.current[idx] = el;
                }}
                src={scr.src}
                alt={scr.title}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
              <i
                ref={(el) => {
                  lightRefs.current[idx] = el;
                }}
                className="dc-light"
                aria-hidden="true"
              />
            </div>

            <span className="dc-sel" aria-hidden="true">
              <i className="cd-hd tl" />
              <i className="cd-hd tr" />
              <i className="cd-hd bl" />
              <i className="cd-hd br" />
              <span className="dc-tag v3-mono">
                <b>0{idx + 1}</b>/08&ensp;{scr.dim}
              </span>
            </span>
          </figure>
        ))}
      </div>
    </section>
  );
}

function measureHalfTrackSpan(trackEl: HTMLDivElement | null): number {
  if (!trackEl || trackEl.children.length <= BEND_UNIQUE_COUNT) return 0;
  const first = trackEl.children[0] as HTMLElement | undefined;
  const half = trackEl.children[BEND_UNIQUE_COUNT] as HTMLElement | undefined;
  if (!first || !half) return 0;
  const span = half.offsetLeft - first.offsetLeft;
  return span > 0 ? span : 0;
}

function VsBendShowcase({
  scrollContainerRef,
}: {
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const bendSectionRef = useRef<HTMLDivElement | null>(null);
  const track1Ref = useRef<HTMLDivElement | null>(null);
  const track2Ref = useRef<HTMLDivElement | null>(null);

  const halfSpan1Ref = useRef(0);
  const halfSpan2Ref = useRef(0);
  const offset1Ref = useRef(0);
  const offset2Ref = useRef(0);
  const brake1Ref = useRef(1);
  const brake2Ref = useRef(1);
  const hoveredRow1Ref = useRef(-1);
  const hoveredRow2Ref = useRef(-1);

  useEffect(() => {
    const track1 = track1Ref.current;
    const track2 = track2Ref.current;

    const updateSpans = () => {
      halfSpan1Ref.current = measureHalfTrackSpan(track1);
      halfSpan2Ref.current = measureHalfTrackSpan(track2);
    };

    updateSpans();

    if (reducedMotion) {
      if (track1) track1.style.transform = "";
      if (track2) track2.style.transform = "";
    }

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateSpans);
      return () => {
        window.removeEventListener("resize", updateSpans);
      };
    }

    const ro = new ResizeObserver(updateSpans);
    if (track1) ro.observe(track1);
    if (track2) ro.observe(track2);
    if (bendSectionRef.current) ro.observe(bendSectionRef.current);

    return () => {
      ro.disconnect();
    };
  }, [reducedMotion]);

  const onBendFrame = useCallback((frame: CaseScrollFrame) => {
    if (!frame.inView) return;

    const track1 = track1Ref.current;
    const track2 = track2Ref.current;
    const dt = frame.dt;
    const damp = Math.min(1, dt * 4);

    if (track1) {
      if (halfSpan1Ref.current <= 0) {
        halfSpan1Ref.current = measureHalfTrackSpan(track1);
      }
      const span1 = halfSpan1Ref.current;
      const targetBrake1 = hoveredRow1Ref.current >= 0 ? 0 : 1;
      brake1Ref.current += (targetBrake1 - brake1Ref.current) * damp;

      if (span1 > 0) {
        const b1 = brake1Ref.current;
        const delta1 =
          frame.scrollDelta * 0.9 * (0.35 + 0.65 * b1) + 40 * dt * b1;
        offset1Ref.current =
          (((offset1Ref.current + delta1) % span1) + span1) % span1;
        track1.style.transform = `translate3d(${(-offset1Ref.current).toFixed(2)}px, 0, 0)`;
      }
    }

    if (track2) {
      if (halfSpan2Ref.current <= 0) {
        halfSpan2Ref.current = measureHalfTrackSpan(track2);
      }
      const span2 = halfSpan2Ref.current;
      const targetBrake2 = hoveredRow2Ref.current >= 0 ? 0 : 1;
      brake2Ref.current += (targetBrake2 - brake2Ref.current) * damp;

      if (span2 > 0) {
        const b2 = brake2Ref.current;
        const delta2 = -(
          frame.scrollDelta * 0.9 * (0.35 + 0.65 * b2) +
          40 * dt * b2
        );
        offset2Ref.current =
          (((offset2Ref.current + delta2) % span2) + span2) % span2;
        track2.style.transform = `translate3d(${(-offset2Ref.current).toFixed(2)}px, 0, 0)`;
      }
    }
  }, []);

  useCaseScrollFrame(
    bendSectionRef,
    scrollContainerRef,
    onBendFrame,
    !reducedMotion,
  );

  const renderBendCard = (
    screenIdx: number,
    cardIdx: number,
    rowNumber: 1 | 2,
  ) => {
    const scr = YOUMED_SCREENS[screenIdx];
    const isDuplicate = cardIdx >= BEND_UNIQUE_COUNT;

    return (
      <div
        key={`${screenIdx}-${cardIdx}`}
        aria-hidden={isDuplicate ? true : undefined}
        className="vb-t"
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          if (rowNumber === 1) {
            hoveredRow1Ref.current = cardIdx;
          } else {
            hoveredRow2Ref.current = cardIdx;
          }
          e.currentTarget.classList.add("is-on");
        }}
        onPointerLeave={(e) => {
          if (rowNumber === 1) {
            if (hoveredRow1Ref.current === cardIdx) {
              hoveredRow1Ref.current = -1;
            }
          } else if (hoveredRow2Ref.current === cardIdx) {
            hoveredRow2Ref.current = -1;
          }
          e.currentTarget.classList.remove("is-on");
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={scr.src}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        <span className="vb-sel" aria-hidden="true">
          <i className="cd-hd tl" />
          <i className="cd-hd tr" />
          <i className="cd-hd bl" />
          <i className="cd-hd br" />
          <span className="vb-dims v3-mono">
            <b>{scr.title}</b>
          </span>
        </span>
      </div>
    );
  };

  return (
    <section
      aria-label="FIG. 01.2 Real-Time Clinic, Telehealth and Pharmacy Variations"
      className="w-full"
    >
      <VsFigureHeader
        fig="FIG. 01.2"
        title="Real-Time Clinic, Telehealth & Pharmacy Variations"
        scrollContainerRef={scrollContainerRef}
        meta={
          <>
            <b>24</b> screens &nbsp;/&nbsp; <b>1080</b> &times; <b>1920</b>
          </>
        }
      />

      <div ref={bendSectionRef} className="mt-4 w-full sm:mt-6">
        <div className="vs-bend">
          <div ref={track1Ref} className="vb-track">
            {BEND_ROW_ONE_INDICES.map((screenIdx, cardIdx) =>
              renderBendCard(screenIdx, cardIdx, 1),
            )}
          </div>
        </div>

        <div className="vs-bend">
          <div ref={track2Ref} className="vb-track">
            {BEND_ROW_TWO_INDICES.map((screenIdx, cardIdx) =>
              renderBendCard(screenIdx, cardIdx, 2),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

interface RingPhysicsState {
  angle: number;
  vel: number;
  radius: number;
  started: boolean;
  dragging: boolean;
  ringHovered: boolean;
  hoveredCardIdx: number;
  hoverArr: Float32Array;
}

function VsRingShowcase({
  scrollContainerRef,
}: {
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const reducedMotionRef = useRef(reducedMotion);

  const ringWrapRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const degRef = useRef<HTMLSpanElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const inViewRef = useRef(false);
  const fanRef = useRef({ k: 0 });
  const fanTweenRef = useRef<gsap.core.Tween | null>(null);
  const physRef = useRef<RingPhysicsState>({
    angle: 0,
    vel: 0,
    radius: 0,
    started: false,
    dragging: false,
    ringHovered: false,
    hoveredCardIdx: -1,
    hoverArr: new Float32Array(RING_CARD_COUNT),
  });

  const dragRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastMoveTime: number;
    dragVel: number;
    active: boolean;
    captured: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastMoveTime: 0,
    dragVel: 0,
    active: false,
    captured: false,
  });

  const applyRingTransforms = useCallback((dt: number) => {
    const state = physRef.current;
    const ringEl = ringRef.current;
    if (!ringEl) return;

    if (state.radius <= 0) {
      state.radius = ringEl.clientWidth / 2;
    }
    const radius = state.radius;
    if (radius <= 0) return;

    const isReduced = reducedMotionRef.current;
    const fanK = isReduced ? 1 : fanRef.current.k;
    const lerpK = isReduced ? 1 : dt > 0 ? Math.min(1, dt * 10) : 1;

    for (let m = 0; m < RING_CARD_COUNT; m++) {
      const cardEl = cardRefs.current[m];
      if (!cardEl) continue;

      const targetHover =
        m === state.hoveredCardIdx && !state.dragging && !isReduced ? 1 : 0;
      state.hoverArr[m] += (targetHover - state.hoverArr[m]) * lerpK;
      const h = state.hoverArr[m];

      const b = state.angle - Math.PI / 2 + RING_BASE_ANGLES[m] * fanK;
      const scale =
        1 + 0.08 * Math.pow(Math.max(0, -Math.sin(b)), 6) + 0.06 * h;

      cardEl.style.transform = `translate(-50%, -50%) translate(${(Math.cos(b) * radius).toFixed(1)}px, ${(Math.sin(b) * radius).toFixed(1)}px) rotate(${(b + Math.PI / 2).toFixed(4)}rad) translateY(${(-h * radius * 0.06).toFixed(1)}px) scale(${scale.toFixed(4)})`;
    }

    if (degRef.current) {
      const deg =
        Math.round((((state.angle * 180) / Math.PI) % 360 + 360) % 360) % 360;
      const nextText = `${String(deg).padStart(3, "0")}°`;
      if (degRef.current.textContent !== nextText) {
        degRef.current.textContent = nextText;
      }
    }
  }, []);

  const ensureRingStarted = useCallback(
    (initialVel = 0.9) => {
      const state = physRef.current;
      if (state.started && fanRef.current.k >= 1) return;
      state.started = true;

      if (reducedMotionRef.current) {
        fanTweenRef.current?.kill();
        fanTweenRef.current = null;
        fanRef.current.k = 1;
        state.vel = 0;
        applyRingTransforms(0);
        return;
      }

      state.vel = initialVel;
      fanTweenRef.current?.kill();
      fanTweenRef.current = gsap.to(fanRef.current, {
        k: 1,
        duration: 1.9,
        ease: "power2.inOut",
        onUpdate: () => {
          if (!inViewRef.current) {
            applyRingTransforms(0);
          }
        },
      });
    },
    [applyRingTransforms],
  );

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    if (reducedMotion) {
      fanTweenRef.current?.kill();
      fanTweenRef.current = null;
      fanRef.current.k = 1;
      physRef.current.started = true;
      physRef.current.vel = 0;
      applyRingTransforms(0);
    }
  }, [reducedMotion, applyRingTransforms]);

  useEffect(() => {
    const ringWrapEl = ringWrapRef.current;
    const ringEl = ringRef.current;
    const fan = fanRef.current;
    const phys = physRef.current;
    if (!ringWrapEl || !ringEl) return;

    const updateRadius = () => {
      phys.radius = ringEl.clientWidth / 2;
      applyRingTransforms(0);
    };

    updateRadius();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(updateRadius);
      resizeObserver.observe(ringEl);
    } else {
      window.addEventListener("resize", updateRadius);
    }

    let io: IntersectionObserver | null = null;
    if (reducedMotionRef.current) {
      fan.k = 1;
      phys.started = true;
      applyRingTransforms(0);
    } else if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          const passedAbove =
            entry.rootBounds !== null &&
            entry.boundingClientRect.bottom < entry.rootBounds.top;
          if (entry.isIntersecting || passedAbove) {
            io?.disconnect();
            ensureRingStarted(0.9);
          }
        },
        {
          root: scrollContainerRef?.current ?? null,
          rootMargin: "0px 0px -25% 0px",
        },
      );
      io.observe(ringWrapEl);
    } else {
      ensureRingStarted(0.9);
    }

    return () => {
      io?.disconnect();
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener("resize", updateRadius);
      }
      fanTweenRef.current?.kill();
      fanTweenRef.current = null;
      if (fan.k < 1) {
        phys.started = false;
      }
    };
  }, [applyRingTransforms, ensureRingStarted, scrollContainerRef]);

  const onRingFrame = useCallback(
    (frame: CaseScrollFrame) => {
      inViewRef.current = frame.inView;
      if (!frame.inView) return;

      const state = physRef.current;
      const isReduced = reducedMotionRef.current;
      if (isReduced && !state.dragging && Math.abs(state.vel) < 0.0005) {
        return;
      }
      const dt = frame.dt;

      if (!state.dragging && state.started && dt > 0) {
        const targetVel = isReduced || state.ringHovered ? 0 : 0.07;
        const dampRate = state.ringHovered ? 4 : 1.1;
        state.vel += (targetVel - state.vel) * (1 - Math.exp(-dt * dampRate));
        state.angle += state.vel * dt;
      }

      if (
        !state.dragging &&
        state.started &&
        !isReduced &&
        state.radius > 0 &&
        frame.scrollDelta !== 0
      ) {
        state.angle +=
          clamp(frame.scrollDelta, -120, 120) / (state.radius * 2.4);
      }

      applyRingTransforms(dt);
    },
    [applyRingTransforms],
  );

  useCaseScrollFrame(ringWrapRef, scrollContainerRef, onRingFrame, true);

  const setHoveredCard = useCallback((nextIdx: number) => {
    const prevIdx = physRef.current.hoveredCardIdx;
    if (prevIdx === nextIdx) return;

    if (prevIdx >= 0) {
      cardRefs.current[prevIdx]?.classList.remove("is-on");
    }
    physRef.current.hoveredCardIdx = nextIdx;

    const ringEl = ringRef.current;
    if (nextIdx >= 0) {
      cardRefs.current[nextIdx]?.classList.add("is-on");
      ringEl?.classList.add("is-hover");
    } else {
      ringEl?.classList.remove("is-hover");
    }
  }, []);

  const handleRingPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (dragRef.current.pointerId !== null) return;

    dragRef.current.pointerId = e.pointerId;
    dragRef.current.startX = e.clientX;
    dragRef.current.startY = e.clientY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastMoveTime = performance.now();
    dragRef.current.dragVel = 0;
    dragRef.current.active = false;
    dragRef.current.captured = false;
  };

  const handleRingPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (d.pointerId !== e.pointerId) return;

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (!d.active) {
      if (e.pointerType === "touch") {
        if (absDy > 8 && absDy >= absDx) {
          d.pointerId = null;
          return;
        }
        if (absDx <= 5 || absDx <= absDy) return;
      } else if (absDx <= 5) {
        return;
      }

      d.active = true;
      d.lastX = e.clientX;
      d.lastMoveTime = performance.now();
      d.dragVel = 0;

      ensureRingStarted(0);
      physRef.current.dragging = true;
      physRef.current.vel = 0;
      setHoveredCard(-1);
      ringRef.current?.classList.add("is-drag");

      try {
        e.currentTarget.setPointerCapture(e.pointerId);
        d.captured = true;
      } catch {
        // Safe fallback if synthetic pointer event lacks capture target
      }
    }

    const now = performance.now();
    const moveDt = Math.max(0.004, (now - d.lastMoveTime) / 1000);
    const stepX = e.clientX - d.lastX;
    d.lastX = e.clientX;
    d.lastMoveTime = now;

    const radius = Math.max(
      1,
      physRef.current.radius || e.currentTarget.clientWidth / 2,
    );
    const deltaAngle = stepX / radius;
    physRef.current.angle += deltaAngle;

    const instVel = deltaAngle / moveDt;
    d.dragVel = d.dragVel * 0.35 + instVel * 0.65;
    applyRingTransforms(0);
  };

  const finishRingPointer = (
    e: React.PointerEvent<HTMLDivElement>,
    isCancel: boolean,
  ) => {
    const d = dragRef.current;
    if (d.pointerId !== e.pointerId) return;

    const wasActive = d.active;
    const wasCaptured = d.captured;
    const stationaryMs = performance.now() - d.lastMoveTime;
    const releaseVel = d.dragVel;

    d.pointerId = null;
    d.active = false;
    d.captured = false;
    d.dragVel = 0;
    physRef.current.dragging = false;
    ringRef.current?.classList.remove("is-drag");

    if (wasCaptured) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Safe fallback
      }
    }

    if (wasActive) {
      if (isCancel || stationaryMs > 90) {
        physRef.current.vel = 0;
      } else {
        physRef.current.vel = clamp(releaseVel, -5, 5);
      }
    }
  };

  const handleRingKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    ensureRingStarted(0);
    const kick = e.key === "ArrowLeft" ? -0.9 : 0.9;
    physRef.current.vel = clamp(physRef.current.vel + kick, -5, 5);
    soundEngine.playKey();
  };

  return (
    <section
      aria-label="FIG. 01.3 YouMed Ecosystem Ring"
      className="w-full"
    >
      <VsFigureHeader
        fig="FIG. 01.3"
        title="YouMed Ecosystem — Patient Web, Booking, Telehealth & Store"
        scrollContainerRef={scrollContainerRef}
        meta={
          <>
            <b>16</b> screens &nbsp;/&nbsp; drag to spin
          </>
        }
      />

      <div ref={ringWrapRef} className="vs-ring-wrap mt-2 sm:mt-4">
        <div
          ref={ringRef}
          className="vs-ring touch-pan-y select-none"
          data-cursor="Drag"
          tabIndex={0}
          role="group"
          aria-label="A ring of 16 YouMed screens. Drag it or use the arrow keys to spin it"
          onKeyDown={handleRingKeyDown}
          onPointerDown={handleRingPointerDown}
          onPointerMove={handleRingPointerMove}
          onPointerUp={(e) => finishRingPointer(e, false)}
          onPointerCancel={(e) => finishRingPointer(e, true)}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse" && isFineHoverPointer()) {
              physRef.current.ringHovered = true;
            }
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") {
              physRef.current.ringHovered = false;
              setHoveredCard(-1);
            }
          }}
        >
          {RING_SCREENS.map((scr, idx) => (
            <div
              key={idx}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              style={{
                zIndex: 100 - Math.round(Math.abs(RING_BASE_ANGLES[idx]) * 10),
              }}
              className="vr-i"
              onPointerEnter={(e) => {
                if (
                  e.pointerType === "mouse" &&
                  !physRef.current.dragging &&
                  isFineHoverPointer()
                ) {
                  physRef.current.ringHovered = true;
                  setHoveredCard(idx);
                }
              }}
              onPointerLeave={(e) => {
                if (
                  e.pointerType === "mouse" &&
                  physRef.current.hoveredCardIdx === idx
                ) {
                  setHoveredCard(-1);
                }
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={scr.src}
                alt={scr.title}
                decoding="async"
                draggable={false}
              />
              <span className="vr-sel" aria-hidden="true">
                <i className="cd-hd tl" />
                <i className="cd-hd tr" />
                <i className="cd-hd bl" />
                <i className="cd-hd br" />
                <b className="vr-dim v3-mono">{scr.dim}</b>
              </span>
            </div>
          ))}

          <div className="vs-hub">
            <span
              ref={degRef}
              className="vs-hub-deg v3-mono"
              aria-hidden="true"
            >
              000&deg;
            </span>
            <b className="vs-hub-n">
              &lt; 1.1s
              <i className="vs-hub-sq" aria-hidden="true" />
            </b>
            <span className="vs-hub-c v3-mono">
              First Contentful Paint &middot; Live Socket.io
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ShowcaseYouMed({
  study,
  scrollContainerRef,
}: {
  study: V3CaseStudyDetail;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="w-full space-y-20 sm:space-y-28 lg:space-y-36">
      <VsNarrativeBlock eyebrow="The goal" text={study.goal} />
      <VsDepthShowcase scrollContainerRef={scrollContainerRef} />
      <VsNarrativeBlock eyebrow="The challenge" text={study.challenge} shifted />
      <VsBendShowcase scrollContainerRef={scrollContainerRef} />
      <VsNarrativeBlock eyebrow="The result" text={study.result} />
      <VsRingShowcase scrollContainerRef={scrollContainerRef} />
    </div>
  );
}

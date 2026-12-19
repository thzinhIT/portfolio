"use client";

import Link from "next/link";
import {
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { soundEngine } from "@/app/version-2/components/audio-engine";
import { CASE_STUDIES } from "@/app/version-2/data/v2-portfolio";
import { FigmaCard } from "@/components/ui/figma-hover-frame";
import {
  ALL_CASE_SLUGS,
  getNextCaseStudy,
  getPrevCaseStudy,
  type CaseMetric,
  type CaseStudySlug,
  type V3CaseStudyDetail,
} from "../../data/v3-case-studies";
import { FlipText } from "../flip-text";
import { V3FlexCarousel, type FlexCarouselSlide } from "../v3-flex-carousel";
import { DecryptedText, useMagnetBindings } from "../v3-text-fx";
import { V3WorkReel } from "../v3-work-reels";
import { clamp01, formatCounterValue } from "./case-motion";
import { usePrefersReducedMotion } from "./case-motion-hooks";
import { ShowcaseDoctorWorkspace } from "./showcase-doctor-workspace";
import { ShowcaseEcommerceAi } from "./showcase-ecommerce-ai";
import { ShowcaseKcb } from "./showcase-kcb";
import { ShowcaseY360 } from "./showcase-y360";
import { ShowcaseYouMed } from "./showcase-youmed";

export interface V3CaseDetailProps {
  mode: "overlay" | "page";
  study: V3CaseStudyDetail;
  soundOn: boolean;
  onToggleSound: () => void;
  onClose?: () => void;
  onSelectSlug: (slug: CaseStudySlug) => void;
  backHref?: string;
}

type CurtainPhase = "idle" | "covering" | "revealing";

const STAIR_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const YOUMED_HERO_SLIDES: FlexCarouselSlide[] = [
  {
    src: "/work/youmed-1.png",
    label: "YouMed · Home & Triage",
    sublabel: "Symptom routing & specialty search",
    metric: "01",
    dimensions: "784 × 1392",
  },
  {
    src: "/work/youmed-2.png",
    label: "YouMed · Hospital Booking",
    sublabel: "Official hospital queue slots",
    metric: "02",
    dimensions: "784 × 1392",
  },
  {
    src: "/work/youmed-3.png",
    label: "YouMed · Doctor Discovery",
    sublabel: "Verified profiles & credentials",
    metric: "03",
    dimensions: "784 × 1392",
  },
  {
    src: "/work/youmed-4.png",
    label: "YouMed · Video Consult",
    sublabel: "Real-time telemedicine visits",
    metric: "04",
    dimensions: "784 × 1392",
  },
  {
    src: "/work/youmed-5.png",
    label: "YouMed · Pharmacy Store",
    sublabel: "Prescriptions & health essentials",
    metric: "05",
    dimensions: "1080 × 1920",
  },
  {
    src: "/work/youmed-6.png",
    label: "YouMed · Lab & Care Hub",
    sublabel: "Test results, records & health news",
    metric: "06",
    dimensions: "1080 × 1920",
  },
  {
    src: "/work/youmed-7.png",
    label: "YouMed · Hospital Directory",
    sublabel: "Verified public hospital booking",
    metric: "07",
    dimensions: "1080 × 1920",
  },
  {
    src: "/work/youmed-8.png",
    label: "YouMed · Real-Time Call",
    sublabel: "Instant remote doctor connection",
    metric: "08",
    dimensions: "1080 × 1920",
  },
];

function CaseMetricsBar({
  metrics,
  footnote,
  accent,
  scrollContainerRef,
}: {
  metrics: readonly CaseMetric[];
  footnote: string;
  accent: string;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hasCounted, setHasCounted] = useState(false);
  const [displayValues, setDisplayValues] = useState<string[]>(() =>
    metrics.map((metric) => formatCounterValue(metric.value, 0)),
  );

  useEffect(() => {
    if (reducedMotion) return;
    const el = sectionRef.current;
    if (!el) return;

    let tween: gsap.core.Tween | null = null;
    let fallbackRaf = 0;
    let started = false;

    const startCountUp = () => {
      if (started) return;
      started = true;

      const state = { p: 0 };
      tween = gsap.to(state, {
        p: 1,
        duration: 1.05,
        ease: "power3.out",
        onUpdate: () => {
          setDisplayValues(
            metrics.map((metric, idx) => {
              const offset = idx * 0.12;
              const localP = clamp01(
                (state.p - offset) / Math.max(0.2, 1 - offset),
              );
              return formatCounterValue(metric.value, localP);
            }),
          );
        },
        onComplete: () => {
          setDisplayValues(metrics.map((metric) => metric.value));
          setHasCounted(true);
        },
      });
    };

    if (typeof IntersectionObserver === "undefined") {
      fallbackRaf = requestAnimationFrame(startCountUp);
      return () => {
        if (fallbackRaf) cancelAnimationFrame(fallbackRaf);
        tween?.kill();
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const passedAbove =
          entry.rootBounds !== null &&
          entry.boundingClientRect.bottom < entry.rootBounds.top;
        if (!entry.isIntersecting && !passedAbove) return;
        observer.disconnect();
        startCountUp();
      },
      {
        root: scrollContainerRef?.current ?? null,
        threshold: 0.2,
      },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (fallbackRaf) cancelAnimationFrame(fallbackRaf);
      tween?.kill();
    };
  }, [metrics, reducedMotion, scrollContainerRef]);

  const isCounted = reducedMotion || hasCounted;
  const displayedValues = reducedMotion
    ? metrics.map((metric) => metric.value)
    : displayValues;

  return (
    <section
      ref={sectionRef}
      aria-label="Project impact metrics"
      className="mx-auto max-w-[1440px] px-5 sm:px-11"
    >
      <div
        style={{ ["--cd-accent" as string]: accent }}
        className={`vs-num-bar ${isCounted ? "is-counted" : "is-pending-count"}`}
      >
        <dl className="vs-num-dl">
          {metrics.map((m, idx) => {
            const renderedValue = displayedValues[idx] ?? m.value;
            const longestToken = Math.max(
              ...m.value.split(/\s+/).map((token) => token.length),
            );
            const compactFontSize =
              longestToken >= 11
                ? "clamp(1.25rem, 2.5vw, 2.75rem)"
                : longestToken >= 8
                  ? "clamp(1.5rem, 3.3vw, 3.6rem)"
                  : undefined;

            return (
              <div
                key={m.label}
                className={`vs-num-cell ${m.isKey ? "vs-key-cell" : ""}`}
              >
                <dt className="v3-mono">
                  {m.label}
                  {m.isKey && (
                    <>
                      <i className="cd-hd tl" aria-hidden="true" />
                      <i className="cd-hd tr" aria-hidden="true" />
                      <i className="cd-hd bl" aria-hidden="true" />
                      <i className="cd-hd br" aria-hidden="true" />
                    </>
                  )}
                </dt>
                <dd
                  style={
                    compactFontSize
                      ? {
                          fontSize: compactFontSize,
                          overflowWrap: "break-word",
                        }
                      : undefined
                  }
                >
                  {renderedValue}
                </dd>
              </div>
            );
          })}
        </dl>

        <p className="v3-mono text-[11px] tracking-[0.04em] text-[#EDECF1]/45">
          {footnote}
        </p>
      </div>
    </section>
  );
}

function renderProjectShowcase(
  study: V3CaseStudyDetail,
  scrollContainerRef?: RefObject<HTMLDivElement | null>,
) {
  switch (study.slug) {
    case "youmed":
      return (
        <ShowcaseYouMed
          study={study}
          scrollContainerRef={scrollContainerRef}
        />
      );
    case "doctor-workspace":
      return (
        <ShowcaseDoctorWorkspace
          study={study}
          scrollContainerRef={scrollContainerRef}
        />
      );
    case "y360":
      return (
        <ShowcaseY360
          study={study}
          scrollContainerRef={scrollContainerRef}
        />
      );
    case "kcb-portal":
      return (
        <ShowcaseKcb
          study={study}
          scrollContainerRef={scrollContainerRef}
        />
      );
    case "ecommerce-ai":
      return (
        <ShowcaseEcommerceAi
          study={study}
          scrollContainerRef={scrollContainerRef}
        />
      );
  }
}

function CaseLandmark({
  asMain,
  children,
}: {
  asMain: boolean;
  children: ReactNode;
}) {
  return asMain ? <main>{children}</main> : <>{children}</>;
}

export function V3CaseDetail({
  mode,
  study,
  soundOn,
  onToggleSound,
  onClose,
  onSelectSlug,
  backHref = "/version-3#work",
}: V3CaseDetailProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [curtainPhase, setCurtainPhase] = useState<CurtainPhase>(() =>
    mode === "overlay" && !reducedMotion ? "covering" : "idle",
  );
  const [scrollProgress, setScrollProgress] = useState(0);
  const [divingSlug, setDivingSlug] = useState<CaseStudySlug | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroParallaxRef = useRef<HTMLDivElement | null>(null);
  const heroDiveMediaRef = useRef<HTMLDivElement | null>(null);
  const topScrimRef = useRef<HTMLDivElement | null>(null);
  const diveTimerRef = useRef<number | null>(null);
  const divePointerIdRef = useRef<number | null>(null);
  const divePointerOriginRef = useRef<{ x: number; y: number } | null>(null);
  const diveActiveRef = useRef(false);
  const diveWindowCleanupRef = useRef<(() => void) | null>(null);
  const introBlockRef = useRef<HTMLDivElement | null>(null);
  const inspectorListRef = useRef<HTMLDListElement | null>(null);
  const archGridRef = useRef<HTMLDivElement | null>(null);
  const deliverablesGridRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const isTransitioningRef = useRef(false);

  const scrollContainerRef = mode === "overlay" ? rootRef : undefined;
  const isDiving = divingSlug === study.slug;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const teardownDiveSession = useCallback((exitWithSound: boolean) => {
    if (diveTimerRef.current !== null) {
      window.clearTimeout(diveTimerRef.current);
      diveTimerRef.current = null;
    }
    if (diveWindowCleanupRef.current) {
      diveWindowCleanupRef.current();
      diveWindowCleanupRef.current = null;
    }
    divePointerIdRef.current = null;
    divePointerOriginRef.current = null;

    const wasDiving = diveActiveRef.current;
    diveActiveRef.current = false;
    if (wasDiving) {
      setDivingSlug(null);
      if (exitWithSound) {
        soundEngine.playClick();
      }
    }
  }, []);

  const handleHeroPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (reducedMotion) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (divePointerIdRef.current !== null) return;

      teardownDiveSession(false);

      const pointerId = e.pointerId;
      const originX = e.clientX;
      const originY = e.clientY;
      const activeSlug = study.slug;

      divePointerIdRef.current = pointerId;
      divePointerOriginRef.current = { x: originX, y: originY };

      const onWindowPointerMove = (ev: PointerEvent) => {
        if (ev.pointerId !== divePointerIdRef.current) return;
        if (diveTimerRef.current === null) return;
        const dx = ev.clientX - originX;
        const dy = ev.clientY - originY;
        const movedPastThreshold =
          ev.pointerType === "touch"
            ? Math.hypot(dx, dy) > 8
            : Math.abs(dx) + Math.abs(dy) > 5;
        if (movedPastThreshold) {
          teardownDiveSession(false);
        }
      };

      const onWindowPointerUp = (ev: PointerEvent) => {
        if (ev.pointerId !== divePointerIdRef.current) return;
        teardownDiveSession(true);
      };

      const onWindowPointerCancel = (ev: PointerEvent) => {
        if (ev.pointerId !== divePointerIdRef.current) return;
        teardownDiveSession(false);
      };

      const onWindowBlur = () => {
        teardownDiveSession(false);
      };

      window.addEventListener("pointermove", onWindowPointerMove, {
        passive: true,
      });
      window.addEventListener("pointerup", onWindowPointerUp);
      window.addEventListener("pointercancel", onWindowPointerCancel);
      window.addEventListener("blur", onWindowBlur);

      diveWindowCleanupRef.current = () => {
        window.removeEventListener("pointermove", onWindowPointerMove);
        window.removeEventListener("pointerup", onWindowPointerUp);
        window.removeEventListener("pointercancel", onWindowPointerCancel);
        window.removeEventListener("blur", onWindowBlur);
      };

      diveTimerRef.current = window.setTimeout(() => {
        diveTimerRef.current = null;
        diveActiveRef.current = true;
        setDivingSlug(activeSlug);
      }, 220);
    },
    [reducedMotion, study.slug, teardownDiveSession],
  );

  const handleHeroPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.pointerId !== divePointerIdRef.current) return;
      const origin = divePointerOriginRef.current;
      if (!origin || diveTimerRef.current === null) return;
      if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 8) {
        teardownDiveSession(false);
      }
    },
    [teardownDiveSession],
  );

  // Re-bind magnetic targets scoped to this case detail subtree
  useMagnetBindings(study.slug, rootRef);

  // Overlay entrance stair-curtain reveal (skipped cleanly when reduced-motion is preferred)
  useEffect(() => {
    if (mode !== "overlay" || reducedMotion) return;

    let innerRaf = 0;
    const outerRaf = requestAnimationFrame(() => {
      innerRaf = requestAnimationFrame(() => {
        setCurtainPhase("revealing");
        scheduleTimer(() => {
          setCurtainPhase("idle");
        }, 460);
      });
    });

    return () => {
      cancelAnimationFrame(outerRaf);
      if (innerRaf) cancelAnimationFrame(innerRaf);
    };
  }, [mode, reducedMotion, scheduleTimer]);

  // Clear all pending transition & hold-to-dive timers on unmount
  useEffect(() => {
    return () => {
      clearTimers();
      teardownDiveSession(false);
      isTransitioningRef.current = false;
    };
  }, [clearTimers, teardownDiveSession]);

  // Cancel any pending hold-to-dive timer whenever slug changes;
  // in page mode, also clear pending page-transition fallback timers.
  useEffect(() => {
    return () => {
      teardownDiveSession(false);
      if (mode === "page") {
        clearTimers();
        isTransitioningRef.current = false;
      }
    };
  }, [study.slug, mode, teardownDiveSession, clearTimers]);

  // Smoothly tween Hero media scale for Hold-to-Dive
  useEffect(() => {
    const mediaEl = heroDiveMediaRef.current;
    if (!mediaEl) return;

    if (reducedMotion) {
      gsap.killTweensOf(mediaEl);
      gsap.set(mediaEl, { clearProps: "transform" });
      return;
    }

    const tween = gsap.to(mediaEl, {
      scale: isDiving ? 1.04 : 1,
      duration: 0.45,
      ease: "power3.out",
      overwrite: "auto",
    });

    return () => {
      tween.kill();
    };
  }, [isDiving, reducedMotion]);

  // Reset scroll position to top whenever study.slug changes
  useEffect(() => {
    if (mode === "overlay") {
      if (rootRef.current) {
        rootRef.current.scrollTop = 0;
      }
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0 });
    }

    const raf = requestAnimationFrame(() => {
      setScrollProgress(0);
      if (mode === "page") {
        setCurtainPhase("idle");
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [study.slug, mode]);

  // Track reading progress + Hero scroll parallax for overlay internal scroller or standalone window scroll
  useEffect(() => {
    const applyHeroParallax = (scrollTop: number, vh: number) => {
      const parallaxEl = heroParallaxRef.current;
      if (!parallaxEl) return;

      if (reducedMotion) {
        parallaxEl.style.transform = "";
        return;
      }

      if (scrollTop <= vh * 1.2) {
        parallaxEl.style.transform = `translate3d(0, ${(scrollTop * 0.34).toFixed(1)}px, 0)`;
      }
    };

    if (mode === "overlay") {
      const container = rootRef.current;
      if (!container) return;

      const updateProgress = () => {
        const scrollTop = container.scrollTop;
        const vh = container.clientHeight || window.innerHeight;
        const maxScroll = container.scrollHeight - container.clientHeight;
        const ratio =
          maxScroll > 0
            ? Math.min(1, Math.max(0, scrollTop / maxScroll))
            : 0;
        setScrollProgress(ratio);
        topScrimRef.current?.classList.toggle("is-read", scrollTop > vh * 0.55);
        applyHeroParallax(scrollTop, vh);
      };

      updateProgress();
      container.addEventListener("scroll", updateProgress, { passive: true });
      window.addEventListener("resize", updateProgress, { passive: true });
      return () => {
        container.removeEventListener("scroll", updateProgress);
        window.removeEventListener("resize", updateProgress);
      };
    }

    const updateWindowProgress = () => {
      const scrollTop = window.scrollY;
      const vh = window.innerHeight;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - vh;
      const ratio =
        maxScroll > 0
          ? Math.min(1, Math.max(0, scrollTop / maxScroll))
          : 0;
      setScrollProgress(ratio);
      topScrimRef.current?.classList.toggle("is-read", scrollTop > vh * 0.55);
      applyHeroParallax(scrollTop, vh);
    };

    updateWindowProgress();
    window.addEventListener("scroll", updateWindowProgress, { passive: true });
    window.addEventListener("resize", updateWindowProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateWindowProgress);
      window.removeEventListener("resize", updateWindowProgress);
    };
  }, [mode, study.slug, reducedMotion]);

  // Editorial scroll reveals (Intro block, Inspector rows, Architecture nodes, Deliverables)
  useEffect(() => {
    const groupTargets = new Map<Element, HTMLElement[]>();
    const allTargets: HTMLElement[] = [];

    const registerGroup = (
      container: Element | null,
      targets: HTMLElement[],
    ) => {
      if (!container || targets.length === 0) return;
      groupTargets.set(container, targets);
      allTargets.push(...targets);
    };

    if (introBlockRef.current) {
      registerGroup(introBlockRef.current, [introBlockRef.current]);
    }
    if (inspectorListRef.current) {
      const rows = Array.from(
        inspectorListRef.current.querySelectorAll<HTMLElement>(
          ".cd-inspector-row",
        ),
      );
      registerGroup(inspectorListRef.current, rows);
    }
    if (archGridRef.current) {
      const nodes = Array.from(archGridRef.current.children).filter(
        (child): child is HTMLElement => child instanceof HTMLElement,
      );
      registerGroup(archGridRef.current, nodes);
    }
    if (deliverablesGridRef.current) {
      const cards = Array.from(deliverablesGridRef.current.children).filter(
        (child): child is HTMLElement => child instanceof HTMLElement,
      );
      registerGroup(deliverablesGridRef.current, cards);
    }

    if (allTargets.length === 0) return;

    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      gsap.killTweensOf(allTargets);
      gsap.set(allTargets, { clearProps: "opacity,transform" });
      return;
    }

    gsap.set(allTargets, { opacity: 0, y: 26 });

    const revealed = new Set<Element>();
    const tweens: gsap.core.Tween[] = [];
    const scroller = mode === "overlay" ? rootRef.current : null;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (revealed.has(entry.target)) continue;
          const passedAbove =
            entry.rootBounds !== null &&
            entry.boundingClientRect.bottom < entry.rootBounds.top;
          if (!entry.isIntersecting && !passedAbove) continue;

          const targets = groupTargets.get(entry.target);
          if (!targets || targets.length === 0) continue;

          revealed.add(entry.target);
          observer.unobserve(entry.target);

          const tween = gsap.to(targets, {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
            stagger: targets.length > 1 ? 0.07 : 0,
            clearProps: "opacity,transform",
            overwrite: "auto",
          });
          tweens.push(tween);
        }
      },
      {
        root: scroller,
        threshold: 0.08,
        rootMargin: "0px 0px -4% 0px",
      },
    );

    groupTargets.forEach((_targets, container) => {
      observer.observe(container);
    });

    return () => {
      observer.disconnect();
      tweens.forEach((tween) => tween.kill());
      gsap.killTweensOf(allTargets);
      gsap.set(allTargets, { clearProps: "opacity,transform" });
    };
  }, [mode, study.slug, reducedMotion]);

  const handleAnimatedClose = useCallback(() => {
    if (!onClose || isTransitioningRef.current) return;
    soundEngine.playClick();

    if (reducedMotion) {
      onClose();
      return;
    }

    clearTimers();
    isTransitioningRef.current = true;
    setCurtainPhase("covering");

    scheduleTimer(() => {
      isTransitioningRef.current = false;
      onClose();
    }, 430);
  }, [onClose, reducedMotion, clearTimers, scheduleTimer]);

  // Close overlay via Escape key with sound, stair wipe, and transition guard
  useEffect(() => {
    if (mode !== "overlay" || !onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleAnimatedClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, onClose, handleAnimatedClose]);

  const handleSwitchSlug = useCallback(
    (targetSlug: CaseStudySlug) => {
      if (targetSlug === study.slug || isTransitioningRef.current) return;
      soundEngine.playClick();

      if (reducedMotion) {
        if (mode === "overlay" && rootRef.current) {
          rootRef.current.scrollTop = 0;
        } else if (typeof window !== "undefined") {
          window.scrollTo({ top: 0, left: 0 });
        }
        setScrollProgress(0);
        onSelectSlug(targetSlug);
        return;
      }

      clearTimers();
      isTransitioningRef.current = true;
      setCurtainPhase("covering");

      scheduleTimer(() => {
        onSelectSlug(targetSlug);

        if (mode === "page") {
          scheduleTimer(() => {
            setCurtainPhase("idle");
            isTransitioningRef.current = false;
          }, 2200);
          return;
        }

        if (rootRef.current) {
          rootRef.current.scrollTop = 0;
        }
        setScrollProgress(0);
        setCurtainPhase("revealing");

        scheduleTimer(() => {
          setCurtainPhase("idle");
          isTransitioningRef.current = false;
        }, 460);
      }, 430);
    },
    [study.slug, mode, reducedMotion, onSelectSlug, clearTimers, scheduleTimer],
  );

  const matchingCaseStudy = useMemo(
    () => CASE_STUDIES.find((c) => c.slug === study.slug) ?? null,
    [study.slug],
  );

  const nextStudy = useMemo(() => getNextCaseStudy(study.slug), [study.slug]);
  const prevStudy = useMemo(() => getPrevCaseStudy(study.slug), [study.slug]);

  const totalCountStr = String(ALL_CASE_SLUGS.length).padStart(2, "0");
  const currentIndexStr = String(study.index).padStart(2, "0");

  const effectiveCurtainPhase: CurtainPhase = reducedMotion
    ? "idle"
    : curtainPhase;

  const curtainClassName =
    effectiveCurtainPhase === "covering"
      ? "cv-stairs is-covering"
      : effectiveCurtainPhase === "revealing"
        ? "cv-stairs is-revealing"
        : "cv-stairs";

  const content = (
    <>
      {/* Top 2px Reading Progress Fill */}
      <div
        className="cv-progress-bar"
        style={{
          transform: `scaleX(${Math.max(0, Math.min(1, scrollProgress)).toFixed(4)})`,
          backgroundColor: study.accent,
        }}
        aria-hidden="true"
      />

      {/* Top Reading Scrim for crisp top-bar legibility while scrolling */}
      <div
        ref={topScrimRef}
        className={`cv-top-scrim${isDiving ? " is-diving" : ""}`}
        aria-hidden="true"
      />

      {/* High-Contrast Centered Close Pill (1:1 diegogomes.nl .cv-close) */}
      <div className="cv-close-wrap">
        {mode === "overlay" ? (
          <button
            type="button"
            onClick={handleAnimatedClose}
            data-cursor="Close"
            data-magnetic="0.16"
            aria-label="Close case study"
            className={`cv-close v3-flip-trigger v3-mono${isDiving ? " is-diving" : ""}`}
          >
            <FlipText text="Close" backClassName="text-[#EDECF1]" />
            <kbd>Esc</kbd>
          </button>
        ) : (
          <Link
            href={backHref}
            onClick={() => soundEngine.playClick()}
            data-cursor="Work"
            data-magnetic="0.16"
            aria-label="Close case study and return to selected work"
            className={`cv-close v3-flip-trigger v3-mono${isDiving ? " is-diving" : ""}`}
          >
            <FlipText text="Close" backClassName="text-[#EDECF1]" />
            <kbd>Work</kbd>
          </Link>
        )}
      </div>

      {/* Floating Fixed Top Chrome (left breadcrumb + right sound toggle) */}
      <nav
        aria-label="Case study controls"
        className="pointer-events-none fixed inset-x-0 top-0 z-[55] flex items-center justify-between gap-2 px-4 py-3.5 sm:px-8 sm:py-5"
      >
        {/* Top-left Breadcrumb & Optional Direct URL */}
        <div className="flex min-w-0 items-center gap-2">
          <div className="v3-mono pointer-events-auto truncate border border-[#EDECF1]/16 bg-[#040306]/92 px-3 py-2 text-[10px] tracking-[0.16em] text-[#EDECF1]/90 uppercase shadow-[0_8px_24px_rgba(4,3,6,0.45)] ring-1 ring-white/20 backdrop-blur-md sm:text-[11px]">
            <span style={{ color: study.accent }}>FIG. {currentIndexStr}</span>
            <span className="hidden text-[#A4A2A9] min-[420px]:inline">
              {" "}
              / {totalCountStr}
            </span>
            <span className="hidden text-[#A4A2A9] lg:inline">
              {" "}
              — {study.shortTitle}
            </span>
          </div>

          {mode === "overlay" && (
            <Link
              href={`/version-3/work/${study.slug}`}
              onClick={() => soundEngine.playClick()}
              data-cursor="Open page"
              data-magnetic="0.14"
              className="v3-mono pointer-events-auto hidden shrink-0 items-center gap-1.5 border border-[#EDECF1]/16 bg-[#040306]/92 px-3 py-2 text-[10px] tracking-[0.14em] text-[#EDECF1]/85 uppercase shadow-[0_8px_24px_rgba(4,3,6,0.45)] ring-1 ring-white/20 backdrop-blur-md transition hover:border-[#B4A1FB]/60 hover:text-[#EDECF1] sm:inline-flex sm:text-[11px]"
            >
              <span>Direct URL</span>
              <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>

        {/* Top-right Sound Toggle Chrome */}
        <div
          className={`flex shrink-0 items-center gap-2 sm:gap-2.5 ${
            mode === "overlay" ? "pr-3 sm:pr-4" : ""
          }`}
        >
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundOn}
            aria-label={
              soundOn ? "Sound on. Turn sound off" : "Sound off. Turn sound on"
            }
            data-cursor={soundOn ? "Sound off" : "Sound on"}
            data-magnetic="0.14"
            className="v3-mono pointer-events-auto inline-flex items-center gap-2.5 border border-[#EDECF1]/16 bg-[#040306]/92 px-3 py-2 text-[10px] tracking-[0.14em] text-[#EDECF1]/90 uppercase shadow-[0_8px_24px_rgba(4,3,6,0.45)] ring-1 ring-white/20 backdrop-blur-md transition hover:border-[#B4A1FB]/60 hover:text-[#EDECF1] sm:px-3.5 sm:text-[11px]"
          >
            <span
              className={`v3-hs-bars ${soundOn ? "is-on" : ""}`}
              aria-hidden="true"
            >
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="hidden sm:inline">
              {soundOn ? "Sound on" : "Sound off"}
            </span>
          </button>
        </div>
      </nav>

      <CaseLandmark asMain={mode === "page"}>
        <article className="relative min-h-screen w-full overflow-x-clip bg-[#040306] text-[#EDECF1]">
          {/* =====================================================
              01 · FULL-BLEED 100SVH HERO STAGE (.cd-hero-full)
             ===================================================== */}
          <header
            aria-label={`${study.title} hero`}
            className={`cd-hero-full border-b border-[#EDECF1]/12 ${
              isDiving ? "is-diving" : ""
            }`}
          >
            <div
              ref={heroParallaxRef}
              onPointerDown={handleHeroPointerDown}
              onPointerMove={handleHeroPointerMove}
              data-cursor={isDiving ? "Inspecting" : "Hold"}
              className="cd-hero-full-media touch-pan-y select-none"
            >
              <div
                ref={heroDiveMediaRef}
                className="relative z-[1] h-full w-full isolate origin-center will-change-transform"
              >
                {study.slug === "youmed" || !matchingCaseStudy ? (
                  <V3FlexCarousel
                    slides={YOUMED_HERO_SLIDES}
                    accentColor={study.accent}
                    variant="hero"
                    diving={isDiving}
                  />
                ) : (
                  <V3WorkReel
                    project={matchingCaseStudy}
                    hovered={false}
                    tintColor={study.accent}
                    variant="hero"
                    diving={isDiving}
                  />
                )}
              </div>
            </div>

            <div className="cd-hero-full-info">
              <p
                className="cd-hero-fig v3-mono"
                style={{ color: study.accent }}
              >
                <DecryptedText text={study.figLabel} />
              </p>

              <h1 className="cd-hero-display max-w-full break-words max-sm:text-[clamp(2.5rem,11.2vw,3.375rem)]">
                {study.shortTitle}
              </h1>

              {study.title !== study.shortTitle && (
                <p className="v3-mono mt-0.5 text-xs tracking-[0.14em] text-[#EDECF1]/68 uppercase sm:text-[13px]">
                  {study.title}
                </p>
              )}
            </div>

            {/* Subtle Fine-Pointer Desktop Hold-to-Dive Hint Pill */}
            {!reducedMotion && (
              <div
                aria-live="polite"
                className="v3-mono pointer-events-none absolute right-5 bottom-6 z-[6] hidden items-center gap-2 border border-[#EDECF1]/16 bg-[#040306]/82 px-3 py-1.5 text-[10px] tracking-[0.16em] text-[#EDECF1]/78 uppercase backdrop-blur-md sm:right-11 sm:bottom-8 md:inline-flex [@media(hover:none)]:hidden [@media(pointer:coarse)]:hidden"
              >
                <span
                  className="size-1.5 rounded-full transition-transform duration-300"
                  style={{
                    backgroundColor: study.accent,
                    transform: isDiving ? "scale(1.35)" : "scale(1)",
                  }}
                  aria-hidden="true"
                />
                <span>
                  {isDiving ? "Release to exit" : "Hold stage to dive"}
                </span>
              </div>
            )}
          </header>

          {/* =====================================================
              02 · ASYMMETRIC 12-COL EDITORIAL INTRO + INSPECTOR
             ===================================================== */}
          <section
            aria-label="Project overview and specifications"
            className="mx-auto max-w-[1440px] px-5 py-20 sm:px-11 sm:py-28"
          >
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div ref={introBlockRef} className="lg:col-span-7">
                <p className="text-[clamp(1.35rem,2.25vw,2.65rem)] leading-[1.16] font-bold tracking-[-0.02em] text-[#EDECF1]">
                  {study.lede}
                </p>
              </div>

              <div className="lg:col-span-4 lg:col-start-9">
                <dl ref={inspectorListRef} className="cd-inspector v3-mono">
                  {study.inspector.map((item) => (
                    <div key={item.label} className="cd-inspector-row">
                      <dt>{item.label}</dt>
                      <dd className="text-xs leading-snug sm:text-[13px]">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                {study.liveUrl && (
                  <div className="mt-6">
                    <a
                      href={study.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => soundEngine.playClick()}
                      data-cursor="Visit"
                      data-magnetic="0.16"
                      className="v3-flip-trigger v3-mono inline-flex items-center gap-3 border border-[#EDECF1]/28 bg-[#0C0815]/60 px-5 py-3 text-xs font-medium tracking-[0.14em] text-[#EDECF1] uppercase transition hover:border-[#B4A1FB] hover:text-[#B4A1FB]"
                    >
                      <FlipText
                        text={study.liveLabel ?? "Visit Live Project ↗"}
                        backClassName="text-[#B4A1FB]"
                      />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Optional Top Metrics Bar */}
          {study.metricsPosition === "top" && (
            <div className="pb-20 sm:pb-28">
              <CaseMetricsBar
                key={study.slug}
                metrics={study.metrics}
                footnote={study.metricsFootnote}
                accent={study.accent}
                scrollContainerRef={scrollContainerRef}
              />
            </div>
          )}

          {/* =====================================================
              03 · BESPOKE PER-PROJECT INTERACTIVE SHOWCASE
             ===================================================== */}
          <section
            aria-label={`${study.shortTitle} interactive case showcase`}
            className="w-full border-t border-[#EDECF1]/12 py-16 sm:py-24"
          >
            {renderProjectShowcase(study, scrollContainerRef)}
          </section>

          {/* Optional Bottom Metrics Bar (e.g. Doctor Workspace) */}
          {study.metricsPosition === "bottom" && (
            <div className="space-y-16 pb-20 sm:space-y-24 sm:pb-28">
              <CaseMetricsBar
                key={study.slug}
                metrics={study.metrics}
                footnote={study.metricsFootnote}
                accent={study.accent}
                scrollContainerRef={scrollContainerRef}
              />
              <div className="cd-block mx-auto grid max-w-[1440px] px-5 sm:px-11 lg:grid-cols-12">
                <div className="lg:col-span-6 lg:col-start-3">
                  <h3
                    className="v3-mono text-[11px] tracking-[0.16em] uppercase"
                    style={{ color: study.accent }}
                  >
                    The result
                  </h3>
                  <p className="mt-3.5 text-[clamp(1.2rem,1.75vw,2rem)] leading-[1.42] text-[#EDECF1]/90">
                    {study.result}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================
              04 · SYSTEM ARCHITECTURE FLOW & DELIVERABLES
             ===================================================== */}
          <section
            aria-label="System architecture and key deliverables"
            className="mx-auto max-w-[1440px] border-t border-[#EDECF1]/12 px-5 py-16 sm:px-11 sm:py-24"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="v3-mono text-[11px] tracking-[0.2em] text-[#A4A2A9] uppercase">
                  System Blueprint
                </div>
                <h2 className="mt-2 text-2xl font-black tracking-[-0.03em] text-[#EDECF1] uppercase sm:text-4xl">
                  Architecture &amp; Deliverables
                </h2>
              </div>
              <span className="v3-mono text-[11px] tracking-[0.14em] text-[#A4A2A9] uppercase">
                04 Nodes · {String(study.deliverables.length).padStart(2, "0")}{" "}
                Deliverables
              </span>
            </div>

            {/* 4-Node Architecture Strip */}
            <div className="mt-8 border border-[#EDECF1]/12 bg-[#140C23]/30 p-5 sm:p-6">
              <div
                className="v3-mono text-[10px] tracking-[0.18em] uppercase"
                style={{ color: study.accent }}
              >
                System Architecture Flow
              </div>
              <div
                ref={archGridRef}
                className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
              >
                {study.diagramNodes.map((node, idx) => (
                  <FigmaCard
                    key={node.label}
                    variant="subtle"
                    className="relative flex flex-col justify-between p-4"
                  >
                    <div className="v3-mono flex items-center justify-between text-[10px] tracking-[0.14em]">
                      <span style={{ color: study.accent }}>0{idx + 1}</span>
                      {idx < study.diagramNodes.length - 1 && (
                        <span
                          className="hidden text-[#A4A2A9]/60 lg:inline"
                          aria-hidden="true"
                        >
                          →
                        </span>
                      )}
                    </div>
                    <div className="mt-3 text-base font-bold text-[#EDECF1]">
                      {node.label}
                    </div>
                    <div className="v3-mono mt-1 text-[11px] text-[#A4A2A9]">
                      {node.sublabel}
                    </div>
                  </FigmaCard>
                ))}
              </div>
            </div>

            {/* Numbered Deliverables Grid */}
            <div className="mt-10">
              <h3 className="v3-mono text-[11px] tracking-[0.18em] text-[#A4A2A9] uppercase">
                Key Deliverables
              </h3>
              <div
                ref={deliverablesGridRef}
                className="mt-4 grid gap-3.5 sm:grid-cols-2"
              >
                {study.deliverables.map((item, idx) => (
                  <FigmaCard
                    key={item}
                    className="flex items-start gap-3.5 p-4 sm:p-5"
                  >
                    <span
                      className="v3-mono mt-0.5 shrink-0 text-xs font-bold"
                      style={{ color: study.accent }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm leading-relaxed text-[#EDECF1]/90 sm:text-[15px]">
                      {item}
                    </span>
                  </FigmaCard>
                ))}
              </div>
            </div>

            {/* Stack Mono Pills */}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#EDECF1]/12 pt-6">
              <div className="flex flex-wrap gap-2">
                {study.stack.map((tech) => (
                  <span
                    key={tech}
                    className="v3-mono border border-[#EDECF1]/16 bg-[#0B0814] px-3 py-1.5 text-[11px] tracking-[0.08em] text-[#EDECF1]/88"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {study.liveUrl && (
                <a
                  href={study.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => soundEngine.playClick()}
                  data-cursor="Visit"
                  data-magnetic="0.14"
                  className="v3-flip-trigger v3-mono border border-[#EDECF1]/20 px-4 py-2 text-xs text-[#EDECF1] transition hover:border-[#B4A1FB]"
                >
                  <FlipText
                    text={study.liveLabel ?? "Visit Live Project ↗"}
                    backClassName="text-[#B4A1FB]"
                  />
                </a>
              )}
            </div>
          </section>

          {/* =====================================================
              05 · .cd-next-giant EDITORIAL NEXT PROJECT FOOTER
             ===================================================== */}
          <footer
            aria-label="Next and previous case studies"
            className="w-full border-t border-[#EDECF1]/14"
          >
            <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-11 sm:py-32">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="v3-mono text-[11px] tracking-[0.16em] text-[#A4A2A9] uppercase">
                  <span className="text-[#EDECF1]/88">Next project</span>
                  <span className="mx-2 text-[#EDECF1]/28">/</span>
                  <span style={{ color: nextStudy.accent }}>
                    {nextStudy.figLabel}
                  </span>
                </p>

                <button
                  type="button"
                  onClick={() => handleSwitchSlug(prevStudy.slug)}
                  data-cursor="Previous"
                  data-magnetic="0.14"
                  className="v3-flip-trigger v3-mono text-[11px] tracking-[0.14em] text-[#A4A2A9] uppercase transition hover:text-[#EDECF1]"
                >
                  <FlipText
                    text={`← Prev (${prevStudy.shortTitle})`}
                    backClassName="text-[#B4A1FB]"
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleSwitchSlug(nextStudy.slug)}
                data-cursor="Next"
                className="cd-next-giant mt-4 flex w-full cursor-pointer items-end justify-between gap-6 text-left text-[#EDECF1]"
              >
                <b className="cd-next-giant-title min-w-0 break-words">
                  {nextStudy.shortTitle}
                </b>
                <i className="cd-next-giant-arrow shrink-0" aria-hidden="true">
                  &rarr;
                </i>
              </button>
            </div>
          </footer>
        </article>
      </CaseLandmark>

      {/* 10-Bar Stair Curtain Transition Overlay */}
      <div className={curtainClassName} aria-hidden="true">
        {STAIR_INDICES.map((idx) => (
          <i key={idx} style={{ ["--i" as string]: idx }} />
        ))}
      </div>
    </>
  );

  if (mode === "overlay") {
    return (
      <div
        ref={rootRef}
        className="h-full w-full overflow-x-clip overflow-y-auto"
      >
        {content}
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative min-h-screen w-full">
      {content}
    </div>
  );
}

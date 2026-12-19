"use client";

import Image from "next/image";
import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { soundEngine } from "@/app/version-2/components/audio-engine";
import { CASE_STUDIES } from "@/app/version-2/data/v2-portfolio";
import { FlipText } from "./components/flip-text";
import { OrbitCards } from "./components/orbit-cards";
import { FigmaHoverOverlay } from "@/components/ui/figma-hover-frame";
import { V3About } from "./components/v3-about";
import { V3AmbientStage } from "./components/v3-ambient-stage";
import { V3ContactSignature } from "./components/v3-contact-signature";
import { V3HeroSilhouette } from "./components/v3-hero-silhouette";
import { V3HeroWebGL } from "./components/v3-hero-webgl";
import { V3Hud } from "./components/v3-hud";
import { V3Intro } from "./components/v3-intro";
import { V3Manifesto } from "./components/v3-manifesto";
import { useV3ScrollDirector } from "./components/v3-scroll-director";
import { V3Services } from "./components/v3-services";
import {
  DecryptedText,
  TrueFocus,
  useMagnetBindings,
} from "./components/v3-text-fx";
import { V3WorkModal } from "./components/v3-work-modal";
import { V3WorkShowcase } from "./components/v3-work-showcase";
import { V3_CHAPTERS, type V3Chapter } from "./data/v3-data";
import {
  isCaseStudySlug,
  parseCaseSlugFromSearch,
} from "./data/v3-case-studies";
import {
  V3_INTRO_SEEN_KEY,
  clearBootGatePendingClass,
  resetBootGateWindowState,
  runV3IntroPreload,
  shouldShowIntroOnBoot,
  syncBootGateDomProgress,
} from "./lib/v3-boot-preloader";

gsap.registerPlugin(ScrollTrigger);

const STAGE3_DISCIPLINE_TAGS = [
  "Frontend architecture",
  "Healthcare SaaS",
  "Real-time Socket.io",
  "AI workflows",
  "Motion & WebGL",
];

// Subtle per-project dark sheet ambient tints matching diegogomes.nl (Item 1 kept untouched)
const WORK_SHEET_TINTS: Record<string, string> = {
  "doctor-workspace": "rgb(8 12 30 / 0.995)",
  y360: "rgb(14 11 20 / 0.995)",
  "kcb-portal": "rgb(15 15 18 / 0.995)",
  // "ecommerce-ai": "rgb(12 19 14 / 0.995)",
};

// Selected Work visible slugs (item cuối tạm ẩn bằng comment, không xóa dữ liệu)
const VISIBLE_WORK_SLUGS: readonly string[] = [
  "youmed",
  "doctor-workspace",
  "y360",
  "kcb-portal",
  // "ecommerce-ai",
];

const SELECTED_WORK_ITEMS = CASE_STUDIES.filter((project) =>
  VISIBLE_WORK_SLUGS.includes(project.slug)
);

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

// Piecewise scroll mapper with 2 breathing Hold Stops (peak Stage 2 & peak Stage 3)
// #work dark curtain overlaps the last 25% (raw 0.75 -> 1.00)
const mapHeroProgress = (raw: number) => {
  if (raw < 0.2) return (raw / 0.2) * 0.25;
  if (raw < 0.3) return 0.25;
  if (raw < 0.64) return 0.25 + ((raw - 0.3) / 0.34) * 0.5;
  if (raw < 0.75) return 0.75;
  return 0.75 + ((raw - 0.75) / 0.25) * 0.25;
};

export default function Version3Page() {
  const [activeChapter, setActiveChapter] = useState<V3Chapter>(V3_CHAPTERS[0]);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [introBooting, setIntroBooting] = useState(false);
  const [introOpen, setIntroOpen] = useState(false);
  const [introWarmStart, setIntroWarmStart] = useState(false);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [heroHudLight, setHeroHudLight] = useState(false);
  const [manifestoHudLight, setManifestoHudLight] = useState(false);
  const hudLight = heroHudLight || manifestoHudLight;

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroTopRef = useRef<HTMLDivElement | null>(null);
  const heroTitleRef = useRef<HTMLDivElement | null>(null);
  const heroStatementRef = useRef<HTMLParagraphElement | null>(null);
  const heroBottomRef = useRef<HTMLDivElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const heroSilRef = useRef<HTMLDivElement | null>(null);
  const orbitWrapRef = useRef<HTMLDivElement | null>(null);
  const heroFlatGridRef = useRef<HTMLDivElement | null>(null);
  const stage2FloorRef = useRef<HTMLDivElement | null>(null);
  const stage2Line1Ref = useRef<HTMLDivElement | null>(null);
  const stage2Line2Ref = useRef<HTMLDivElement | null>(null);
  const stage2DotLineRef = useRef<HTMLDivElement | null>(null);
  const stage3IrisRef = useRef<HTMLDivElement | null>(null);
  const stage3RingSvgRef = useRef<SVGSVGElement | null>(null);
  const stage3RingCircleRef = useRef<SVGCircleElement | null>(null);
  const stage3SilStageRef = useRef<HTMLDivElement | null>(null);
  const stage3DiscRef = useRef<HTMLDivElement | null>(null);
  const stage3TitleRef = useRef<HTMLDivElement | null>(null);
  const workCurtainRef = useRef<HTMLDivElement | null>(null);
  const workStackRef = useRef<HTMLDivElement | null>(null);
  const bootSkipHadFocusRef = useRef(false);

  // Ensure SPA client-side entries into /version-3 activate #v3-boot-gate before first paint
  useLayoutEffect(() => {
    const bootWin = window as Window & {
      __v3IntroSkippedEarly?: boolean;
      __v3BootTimedOut?: boolean;
    };
    const root = document.documentElement;
    if (root.classList.contains("v3-intro-pending")) return;
    if (bootWin.__v3IntroSkippedEarly || bootWin.__v3BootTimedOut) return;

    let introSeen = false;
    try {
      introSeen = sessionStorage.getItem(V3_INTRO_SEEN_KEY) === "1";
    } catch {
      introSeen = false;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
      shouldShowIntroOnBoot({
        search: window.location.search,
        hash: window.location.hash,
        reducedMotion,
        introSeen,
      })
    ) {
      resetBootGateWindowState();
      root.classList.add("v3-intro-pending");
    }
  }, []);

  // Coordinate pre-paint #v3-boot-gate loader -> critical asset/font preload -> seamless Beat 1 V3Intro handoff
  useEffect(() => {
    let cancelled = false;

    const bootWin = window as Window & {
      __v3BootHydrated?: boolean;
      __v3IntroSkippedEarly?: boolean;
      __v3BootTimedOut?: boolean;
    };
    const root = document.documentElement;
    root.classList.add("v3-booted");
    bootWin.__v3BootHydrated = true;

    const bootRaf = requestAnimationFrame(() => {
      if (cancelled) return;

      const initialCase = parseCaseSlugFromSearch(window.location.search);
      if (initialCase) {
        clearBootGatePendingClass();
        setSoundOn(soundEngine.isEnabled());
        setActiveSlug(initialCase);
        return;
      }

      if (bootWin.__v3IntroSkippedEarly || bootWin.__v3BootTimedOut) {
        clearBootGatePendingClass();
        setSoundOn(soundEngine.isEnabled());
        return;
      }

      let introSeen = false;
      try {
        introSeen = sessionStorage.getItem(V3_INTRO_SEEN_KEY) === "1";
      } catch {
        introSeen = false;
      }

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const shouldShow =
        root.classList.contains("v3-intro-pending") ||
        shouldShowIntroOnBoot({
          search: window.location.search,
          hash: window.location.hash,
          reducedMotion,
          introSeen,
        });

      if (!shouldShow) {
        clearBootGatePendingClass();
        setSoundOn(soundEngine.isEnabled());
        return;
      }

      root.classList.add("v3-intro-pending");
      setIntroBooting(true);

      void runV3IntroPreload({
        onProgress: syncBootGateDomProgress,
        isCancelled: () => cancelled,
      }).then((result) => {
        if (cancelled) return;

        if (result.skipped) {
          setIntroBooting(false);
          clearBootGatePendingClass();
          setSoundOn(soundEngine.isEnabled());
          requestAnimationFrame(() => ScrollTrigger.refresh());
          return;
        }

        const activeEl = document.activeElement as HTMLElement | null;
        bootSkipHadFocusRef.current = Boolean(
          activeEl?.closest?.("[data-v3-boot-skip]")
        );

        if (!soundEngine.isEnabled()) {
          soundEngine.setEnabled(true, false);
        }
        setSoundOn(true);
        setIntroWarmStart(true);
        setIntroOpen(true);
        setIntroBooting(false);
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(bootRaf);
      window.setTimeout(() => {
        if (!document.getElementById("v3-boot-gate")) {
          clearBootGatePendingClass();
          resetBootGateWindowState();
        }
      }, 0);
    };
  }, []);

  // Crossfade #v3-boot-gate out ONLY after <V3Intro warmStart /> has committed to the DOM underneath
  useEffect(() => {
    if (!introOpen || !introWarmStart) return;
    const root = document.documentElement;
    if (!root.classList.contains("v3-intro-pending")) return;

    root.classList.add("v3-boot-handoff");

    if (bootSkipHadFocusRef.current) {
      bootSkipHadFocusRef.current = false;
      const introSkipBtn = document.querySelector<HTMLButtonElement>(
        "[data-v3-intro-skip]"
      );
      introSkipBtn?.focus({ preventScroll: true });
    }

    const timer = window.setTimeout(() => {
      clearBootGatePendingClass();
    }, 160);

    return () => {
      window.clearTimeout(timer);
    };
  }, [introOpen, introWarmStart]);

  const handleSelectCase = useCallback((slug: string | null) => {
    const normalized = slug && isCaseStudySlug(slug) ? slug : null;
    setActiveSlug(normalized);

    try {
      const url = new URL(window.location.href);
      if (normalized) {
        url.searchParams.set("case", normalized);
      } else {
        url.searchParams.delete("case");
      }
      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(null, "", nextUrl);
    } catch {
      // ignore history errors
    }
  }, []);

  const handleCloseCase = useCallback(
    () => handleSelectCase(null),
    [handleSelectCase]
  );

  const handleFinishIntro = useCallback(() => {
    clearBootGatePendingClass();
    setIntroOpen(false);
    setIntroWarmStart(false);
    try {
      sessionStorage.setItem(V3_INTRO_SEEN_KEY, "1");
    } catch {
      // ignore
    }
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  const handleChapterChange = useCallback((ch: V3Chapter) => {
    setActiveChapter(ch);
  }, []);

  const handleProgress = useCallback((p: number) => {
    setScrollProgress(p);
  }, []);

  const { scrollToTarget, jumpToTarget } = useV3ScrollDirector({
    onChapterChange: handleChapterChange,
    onProgress: handleProgress,
    locked: introBooting || introOpen || Boolean(activeSlug),
  });

  useEffect(() => {
    if (!introOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [introOpen]);

  useMagnetBindings(introOpen);

  // Pinned 3-stage Hero -> Identity -> Discipline scroll transition (inspired by diegogomes.nl)
  useEffect(() => {
    const section = heroSectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mm = gsap.matchMedia();
    let lastStage: 0 | 1 | 2 | 3 = 0;
    let lastHudLight = false;
    let lastTickedCount = 0;
    let lastOrbitVisible = true;

    mm.add(
      {
        isDesktop: "(min-width: 768px)",
        isMobile: "(max-width: 767px)",
      },
      (context) => {
        const { isDesktop } = context.conditions as {
          isDesktop: boolean;
          isMobile: boolean;
        };

        // Overlap #work curtain by exact hero height so it pushes UP directly over pinned Stage 3
        // with zero gap even on viewports shorter than min-h-[650px]
        const syncWorkOverlap = () => {
          if (workCurtainRef.current) {
            gsap.set(workCurtainRef.current, {
              marginTop: -section.offsetHeight,
            });
          }
        };
        syncWorkOverlap();
        ScrollTrigger.addEventListener("refreshInit", syncWorkOverlap);

        const silTargets = [heroStageRef.current, stage3SilStageRef.current].filter(
          Boolean
        ) as HTMLDivElement[];
        if (silTargets.length) {
          gsap.set(silTargets, {
            transformOrigin: "50% 100%",
            xPercent: 0,
            yPercent: 0,
            scale: 1,
          });
        }

        // Initial hidden states for Stage 2 & Stage 3 elements
        if (stage2FloorRef.current) {
          gsap.set(stage2FloorRef.current, { autoAlpha: 0, yPercent: 18 });
        }
        if (stage2Line1Ref.current) {
          gsap.set(stage2Line1Ref.current, { autoAlpha: 0, yPercent: 110 });
        }
        if (stage2Line2Ref.current) {
          gsap.set(stage2Line2Ref.current, { autoAlpha: 0, yPercent: 110 });
        }
        if (stage2DotLineRef.current) {
          gsap.set(stage2DotLineRef.current, { autoAlpha: 0, yPercent: 110 });
        }
        if (stage3TitleRef.current) {
          gsap.set(stage3TitleRef.current, {
            autoAlpha: 0,
            yPercent: 110,
            scale: 0.96,
          });
        }
        if (stage3IrisRef.current) {
          stage3IrisRef.current.style.visibility = "hidden";
          stage3IrisRef.current.style.clipPath = "circle(0px at 50% 50%)";
        }
        if (stage3RingSvgRef.current) {
          stage3RingSvgRef.current.style.opacity = "0";
        }
        if (stage3DiscRef.current) {
          stage3DiscRef.current.style.setProperty("--dp", "0");
          gsap.set(stage3DiscRef.current, { yPercent: 0 });
        }

        // Normalized logical timeline t in [0, 1], driven via hold-mapped scroll progress
        const tl = gsap.timeline({ paused: true });

        /* =========================================================
           PHASE 1 -> 2 (t: 0.00 -> 0.25): HERO -> IDENTITY
           ========================================================= */
        if (heroTopRef.current) {
          tl.to(
            heroTopRef.current,
            { yPercent: -60, autoAlpha: 0, ease: "power2.inOut", duration: 0.09 },
            0
          );
        }
        if (heroTitleRef.current) {
          tl.to(
            heroTitleRef.current,
            {
              yPercent: -35,
              scale: 0.94,
              autoAlpha: 0,
              ease: "power2.inOut",
              duration: 0.1,
            },
            0
          );
        }
        if (heroStatementRef.current) {
          tl.to(
            heroStatementRef.current,
            { yPercent: 55, autoAlpha: 0, ease: "power2.inOut", duration: 0.09 },
            0
          );
        }
        if (heroBottomRef.current) {
          tl.to(
            heroBottomRef.current,
            { yPercent: 55, autoAlpha: 0, ease: "power2.inOut", duration: 0.09 },
            0
          );
        }

        if (silTargets.length) {
          // Match diegogomes.nl silNext: silhouette + OrbitCards sit cleanly in lower-right quadrant
          tl.to(
            silTargets,
            {
              xPercent: isDesktop ? 30 : 22,
              yPercent: isDesktop ? 10 : 14,
              scale: isDesktop ? 0.58 : 0.54,
              ease: "power2.inOut",
              duration: 0.19,
            },
            0.02
          );
        }

        if (heroFlatGridRef.current) {
          tl.to(
            heroFlatGridRef.current,
            { opacity: 0.35, ease: "power2.inOut", duration: 0.16 },
            0.05
          );
        }

        if (stage2FloorRef.current) {
          tl.to(
            stage2FloorRef.current,
            { autoAlpha: 1, yPercent: 0, ease: "power2.out", duration: 0.16 },
            0.05
          );
        }
        if (stage2Line1Ref.current) {
          tl.to(
            stage2Line1Ref.current,
            { autoAlpha: 1, yPercent: 0, ease: "power3.out", duration: 0.13 },
            0.09
          );
        }
        if (stage2Line2Ref.current) {
          tl.to(
            stage2Line2Ref.current,
            { autoAlpha: 1, yPercent: 0, ease: "power3.out", duration: 0.12 },
            0.12
          );
        }
        if (stage2DotLineRef.current) {
          tl.to(
            stage2DotLineRef.current,
            { autoAlpha: 1, yPercent: 0, ease: "power3.out", duration: 0.12 },
            0.12
          );
        }

        /* =========================================================
           PHASE 2 -> 3 (t: 0.25 -> 0.75): CLEAN EXIT -> IRIS WIPE -> DISCIPLINE
           ========================================================= */
        // 1. Clean masked rise-out of Stage 2 text & OrbitCards BEFORE Iris Wipe opens
        if (stage2Line1Ref.current) {
          tl.to(
            stage2Line1Ref.current,
            { yPercent: -115, autoAlpha: 0, ease: "power2.in", duration: 0.08 },
            0.25
          );
        }
        if (stage2Line2Ref.current) {
          tl.to(
            stage2Line2Ref.current,
            { yPercent: -115, autoAlpha: 0, ease: "power2.in", duration: 0.08 },
            0.26
          );
        }
        if (stage2DotLineRef.current) {
          tl.to(
            stage2DotLineRef.current,
            { yPercent: -115, autoAlpha: 0, ease: "power2.in", duration: 0.08 },
            0.26
          );
        }
        if (orbitWrapRef.current) {
          // Animate only autoAlpha (no transform) so orbitWrapRef never creates a stacking context in Stages 1-2
          tl.to(
            orbitWrapRef.current,
            { autoAlpha: 0, ease: "power2.inOut", duration: 0.09 },
            0.26
          );
        }
        if (stage2FloorRef.current) {
          tl.to(
            stage2FloorRef.current,
            { autoAlpha: 0, yPercent: 16, ease: "power2.in", duration: 0.1 },
            0.27
          );
        }
        if (heroFlatGridRef.current) {
          tl.to(
            heroFlatGridRef.current,
            { opacity: 1, ease: "power2.out", duration: 0.12 },
            0.28
          );
        }

        // 2. Zoom both dark-stage & light-iris silhouettes in exact subpixel lockstep to center
        if (silTargets.length) {
          tl.to(
            silTargets,
            {
              xPercent: 0,
              yPercent: 0,
              scale: isDesktop ? 1.24 : 1.08,
              ease: "power3.inOut",
              duration: 0.19,
            },
            0.31
          );
        }

        // 3. Stage 3 giant inverted AI ENGINEER rises cleanly AFTER Iris Wipe > 60% open
        if (stage3TitleRef.current) {
          tl.to(
            stage3TitleRef.current,
            {
              autoAlpha: 1,
              yPercent: 0,
              scale: 1,
              ease: "power3.out",
              duration: 0.12,
            },
            0.44
          );
        }

        /* =========================================================
           WORK CURTAIN RECESS (t: 0.75 -> 1.00)
           ========================================================= */
        if (stage3TitleRef.current) {
          tl.to(
            stage3TitleRef.current,
            { yPercent: -12, scale: 0.95, ease: "none", duration: 0.25 },
            0.75
          );
        }
        if (silTargets.length) {
          tl.to(
            silTargets,
            { yPercent: -6, ease: "none", duration: 0.25 },
            0.75
          );
        }
        if (stage3DiscRef.current) {
          tl.to(
            stage3DiscRef.current,
            { yPercent: -8, ease: "none", duration: 0.25 },
            0.75
          );
        }
        // Guarantee timeline duration is strictly 1.0
        tl.to({}, { duration: 0.001 }, 0.999);

        const syncFrame = (raw: number) => {
          const t = mapHeroProgress(raw);
          tl.progress(t);

          // Radial Iris Polarity Wipe (t: 0.34 -> 0.50) expanding from the silhouette's head
          const wipeP = clamp01((t - 0.34) / 0.16);
          const iris = stage3IrisRef.current;
          const ringSvg = stage3RingSvgRef.current;
          const ringCircle = stage3RingCircleRef.current;

          if (iris) {
            if (wipeP <= 0) {
              iris.style.visibility = "hidden";
              iris.style.clipPath = "circle(0px at 50% 50%)";
              if (ringSvg) ringSvg.style.opacity = "0";
            } else if (wipeP >= 1) {
              iris.style.visibility = "visible";
              iris.style.clipPath = "none";
              if (ringSvg) ringSvg.style.opacity = "0";
            } else {
              const secW = section.offsetWidth || window.innerWidth;
              const secH = section.offsetHeight || window.innerHeight;
              const stageW = heroStageRef.current?.offsetWidth || secW;
              const curX = heroStageRef.current
                ? Number(gsap.getProperty(heroStageRef.current, "xPercent")) || 0
                : 0;
              const curY = heroStageRef.current
                ? Number(gsap.getProperty(heroStageRef.current, "yPercent")) || 0
                : 0;
              const curScale = heroStageRef.current
                ? Number(gsap.getProperty(heroStageRef.current, "scale")) || 1
                : 1;

              const headX = secW * 0.5 + (curX / 100) * stageW;
              const headY = Math.max(
                secH * 0.16,
                secH * (1 - 0.73 * curScale) + (curY / 100) * secH
              );
              const maxR =
                Math.hypot(
                  Math.max(headX, secW - headX),
                  Math.max(headY, secH - headY)
                ) * 1.04;
              const r = Math.pow(wipeP, 1.7) * maxR;

              iris.style.visibility = "visible";
              iris.style.clipPath = `circle(${r.toFixed(1)}px at ${headX.toFixed(1)}px ${headY.toFixed(1)}px)`;

              if (ringSvg && ringCircle) {
                ringCircle.setAttribute("cx", headX.toFixed(1));
                ringCircle.setAttribute("cy", headY.toFixed(1));
                ringCircle.setAttribute("r", r.toFixed(1));
                ringSvg.style.opacity = Math.sin(wipeP * Math.PI).toFixed(3);
              }
            }
          }

          // Subtle chime when OrbitCards withdraw or return across the Stage 2 -> 3 boundary
          const orbitVisible = t < 0.31;
          if (orbitVisible !== lastOrbitVisible) {
            lastOrbitVisible = orbitVisible;
            soundEngine.playClick();
          }

          // Stage 3 Editorial Lede + 5 Discipline Tags (--dp: 0 -> 1 across t: 0.48 -> 0.74)
          const dp = clamp01((t - 0.48) / 0.26);
          if (stage3DiscRef.current) {
            stage3DiscRef.current.style.setProperty("--dp", dp.toFixed(4));
          }

          const tickedCount = STAGE3_DISCIPLINE_TAGS.filter(
            (_, idx) => dp * 8.5 - idx * 1.05 - 1.8 > 0
          ).length;
          if (tickedCount > lastTickedCount) {
            for (let i = lastTickedCount; i < tickedCount; i++) {
              soundEngine.playDrop(i);
            }
          }
          lastTickedCount = tickedCount;

          // Deterministic HUD Light Mode & Active Chapter (100% synced forward & backward)
          const nextHudLight = wipeP >= 0.55 && raw < 0.975;
          if (nextHudLight !== lastHudLight) {
            lastHudLight = nextHudLight;
            setHeroHudLight(nextHudLight);
          }

          const nextStage: 0 | 1 | 2 | 3 =
            raw >= 0.975 ? 3 : wipeP >= 0.55 ? 2 : t >= 0.14 ? 1 : 0;
          if (nextStage !== lastStage) {
            lastStage = nextStage;
            handleChapterChange(V3_CHAPTERS[nextStage]);
          }
        };

        const st = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "+=400%",
          pin: true,
          anticipatePin: 1,
          refreshPriority: 10,
          onUpdate: (self) => syncFrame(self.progress),
          onRefresh: (self) => syncFrame(self.progress),
          onLeave: () => {
            lastHudLight = false;
            setHeroHudLight(false);
          },
          onLeaveBack: () => {
            lastHudLight = false;
            setHeroHudLight(false);
          },
        });

        syncFrame(st.progress);

        return () => {
          st.kill();
          tl.kill();
          ScrollTrigger.removeEventListener("refreshInit", syncWorkOverlap);
        };
      }
    );

    const raf = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(raf);
      setHeroHudLight(false);
      mm.revert();
    };
  }, [handleChapterChange]);

  // Desktop-only stacking card depth effect inside Selected Work (each project slides over the previous)
  useEffect(() => {
    const stackEl = workStackRef.current;
    if (!stackEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const sheets = gsap.utils.toArray<HTMLElement>(
        stackEl.querySelectorAll("[data-work-sheet]")
      );
      const cards = gsap.utils.toArray<HTMLElement>(
        stackEl.querySelectorAll("[data-work-card]")
      );

      sheets.forEach((_, idx) => {
        const nextSheet = sheets[idx + 1];
        const currentCard = cards[idx];
        if (!nextSheet || !currentCard) return;

        gsap.to(currentCard, {
          scale: 0.94,
          opacity: 0.42,
          ease: "none",
          scrollTrigger: {
            trigger: nextSheet,
            start: "top bottom",
            end: "top top",
            scrub: true,
            refreshPriority: 5,
          },
        });
      });
    });

    const raf = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
    return () => {
      cancelAnimationFrame(raf);
      mm.revert();
    };
  }, []);

  const handleToggleSound = useCallback(() => {
    const next = !soundEngine.isEnabled();
    soundEngine.setEnabled(next);
    setSoundOn(next);
  }, []);

  const handleAutoEnableSound = useCallback(() => {
    setSoundOn(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    clearBootGatePendingClass();
    if (!soundEngine.isEnabled()) {
      soundEngine.setEnabled(true, false);
      setSoundOn(true);
    }
    setIntroWarmStart(false);
    setIntroOpen(true);
  }, []);

  return (
    <div
      id="hero"
      className="relative min-h-screen overflow-x-clip bg-[#040306] text-[#EDECF1]"
    >
      {/* Notebook graph-paper grid */}
      <div
        className="v3-bg-grid pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      />

      {/* WebGL2 Infinite Purple Space Corridor behind Manifesto -> Services -> About -> Contact */}
      <V3AmbientStage />

      {introOpen && (
        <V3Intro
          onFinish={handleFinishIntro}
          soundOn={soundOn}
          warmStart={introWarmStart}
          onToggleSound={handleToggleSound}
          onAutoEnableSound={handleAutoEnableSound}
        />
      )}

      <FigmaHoverOverlay />

      <div inert={introBooting || introOpen || undefined}>
        <V3Hud
          activeChapter={activeChapter}
          scrollProgress={scrollProgress}
          soundOn={soundOn}
          lightTheme={hudLight}
          onToggleSound={handleToggleSound}
          onReplayIntro={handleReplayIntro}
          onNavigate={(selector) => jumpToTarget(selector)}
          onHoverSound={() => soundEngine.playClick()}
        />
      </div>

      <main
        className="relative z-10"
        inert={introBooting || introOpen || undefined}
      >
        {/* =====================================================
            01 · IDENTITY HERO (Three.js WebGL + Silhouette + OrbitCards + TrueFocus)
           ===================================================== */}
        <section
          ref={heroSectionRef}
          id="identity"
          className="relative isolate z-10 h-screen min-h-[650px] w-full overflow-hidden"
        >
          {/* Interactive Three.js WebGL Stage (full-bleed viewport width) */}
          <V3HeroWebGL />

          {/* Notebook graph-paper grid overlay above WebGL background */}
          <div
            ref={heroFlatGridRef}
            className="v3-bg-grid pointer-events-none absolute inset-0 z-[1]"
            aria-hidden="true"
          />

          {/* Stage 2: 3D Perspective Floor Grid receding toward horizon */}
          <div
            ref={stage2FloorRef}
            className="v3-perspective-floor-wrap pointer-events-none invisible absolute inset-x-0 bottom-0 z-[2] h-[48%] overflow-hidden opacity-0 will-change-transform"
            aria-hidden="true"
          >
            <div className="v3-perspective-floor" />
          </div>

          <div className="relative mx-auto flex h-full w-full max-w-[1440px] flex-col justify-between px-5 pt-20 pb-16 sm:px-9 sm:pt-24 sm:pb-20">
            {/* Stage 1: Top-left TrueFocus discipline switcher */}
            <div ref={heroTopRef} className="relative z-30 will-change-transform">
              <TrueFocus
                phrases={[
                  "Frontend Architecture",
                  "Real-Time Apps",
                  "UI & AI Systems",
                ]}
              />
            </div>

            {/* Shared Silhouette + OrbitCards Stage (Dark Polarity: Stages 1 -> 2) */}
            <div
              ref={heroStageRef}
              className="pointer-events-none absolute inset-0 z-10 will-change-transform"
            >
              {/* Solid Light Silhouette */}
              <V3HeroSilhouette containerRef={heroSilRef} />

              {/* 3D Orbiting Tech Cards revolving around the head */}
              <div ref={orbitWrapRef} className="absolute inset-0">
                <OrbitCards />
              </div>
            </div>

            {/* Stage 1: Center Giant Typography with mix-blend-difference */}
            <div
              ref={heroTitleRef}
              className="pointer-events-none relative z-20 my-auto flex flex-col items-center justify-center mix-blend-difference will-change-transform"
            >
              <div className="relative w-fit max-w-full px-1">
                <div className="mb-1.5 pl-4 text-left text-sm font-black tracking-[0.04em] text-[#EDECF1]/90 sm:pl-7 sm:text-2xl">
                  I&apos;M
                </div>

                {/* Full [ ] bracket-framed giant name tightly hugging typography */}
                <div className="relative px-4 py-2 sm:px-7 sm:py-3">
                  <span
                    className="pointer-events-none absolute inset-y-0 left-0 w-3.5 border-y-[1.5px] border-l-[1.5px] border-[#EDECF1]/85 sm:w-5"
                    aria-hidden="true"
                  />
                  <span
                    className="pointer-events-none absolute inset-y-0 right-0 w-3.5 border-y-[1.5px] border-r-[1.5px] border-[#EDECF1]/85 sm:w-5"
                    aria-hidden="true"
                  />

                  <h1 className="text-center text-[clamp(2.35rem,10.6vw,9.8rem)] leading-[0.86] font-black tracking-[-0.04em] whitespace-nowrap text-[#EDECF1] uppercase [text-shadow:0_0_28px_rgba(237,236,241,0.22)]">
                    THANH VINH
                  </h1>
                </div>

                <div className="v3-mono mt-2.5 pl-1 text-[10px] tracking-[0.2em] text-[#EDECF1]/75 sm:text-[11px]">
                  <DecryptedText text="[ 01 / CREATIVE FRONTEND & AI ENGINEER ]" />
                </div>
              </div>
            </div>

            {/* Stage 1: Bottom Hero Statement (blends directly with silhouette) + Magnet Rectangular CTAs */}
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <p
                ref={heroStatementRef}
                className="relative z-20 max-w-[30ch] text-base leading-[1.22] font-medium tracking-[-0.02em] text-[#E6E3EE]/72 mix-blend-difference will-change-transform [text-shadow:0_0_24px_rgba(237,236,241,0.2)] sm:text-2xl"
              >
                I build fast, scalable web apps with clean craft, at modern speed.
              </p>

              <div
                ref={heroBottomRef}
                className="relative z-30 flex flex-wrap items-center gap-3 will-change-transform"
              >
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      scrollToTarget("#work");
                    }}
                    data-cursor="Explore"
                    data-magnetic="0.2"
                    className="v3-flip-trigger v3-mono bg-[#EDECF1] px-5 py-3 text-[11px] font-bold tracking-[0.14em] text-[#040306] uppercase transition hover:bg-[#B4A1FB]"
                  >
                    <FlipText
                      text="SEE THE WORK ↓"
                      backClassName="text-[#040306]"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      scrollToTarget("#contact");
                    }}
                    data-cursor="Connect"
                    data-magnetic="0.2"
                    className="v3-flip-trigger v3-mono border border-[#EDECF1]/30 bg-[#040306]/75 px-5 py-3 text-[11px] tracking-[0.14em] text-[#EDECF1] uppercase backdrop-blur-sm transition hover:border-[#B4A1FB]"
                  >
                    <FlipText
                      text="▶ GET IN TOUCH"
                      backClassName="text-[#B4A1FB]"
                    />
                  </button>
                </div>
              </div>
          </div>

          {/* =====================================================
              STAGE 02: Full-Viewport Giant Editorial Headline (5vw / 16vw staggered, exact diegogomes.nl placement)
             ===================================================== */}
          <div
            className="pointer-events-none absolute inset-0 z-20 mix-blend-difference"
            aria-hidden="true"
          >
            <div className="absolute inset-x-0 top-[29%] sm:top-[27%]">
              <div className="overflow-hidden pl-[6vw] pb-1 sm:pl-[5vw]">
                <div
                  ref={stage2Line1Ref}
                  className="invisible text-left text-[clamp(2.85rem,11.4vw,11.6rem)] leading-[0.84] font-black tracking-[-0.03em] whitespace-nowrap text-white uppercase opacity-0 will-change-transform"
                >
                  NEXT GEN
                </div>
              </div>
              <div className="mt-1 overflow-hidden pl-[6vw] pb-1 sm:mt-0 sm:pl-[16vw]">
                <div
                  ref={stage2Line2Ref}
                  className="invisible text-left text-[clamp(2.85rem,11.4vw,11.6rem)] leading-[0.84] font-black tracking-[-0.03em] whitespace-nowrap text-white uppercase opacity-0 will-change-transform"
                >
                  FRONTEND
                </div>
              </div>
            </div>
          </div>

          {/* Non-blended twin layer so the #B4A1FB lavender square period stays true lavender over both dark bg & white silhouette */}
          <div
            className="pointer-events-none absolute inset-0 z-[21]"
            aria-hidden="true"
          >
            <div className="absolute inset-x-0 top-[29%] sm:top-[27%]">
              <div className="invisible pl-[6vw] pb-1 sm:pl-[5vw]">
                <div className="text-left text-[clamp(2.85rem,11.4vw,11.6rem)] leading-[0.84] font-black tracking-[-0.03em] whitespace-nowrap uppercase">
                  NEXT GEN
                </div>
              </div>
              <div className="mt-1 overflow-hidden pl-[6vw] pb-1 sm:mt-0 sm:pl-[16vw]">
                <div
                  ref={stage2DotLineRef}
                  className="invisible text-left text-[clamp(2.85rem,11.4vw,11.6rem)] leading-[0.84] font-black tracking-[-0.03em] whitespace-nowrap uppercase opacity-0 will-change-transform"
                >
                  <span className="invisible">FRONTEND</span>
                  <span className="ml-[0.06em] inline-block size-[0.15em] bg-[#B4A1FB] align-baseline" />
                </div>
              </div>
            </div>
          </div>

          {/* =====================================================
              STAGE 03: RADIAL IRIS POLARITY-INVERTED LAYER (Light Canvas + Pure Black Silhouette + AI ENGINEER + 5 Tags)
             ===================================================== */}
          <div ref={stage3IrisRef} className="v3-stage3-iris" aria-hidden="true">
            <div className="v3-bg-grid-light absolute inset-0" />

            <div className="relative mx-auto h-full w-full max-w-[1440px]">
              {/* Synchronized Pure Jet-Black Twin Silhouette (subpixel locked to heroStageRef) */}
              <div
                ref={stage3SilStageRef}
                className="pointer-events-none absolute inset-0 z-10 will-change-transform"
              >
                <div className="pointer-events-none absolute inset-x-0 -bottom-[44%] flex h-[140%] items-end justify-center overflow-hidden">
                  <div className="relative h-full w-full max-w-[1170px]">
                    <Image
                      src="/Firefly_RemoveBackground.png"
                      alt=""
                      fill
                      sizes="1170px"
                      className="v3-silhouette-dark object-contain object-bottom"
                      priority
                    />
                  </div>
                </div>
              </div>

              {/* Stage 3 Editorial Lede (Left) + 5 Sequential Discipline Tags (Right) */}
              <div
                ref={stage3DiscRef}
                className="v3-disc-layer pointer-events-none absolute inset-0 z-30"
              >
                <div className="v3-disc-lede absolute top-[15%] left-5 sm:top-[18%] sm:left-10">
                  <p className="text-xl leading-[1.12] font-bold tracking-[-0.025em] text-[#040306]/85 sm:text-3xl lg:text-[2.15rem]">
                    Built with craft.
                    <br />
                    Scaled with AI.
                  </p>
                </div>

                <ul className="v3-disc-tags v3-mono absolute top-[15%] right-5 hidden sm:top-[18%] sm:right-10 sm:grid">
                  {STAGE3_DISCIPLINE_TAGS.map((tag, idx) => (
                    <li
                      key={tag}
                      style={{ ["--i" as string]: idx }}
                    >
                      <span>{tag}</span>
                      <i aria-hidden="true" />
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stage 3 Giant Single-Line Headline (auto-inverts razor-sharp over black silhouette & light canvas) */}
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4 mix-blend-difference sm:px-8">
                <div className="w-full overflow-hidden py-2">
                  <div
                    ref={stage3TitleRef}
                    className="invisible w-full text-center text-[clamp(3.2rem,13.4vw,12.8rem)] leading-[0.88] font-black tracking-[-0.045em] whitespace-nowrap text-white uppercase opacity-0 will-change-transform"
                  >
                    AI ENGINEER
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Lavender Shockwave Ring riding the exact Radial Iris edge */}
          <svg
            ref={stage3RingSvgRef}
            className="v3-stage3-ring-svg"
            aria-hidden="true"
          >
            <circle
              ref={stage3RingCircleRef}
              cx="50%"
              cy="50%"
              r="0"
              fill="none"
              stroke="#B4A1FB"
              strokeWidth="2.5"
            />
          </svg>
        </section>

        {/* =====================================================
            04 · SELECTED WORK (Curtain Push-Up Sheet over Stage 3 + Editorial Header)
           ===================================================== */}
        <div
          ref={workCurtainRef}
          className="relative isolate z-20 border-t border-[#EDECF1]/12 bg-[#040306] shadow-[0_-40px_110px_rgba(4,3,6,0.92)]"
        >
          {/* Architectural grid over opaque dark curtain */}
          <div
            className="v3-bg-grid pointer-events-none absolute inset-0 z-0"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <section id="work" className="pt-20 pb-8 sm:pt-24 sm:pb-12">
              <div className="mx-auto max-w-[1440px] px-6 sm:px-11">
                <div className="v3-mono flex items-center gap-3 text-[11px] tracking-[0.2em] text-[#A4A2A9] uppercase">
                  <span className="border border-[#EDECF1]/20 px-2 py-0.5 text-[#EDECF1]/80">
                    04
                  </span>
                  <span>Selected Work</span>
                </div>

                <div className="mt-5 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
                  <h2 className="text-[clamp(3.2rem,9.6vw,8.6rem)] leading-[0.88] font-black tracking-[-0.045em] text-[#EDECF1] uppercase">
                    SELECTED
                    <br />
                    WORK
                    <span
                      className="ml-2 inline-block size-[0.17em] bg-[#B4A1FB] align-baseline"
                      aria-hidden="true"
                    />
                  </h2>

                  <p className="max-w-[34ch] text-sm leading-relaxed text-[#A4A2A9] sm:pb-2 sm:text-base">
                    Selected projects across web, healthcare, and AI. Open any of
                    them for the full story.
                  </p>
                </div>

                {/* Full-width horizontal Project Jump Index (matching diegogomes.nl) */}
                <ol
                  aria-label="Jump to a project"
                  className="v3-mono mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-[#EDECF1]/12 py-5 text-[11px] tracking-[0.16em] uppercase"
                >
                  {SELECTED_WORK_ITEMS.map((p) => (
                    <li key={p.slug}>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          jumpToTarget(`#work-${p.slug}`);
                        }}
                        data-cursor="Jump"
                        className="v3-flip-trigger text-[#A4A2A9] transition hover:text-[#EDECF1]"
                      >
                        <FlipText
                          text={`${String(p.index).padStart(2, "0")} ${p.title.split(" ")[0]}`}
                          backClassName="text-[#B4A1FB]"
                        />
                      </button>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Sticky Stacking Full-Screen Project Sheets (Desktop >= 1024px) */}
              <div ref={workStackRef} className="relative mt-6">
                {SELECTED_WORK_ITEMS.map((project, idx) => (
                  <Fragment key={project.slug}>
                    {/* Non-sticky flow anchor so Project Jump Index always scrolls accurately */}
                    <span
                      id={`work-${project.slug}`}
                      className="block h-0"
                      aria-hidden="true"
                    />
                    <div
                      data-work-sheet=""
                      style={{
                        zIndex: 10 + idx,
                        backgroundColor:
                          idx > 0
                            ? WORK_SHEET_TINTS[project.slug] ?? "#040306"
                            : undefined,
                      }}
                      className={`relative w-full bg-[#040306] lg:sticky lg:top-0 ${
                        idx > 0
                          ? "border-t border-[#EDECF1]/16 lg:shadow-[0_-32px_90px_rgba(4,3,6,0.92)]"
                          : ""
                      }`}
                    >
                      <div
                        className="v3-bg-grid pointer-events-none absolute inset-0 z-0"
                        aria-hidden="true"
                      />
                      <div className="relative z-10 mx-auto max-w-[1440px] px-6 sm:px-11">
                        <V3WorkShowcase
                          project={project}
                          total={SELECTED_WORK_ITEMS.length}
                          onOpenCase={(slug) => handleSelectCase(slug)}
                          onSoundClick={() => soundEngine.playClick()}
                        />
                      </div>
                    </div>
                  </Fragment>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* =====================================================
            05 · MANIFESTO (Pinned Scroll Chapter)
           ===================================================== */}
        <V3Manifesto onLightChange={setManifestoHudLight} />

        {/* =====================================================
            06 · SERVICES (Full-Bleed Directional Curtain + Floating Trail + Stack Loop)
           ===================================================== */}
        <V3Services
          onHoverSound={() => soundEngine.playClick()}
          onOpenCase={(slug) => handleSelectCase(slug)}
        />

        {/* =====================================================
            07 · ABOUT (12-Col Editorial + Bayer 4x4 Dither Portrait Lens)
           ===================================================== */}
        <V3About />

        {/* =====================================================
            08 · CONTACT & INTERACTIVE PARTICLE SIGNATURE
           ===================================================== */}
        <V3ContactSignature onBackToTop={() => jumpToTarget(0)} />
      </main>

      <V3WorkModal
        slug={activeSlug}
        soundOn={soundOn}
        onToggleSound={handleToggleSound}
        onClose={handleCloseCase}
        onSelectSlug={handleSelectCase}
      />
    </div>
  );
}

"use client";

import Image from "next/image";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { soundEngine } from "@/app/version-2/components/audio-engine";
import {
  ABOUT_DATA,
  CASE_STUDIES,
  CONTACT_DATA,
  EXPERIENCE_DATA,
} from "@/app/version-2/data/v2-portfolio";
import { FlipText } from "./components/flip-text";
import { OrbitCards } from "./components/orbit-cards";
import {
  FigmaCard,
  FigmaHoverOverlay,
} from "@/components/ui/figma-hover-frame";
import { V3HeroSilhouette } from "./components/v3-hero-silhouette";
import { V3HeroWebGL } from "./components/v3-hero-webgl";
import { V3Hud } from "./components/v3-hud";
import { V3Intro } from "./components/v3-intro";
import { V3Manifesto } from "./components/v3-manifesto";
import { useV3ScrollDirector } from "./components/v3-scroll-director";
import { V3Services } from "./components/v3-services";
import {
  BlurText,
  CurvedLoop,
  DecryptedText,
  SplitTextReveal,
  TrueFocus,
  useMagnetBindings,
} from "./components/v3-text-fx";
import { V3WorkModal } from "./components/v3-work-modal";
import { V3WorkShowcase } from "./components/v3-work-showcase";
import { V3_CHAPTERS, type V3Chapter } from "./data/v3-data";

gsap.registerPlugin(ScrollTrigger);

export default function Version3Page() {
  const [activeChapter, setActiveChapter] = useState<V3Chapter>(V3_CHAPTERS[0]);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [introOpen, setIntroOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [hudLight, setHudLight] = useState(false);

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroTopRef = useRef<HTMLDivElement | null>(null);
  const heroTitleRef = useRef<HTMLDivElement | null>(null);
  const heroStatementRef = useRef<HTMLParagraphElement | null>(null);
  const heroBottomRef = useRef<HTMLDivElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const heroSilRef = useRef<HTMLDivElement | null>(null);
  const heroSilDarkRef = useRef<HTMLDivElement | null>(null);
  const orbitWrapRef = useRef<HTMLDivElement | null>(null);
  const stage2FloorRef = useRef<HTMLDivElement | null>(null);
  const stage2Line1Ref = useRef<HTMLDivElement | null>(null);
  const stage2Line2Ref = useRef<HTMLDivElement | null>(null);
  const stage3BgRef = useRef<HTMLDivElement | null>(null);
  const stage3TaglineRef = useRef<HTMLDivElement | null>(null);
  const stage3TitleRef = useRef<HTMLDivElement | null>(null);
  const workCurtainRef = useRef<HTMLDivElement | null>(null);
  const workStackRef = useRef<HTMLDivElement | null>(null);

  const activeStudy = useMemo(
    () => CASE_STUDIES.find((c) => c.slug === activeSlug) ?? null,
    [activeSlug]
  );

  // Show intro once per browser session unless user replays from HUD
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        if (!sessionStorage.getItem("v3_intro_seen")) {
          setIntroOpen(true);
        }
      } catch {
        // ignore storage errors
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleFinishIntro = useCallback(() => {
    setIntroOpen(false);
    try {
      sessionStorage.setItem("v3_intro_seen", "1");
    } catch {
      // ignore
    }
  }, []);

  const handleChapterChange = useCallback((ch: V3Chapter) => {
    setActiveChapter(ch);
  }, []);

  const handleProgress = useCallback((p: number) => {
    setScrollProgress(p);
  }, []);

  const { scrollToTarget } = useV3ScrollDirector({
    onChapterChange: handleChapterChange,
    onProgress: handleProgress,
  });

  useMagnetBindings(introOpen);

  // Pinned 3-stage Hero -> Identity -> Discipline scroll transition (inspired by diegogomes.nl)
  useEffect(() => {
    const section = heroSectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mm = gsap.matchMedia();
    let lastStage: 0 | 1 | 2 | 3 = 0;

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

        // Overlap #work curtain by 100vh so it pushes UP directly over the pinned Stage 3
        if (workCurtainRef.current) {
          gsap.set(workCurtainRef.current, { marginTop: "-100vh" });
        }

        // Initial hidden states for Stage 2 & Stage 3 elements
        if (stage2FloorRef.current) {
          gsap.set(stage2FloorRef.current, { autoAlpha: 0, yPercent: 18 });
        }
        if (stage2Line1Ref.current) {
          gsap.set(stage2Line1Ref.current, { autoAlpha: 0, xPercent: -10 });
        }
        if (stage2Line2Ref.current) {
          gsap.set(stage2Line2Ref.current, { autoAlpha: 0, xPercent: 10 });
        }
        if (stage3BgRef.current) {
          gsap.set(stage3BgRef.current, { autoAlpha: 0 });
        }
        if (stage3TaglineRef.current) {
          gsap.set(stage3TaglineRef.current, { autoAlpha: 0, yPercent: 18 });
        }
        if (stage3TitleRef.current) {
          gsap.set(stage3TitleRef.current, {
            autoAlpha: 0,
            yPercent: 16,
            scale: 0.94,
          });
        }
        if (heroSilDarkRef.current) {
          gsap.set(heroSilDarkRef.current, { opacity: 0 });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=340%",
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            onUpdate: (self) => {
              const p = self.progress;
              const nextStage: 0 | 1 | 2 | 3 =
                p >= 0.95 ? 3 : p >= 0.48 ? 2 : p >= 0.22 ? 1 : 0;
              if (nextStage !== lastStage) {
                lastStage = nextStage;
                handleChapterChange(V3_CHAPTERS[nextStage]);
                setHudLight(nextStage === 2);
              }
            },
            onLeave: () => {
              setHudLight(false);
            },
            onEnterBack: () => {
              if (lastStage === 2) setHudLight(true);
            },
          },
        });

        /* =========================================================
           PHASE 1 -> 2 (timeline 0.0 -> 1.0): HERO -> IDENTITY
           ========================================================= */
        if (heroTopRef.current) {
          tl.to(
            heroTopRef.current,
            { yPercent: -60, autoAlpha: 0, ease: "power2.inOut", duration: 0.36 },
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
              duration: 0.4,
            },
            0
          );
        }
        if (heroStatementRef.current) {
          tl.to(
            heroStatementRef.current,
            { yPercent: 55, autoAlpha: 0, ease: "power2.inOut", duration: 0.36 },
            0
          );
        }
        if (heroBottomRef.current) {
          tl.to(
            heroBottomRef.current,
            { yPercent: 55, autoAlpha: 0, ease: "power2.inOut", duration: 0.36 },
            0
          );
        }

        if (heroStageRef.current) {
          gsap.set(heroStageRef.current, { transformOrigin: "50% 100%" });
          tl.to(
            heroStageRef.current,
            {
              xPercent: isDesktop ? 31 : 22,
              yPercent: 0,
              scale: isDesktop ? 0.68 : 0.62,
              ease: "power2.inOut",
              duration: 0.72,
            },
            0.08
          );
        }

        if (stage2FloorRef.current) {
          tl.to(
            stage2FloorRef.current,
            { autoAlpha: 1, yPercent: 0, ease: "power2.out", duration: 0.6 },
            0.22
          );
        }
        if (stage2Line1Ref.current) {
          tl.to(
            stage2Line1Ref.current,
            { autoAlpha: 1, xPercent: 0, ease: "power3.out", duration: 0.54 },
            0.34
          );
        }
        if (stage2Line2Ref.current) {
          tl.to(
            stage2Line2Ref.current,
            { autoAlpha: 1, xPercent: 0, ease: "power3.out", duration: 0.54 },
            0.42
          );
        }

        // Brief breathing hold on Stage 2 (1.0 -> 1.18)

        /* =========================================================
           PHASE 2 -> 3 (timeline 1.18 -> 2.15): IDENTITY -> DISCIPLINE
           ========================================================= */
        if (stage2Line1Ref.current) {
          tl.to(
            stage2Line1Ref.current,
            { xPercent: -14, autoAlpha: 0, ease: "power2.in", duration: 0.42 },
            1.18
          );
        }
        if (stage2Line2Ref.current) {
          tl.to(
            stage2Line2Ref.current,
            { xPercent: 14, autoAlpha: 0, ease: "power2.in", duration: 0.42 },
            1.18
          );
        }
        if (stage2FloorRef.current) {
          tl.to(
            stage2FloorRef.current,
            { autoAlpha: 0, yPercent: 16, ease: "power2.in", duration: 0.42 },
            1.2
          );
        }
        if (orbitWrapRef.current) {
          // Animate only autoAlpha (no transform) so orbitWrapRef never creates a stacking context in Stages 1-2
          tl.to(
            orbitWrapRef.current,
            { autoAlpha: 0, ease: "power2.inOut", duration: 0.45 },
            1.18
          );
        }

        // Polarity flip: Light canvas background + pure jet-black silhouette
        if (stage3BgRef.current) {
          tl.to(
            stage3BgRef.current,
            { autoAlpha: 1, ease: "power2.inOut", duration: 0.52 },
            1.32
          );
        }
        if (heroSilDarkRef.current) {
          tl.to(
            heroSilDarkRef.current,
            { opacity: 1, ease: "power2.inOut", duration: 0.48 },
            1.34
          );
        }

        // Zoom silhouette huge into dead center (bottom-anchored)
        if (heroStageRef.current) {
          tl.to(
            heroStageRef.current,
            {
              xPercent: 0,
              yPercent: 0,
              scale: isDesktop ? 1.24 : 1.08,
              ease: "power3.inOut",
              duration: 0.78,
            },
            1.24
          );
        }

        // Reveal Stage 3 editorial top-left tagline + giant inverted AI ENGINEER headline
        if (stage3TaglineRef.current) {
          tl.to(
            stage3TaglineRef.current,
            { autoAlpha: 1, yPercent: 0, ease: "power2.out", duration: 0.48 },
            1.56
          );
        }
        if (stage3TitleRef.current) {
          tl.to(
            stage3TitleRef.current,
            {
              autoAlpha: 1,
              yPercent: 0,
              scale: 1,
              ease: "power3.out",
              duration: 0.56,
            },
            1.52
          );
        }

        // Subtle recessed depth on Stage 3 while #work dark curtain pushes up over it (2.15 -> 3.07)
        if (stage3TitleRef.current) {
          tl.to(
            stage3TitleRef.current,
            { yPercent: -12, scale: 0.95, ease: "none", duration: 0.92 },
            2.15
          );
        }
        if (heroStageRef.current) {
          tl.to(
            heroStageRef.current,
            { yPercent: -6, ease: "none", duration: 0.92 },
            2.15
          );
        }
      }
    );

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(raf);
      setHudLight(false);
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
          },
        });
      });
    });

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(raf);
      mm.revert();
    };
  }, []);

  const handleToggleSound = () => {
    const next = !soundOn;
    soundEngine.setEnabled(next);
    setSoundOn(next);
  };

  const handleCopyEmail = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(CONTACT_DATA.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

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

      {introOpen && <V3Intro onFinish={handleFinishIntro} />}

      <FigmaHoverOverlay />

      <V3Hud
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        soundOn={soundOn}
        lightTheme={hudLight}
        onToggleSound={handleToggleSound}
        onReplayIntro={() => setIntroOpen(true)}
        onNavigate={(selector) => scrollToTarget(selector)}
        onHoverSound={() => soundEngine.playClick()}
      />

      <main className="relative z-10">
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
            className="v3-bg-grid pointer-events-none absolute inset-0 z-[1]"
            aria-hidden="true"
          />

          {/* Stage 2: 3D Perspective Floor Grid receding toward horizon */}
          <div
            ref={stage2FloorRef}
            className="v3-perspective-floor-wrap pointer-events-none invisible absolute inset-x-0 bottom-0 z-[2] h-[44%] overflow-hidden opacity-0 will-change-transform"
            aria-hidden="true"
          >
            <div className="v3-perspective-floor" />
          </div>

          {/* Stage 3: Light Canvas Polarity Inversion Backdrop */}
          <div
            ref={stage3BgRef}
            className="pointer-events-none invisible absolute inset-0 z-[5] bg-[#EDECF1] opacity-0"
            aria-hidden="true"
          >
            <div className="v3-bg-grid-light absolute inset-0" />
          </div>

          <div className="relative mx-auto flex h-full w-full max-w-[1440px] flex-col justify-between px-5 pt-20 pb-14 sm:px-9 sm:pt-24 sm:pb-16">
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

            {/* Shared Silhouette + OrbitCards Stage (migrates across Stages 1 -> 2 -> 3) */}
            <div
              ref={heroStageRef}
              className="pointer-events-none absolute inset-0 z-10 will-change-transform"
            >
              {/* Solid Light Silhouette (inverts to pure black in Stage 3) */}
              <V3HeroSilhouette
                containerRef={heroSilRef}
                darkLayerRef={heroSilDarkRef}
              />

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
              <div className="relative w-full max-w-[1120px] px-2">
                <div className="mb-1 text-left text-sm font-bold tracking-wider text-[#E6E3EE]/65 sm:ml-2 sm:text-xl">
                  I&apos;M
                </div>

                {/* Corner-bracketed giant name */}
                <div className="relative px-3 py-1 sm:px-5">
                  <span className="pointer-events-none absolute top-0 left-0 size-2.5 border-t border-l border-[#E6E3EE]/38" />
                  <span className="pointer-events-none absolute top-0 right-0 size-2.5 border-t border-r border-[#E6E3EE]/38" />
                  <span className="pointer-events-none absolute bottom-0 left-0 size-2.5 border-b border-l border-[#E6E3EE]/38" />
                  <span className="pointer-events-none absolute right-0 bottom-0 size-2.5 border-r border-b border-[#E6E3EE]/38" />

                  <h1 className="text-center text-[clamp(3rem,10.2vw,8.8rem)] leading-[0.88] font-black tracking-[-0.04em] text-[#E6E3EE]/72 uppercase [text-shadow:0_0_28px_rgba(237,236,241,0.22)]">
                    THANH VINH
                  </h1>
                </div>

                <div className="v3-mono mt-2.5 text-[10px] tracking-[0.2em] text-[#E6E3EE]/60 sm:ml-2">
                  <DecryptedText text="[ 01 / CREATIVE FRONTEND & AI ENGINEER ]" />
                </div>
              </div>
            </div>

            {/* Stage 2: Giant 2-Line Editorial Identity Headline (inverts over white silhouette) */}
            <div
              className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-center px-5 mix-blend-difference sm:px-9"
              aria-hidden="true"
            >
              <div className="w-full -translate-y-4 sm:-translate-y-6">
                <div
                  ref={stage2Line1Ref}
                  className="invisible text-left text-[clamp(3.6rem,13.6vw,13.2rem)] leading-[0.86] font-black tracking-[-0.045em] text-white uppercase opacity-0 will-change-transform"
                >
                  NEXT GEN
                </div>
                <div
                  ref={stage2Line2Ref}
                  className="invisible mt-1 pl-[8vw] text-left text-[clamp(3.6rem,13.6vw,13.2rem)] leading-[0.86] font-black tracking-[-0.045em] text-white uppercase opacity-0 will-change-transform sm:pl-[11vw]"
                >
                  FRONTEND
                </div>
              </div>
            </div>

            {/* Stage 3: Top-Left Editorial Discipline Statement */}
            <div
              ref={stage3TaglineRef}
              className="pointer-events-none invisible absolute top-[20%] left-5 z-20 opacity-0 will-change-transform sm:left-10"
              aria-hidden="true"
            >
              <p className="text-xl leading-[1.18] font-medium tracking-[-0.025em] text-[#040306]/42 sm:text-3xl">
                Built with craft.
                <br />
                Scaled with AI.
              </p>
            </div>

            {/* Stage 3: Giant Single-Line Discipline Headline (auto-inverts black/white over silhouette) */}
            <div
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4 mix-blend-difference sm:px-8"
              aria-hidden="true"
            >
              <div
                ref={stage3TitleRef}
                className="invisible w-full text-center text-[clamp(3.2rem,13.4vw,12.8rem)] leading-[0.88] font-black tracking-[-0.045em] whitespace-nowrap text-white uppercase opacity-0 will-change-transform"
              >
                AI ENGINEER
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
                  {CASE_STUDIES.map((p) => (
                    <li key={p.slug}>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          scrollToTarget(`#work-${p.slug}`);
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
                {CASE_STUDIES.map((project, idx) => (
                  <Fragment key={project.slug}>
                    {/* Non-sticky flow anchor so Project Jump Index always scrolls accurately */}
                    <span
                      id={`work-${project.slug}`}
                      className="block h-0"
                      aria-hidden="true"
                    />
                    <div
                      data-work-sheet=""
                      style={{ zIndex: 10 + idx }}
                      className={`relative w-full bg-[#040306] lg:sticky lg:top-0 ${
                        idx > 0
                          ? "border-t border-[#EDECF1]/12 lg:shadow-[0_-32px_90px_rgba(4,3,6,0.92)]"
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
                          total={CASE_STUDIES.length}
                          onOpenCase={(slug) => setActiveSlug(slug)}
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
        <V3Manifesto />

        {/* =====================================================
            04 · SERVICES & 05 · ABOUT & 06 · CONTACT
           ===================================================== */}
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <V3Services onHoverSound={() => soundEngine.playClick()} />

          {/* ===================================================
              05 · ABOUT & EXPERIENCE
             =================================================== */}
          <section
            id="about"
            className="border-t border-[#EDECF1]/10 py-20 sm:py-28"
          >
            <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr]">
              <div>
                <div className="v3-mono text-xs uppercase tracking-[0.2em] text-[#B4A1FB]">
                  05 · About &amp; Experience
                </div>
                <SplitTextReveal
                  text={`${ABOUT_DATA.headlinePrimary} ${ABOUT_DATA.headlineSecondary}`}
                  mode="lines"
                  className="mt-2 text-3xl font-black tracking-tight sm:text-4xl"
                />

                <BlurText
                  text={ABOUT_DATA.bio}
                  className="mt-5 text-sm leading-relaxed text-[#EDECF1]/85 sm:text-base"
                />

                {/* Portrait + Location frame */}
                <FigmaCard className="group relative mt-8 flex items-center gap-5 p-4">
                  <div className="relative size-20 shrink-0 overflow-hidden border border-[#B4A1FB]/30 bg-[#140C23]">
                    <Image
                      src="/avatar.png"
                      alt="Nguyen Thanh Vinh portrait"
                      fill
                      sizes="80px"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div>
                    <div className="v3-mono text-[10px] tracking-[0.18em] text-[#B4A1FB]">
                      BASED IN HO CHI MINH CITY, VN
                    </div>
                    <div className="mt-1 text-base font-bold text-[#EDECF1]">
                      Nguyen Thanh Vinh
                    </div>
                    <div className="v3-mono mt-1 text-[11px] text-[#A4A2A9]">
                      Frontend Developer · YouMed &amp; UTH
                    </div>
                  </div>
                </FigmaCard>

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {ABOUT_DATA.kpis.map((kpi) => (
                    <FigmaCard key={kpi.label} className="p-4">
                      <div className="text-2xl font-black text-[#B4A1FB]">
                        {kpi.value}
                      </div>
                      <div className="v3-mono mt-1 text-[10px] text-[#A4A2A9]">
                        {kpi.label}
                      </div>
                    </FigmaCard>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {EXPERIENCE_DATA.map((item) => (
                  <FigmaCard
                    as="article"
                    key={item.company}
                    className="p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="v3-mono text-[11px] uppercase tracking-wider text-[#B4A1FB]">
                        {item.label}
                      </span>
                      <span className="v3-mono text-xs text-[#A4A2A9]">
                        {item.period}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <h3 className="text-lg font-bold">{item.company}</h3>
                      {item.linkUrl && (
                        <a
                          href={item.linkUrl}
                          target="_blank"
                          rel="noreferrer"
                          data-cursor="Visit"
                          className="v3-flip-trigger v3-mono text-xs text-[#EDECF1]/80"
                        >
                          <FlipText
                            text={item.linkLabel ?? "Visit ↗"}
                            backClassName="text-[#B4A1FB]"
                          />
                        </a>
                      )}
                    </div>
                    <div className="text-xs text-[#A4A2A9]">
                      {item.role} · {item.location}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#EDECF1]/80">
                      {item.summary}
                    </p>
                  </FigmaCard>
                ))}
              </div>
            </div>
          </section>

          {/* ===================================================
              06 · CONTACT & CURVED LOOP FOOTER
             =================================================== */}
          <footer
            id="contact"
            className="border-t border-[#EDECF1]/10 pt-16 pb-20 sm:pt-24 sm:pb-24"
          >
            <CurvedLoop />

            <FigmaCard
              variant="elevated"
              className="mt-8 p-8 text-center sm:p-14"
            >
              <div className="v3-mono text-xs uppercase tracking-[0.2em] text-[#B4A1FB]">
                06 · Let’s Connect
              </div>
              <SplitTextReveal
                text={CONTACT_DATA.headline}
                className="mt-3 text-3xl font-black tracking-tight sm:text-5xl"
              />
              <p className="mx-auto mt-3 max-w-lg text-sm text-[#A4A2A9] sm:text-base">
                {CONTACT_DATA.subtitle}
              </p>

              <div className="mt-8">
                <a
                  href={`mailto:${CONTACT_DATA.email}`}
                  data-cursor="Email"
                  className="v3-flip-trigger inline-block border-b border-[#B4A1FB]/60 pb-1 text-lg font-bold tracking-tight sm:text-3xl"
                >
                  <FlipText
                    text={CONTACT_DATA.email}
                    backClassName="text-[#B4A1FB]"
                  />
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-cursor="Copy"
                  data-magnetic="0.22"
                  className="v3-flip-trigger v3-mono bg-[#B4A1FB] px-5 py-3 text-xs font-bold text-[#040306]"
                >
                  <FlipText
                    text={copied ? "Copied ✓" : "Copy Email"}
                    backClassName="text-[#040306]"
                  />
                </button>
                {CONTACT_DATA.links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="Open"
                    data-magnetic="0.18"
                    className="v3-flip-trigger v3-mono border border-[#EDECF1]/20 px-4 py-3 text-xs text-[#EDECF1] transition hover:border-[#B4A1FB]"
                  >
                    <FlipText
                      text={link.label}
                      backClassName="text-[#B4A1FB]"
                    />
                  </a>
                ))}
              </div>
            </FigmaCard>

            <div className="v3-mono mt-8 flex flex-col items-center justify-between gap-3 text-xs text-[#A4A2A9] sm:flex-row">
              <span>{CONTACT_DATA.footerText}</span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  scrollToTarget(0);
                }}
                data-cursor="Top"
                className="v3-flip-trigger uppercase tracking-widest text-[#EDECF1]"
              >
                <FlipText text="Back to Top ↑" backClassName="text-[#B4A1FB]" />
              </button>
            </div>
          </footer>
        </div>
      </main>

      <V3WorkModal
        study={activeStudy}
        onClose={() => setActiveSlug(null)}
        onSelectSlug={(slug) => setActiveSlug(slug)}
      />
    </div>
  );
}

"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  SiAngular,
  SiGit,
  SiJavascript,
  SiNextdotjs,
  SiReact,
  SiReactquery,
  SiTailwindcss,
  SiTypescript,
} from "@icons-pack/react-simple-icons";
import { soundEngine } from "@/app/version-2/components/audio-engine";

interface V3IntroProps {
  onFinish: () => void;
  soundOn?: boolean;
  onToggleSound?: () => void;
  onAutoEnableSound?: () => void;
  warmStart?: boolean;
}

const FILM_DURATION_SEC = 18.0;
const HELLO_CHARS = ["H", "E", "L", "L", "O"] as const;

const GLITCH_BARS = [
  { top: "17%", left: "8%", width: "36%", height: "12px", accent: false },
  { top: "29%", left: "44%", width: "30%", height: "8px", accent: true },
  { top: "43%", left: "14%", width: "26%", height: "16px", accent: false },
  { top: "55%", left: "52%", width: "34%", height: "10px", accent: false },
  { top: "68%", left: "22%", width: "42%", height: "14px", accent: false },
  { top: "79%", left: "58%", width: "22%", height: "7px", accent: true },
] as const;

const TOOLKIT_CARDS = [
  { name: "React", code: "FIG. 01", Icon: SiReact },
  { name: "Next.js", code: "FIG. 02", Icon: SiNextdotjs },
  { name: "TypeScript", code: "FIG. 03", Icon: SiTypescript },
  { name: "Tailwind", code: "FIG. 04", Icon: SiTailwindcss },
  { name: "Angular", code: "FIG. 05", Icon: SiAngular },
  { name: "TanStack", code: "FIG. 06", Icon: SiReactquery },
  { name: "JavaScript", code: "FIG. 07", Icon: SiJavascript },
  { name: "Git", code: "FIG. 08", Icon: SiGit },
] as const;

const LEFT_STACK = TOOLKIT_CARDS.slice(0, 3);
const RIGHT_STACK = TOOLKIT_CARDS.slice(3, 6);

function formatFilmTimecode(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const wholeSec = Math.floor(clamped);
  const frames = Math.floor((clamped - wholeSec) * 24);
  const mm = String(Math.floor(wholeSec / 60)).padStart(2, "0");
  const ss = String(wholeSec % 60).padStart(2, "0");
  const ff = String(frames).padStart(2, "0");
  return `00:${mm}:${ss}:${ff}`;
}

export function V3Intro({
  onFinish,
  soundOn = true,
  onToggleSound,
  onAutoEnableSound,
  warmStart = false,
}: V3IntroProps) {
  const [isLight, setIsLight] = useState(false);
  const [chapter, setChapter] = useState({ num: "01", name: "HELLO" });
  const [glitchActive, setGlitchActive] = useState(false);
  const [ripGlitchActive, setRipGlitchActive] = useState(false);
  const [toolkitLight, setToolkitLight] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const tcRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const dimsRef = useRef<HTMLSpanElement | null>(null);
  const bpmRef = useRef<HTMLSpanElement | null>(null);
  const pulseStatusRef = useRef<HTMLSpanElement | null>(null);

  // Chapters 01–03 refs (00:00 -> 05:65)
  const beat1Ref = useRef<HTMLDivElement | null>(null);
  const beat1BoxRef = useRef<HTMLDivElement | null>(null);
  const beat1GuidesHRef = useRef<HTMLDivElement | null>(null);
  const beat1GuidesVRef = useRef<HTMLDivElement | null>(null);

  const beat2Ref = useRef<HTMLDivElement | null>(null);
  const beat2CharsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const beat2DotRef = useRef<HTMLSpanElement | null>(null);
  const beat2MetaRef = useRef<HTMLDivElement | null>(null);

  const darkStageRef = useRef<HTMLDivElement | null>(null);
  const silWrapRef = useRef<HTMLDivElement | null>(null);
  const beat3ImRef = useRef<HTMLDivElement | null>(null);
  const beat3BarRef = useRef<HTMLDivElement | null>(null);
  const beat4NameRef = useRef<HTMLDivElement | null>(null);
  const beat5Line1Ref = useRef<HTMLDivElement | null>(null);
  const beat5Line2Ref = useRef<HTMLDivElement | null>(null);

  const beat6Ref = useRef<HTMLDivElement | null>(null);
  const beat6SilRef = useRef<HTMLDivElement | null>(null);
  const beat6DotRef = useRef<HTMLSpanElement | null>(null);
  const beat6TitleRef = useRef<HTMLDivElement | null>(null);

  // Chapters 04–08 refs (05:65 -> 18:00)
  const beat7Ref = useRef<HTMLDivElement | null>(null);
  const beat7ImgRef = useRef<HTMLDivElement | null>(null);

  const beat8Ref = useRef<HTMLDivElement | null>(null);
  const beat8StampRef = useRef<HTMLDivElement | null>(null);

  const beat9Ref = useRef<HTMLDivElement | null>(null);
  const beat9EcgPathRef = useRef<SVGPathElement | null>(null);
  const beat9RipRef = useRef<HTMLDivElement | null>(null);

  const beat11Ref = useRef<HTMLDivElement | null>(null);
  const beat11BoxRef = useRef<HTMLDivElement | null>(null);

  const beat12Ref = useRef<HTMLDivElement | null>(null);
  const beat12OrbitStageRef = useRef<HTMLDivElement | null>(null);
  const beat12OrbitCardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const beat12SpeedBadgeRef = useRef<HTMLSpanElement | null>(null);

  const beat13aRef = useRef<HTMLDivElement | null>(null);
  const beat13bRef = useRef<HTMLDivElement | null>(null);
  const beat13LineRef = useRef<HTMLDivElement | null>(null);

  const beat14aRef = useRef<HTMLDivElement | null>(null);
  const beat14bRef = useRef<HTMLDivElement | null>(null);
  const beat14LockupRef = useRef<HTMLDivElement | null>(null);

  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const finishedRef = useRef(false);
  const onFinishRef = useRef(onFinish);
  const warmStartRef = useRef(warmStart);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    warmStartRef.current = warmStart;
  }, [warmStart]);

  const finishWithFade = useCallback((fast = false) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    tlRef.current?.kill();
    soundEngine.stopIntroBed();

    const root = rootRef.current;
    if (!root) {
      onFinishRef.current();
      return;
    }

    gsap.to(root, {
      opacity: 0,
      scale: fast ? 1.01 : 1.03,
      duration: fast ? 0.24 : 0.42,
      ease: "power2.out",
      onComplete: () => onFinishRef.current(),
    });
  }, []);

  // Always default intro audio to ON on mount (and resume cleanly on first gesture if browser suspends autoplay)
  useEffect(() => {
    if (!soundEngine.isEnabled()) {
      soundEngine.setEnabled(true, false);
    }
    onAutoEnableSound?.();
    soundEngine.startIntroBed();
    if (!warmStartRef.current) {
      soundEngine.playIntroBeat(1);
    }

    const unsubscribeUnlock = soundEngine.onContextUnlocked(() => {
      if (finishedRef.current || !soundEngine.isEnabled()) return;
      soundEngine.startIntroBed();
      if (!warmStartRef.current && (tlRef.current?.time() ?? 0) < 0.7) {
        soundEngine.playIntroBeat(1);
      }
    });

    return () => {
      unsubscribeUnlock();
      soundEngine.stopIntroBed();
    };
  }, [onAutoEnableSound]);

  // Keep cinema bed synced whenever soundOn is active during intro
  useEffect(() => {
    if (finishedRef.current) return;
    if (soundOn) {
      soundEngine.startIntroBed();
    } else {
      soundEngine.stopIntroBed();
    }
    return () => {
      soundEngine.stopIntroBed();
    };
  }, [soundOn]);

  // Keyboard skip (Escape / Space / Enter), preserving native Space/Enter on Sound toggle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        (e.key === " " || e.key === "Enter") &&
        target?.closest("[data-sound-toggle]")
      ) {
        return;
      }
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        e.preventDefault();
        soundEngine.playClick();
        finishWithFade(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finishWithFade]);

  // Full 18-Second 8-Chapter GSAP Motion Film Timeline
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      const raf = requestAnimationFrame(() => {
        setIsLight(true);
        setChapter({ num: "01", name: "HELLO" });
        if (beat1Ref.current) gsap.set(beat1Ref.current, { autoAlpha: 0 });
        if (beat2Ref.current) gsap.set(beat2Ref.current, { autoAlpha: 1 });
        beat2CharsRef.current.forEach((el) => {
          if (el) gsap.set(el, { yPercent: 0 });
        });
        if (beat2DotRef.current) gsap.set(beat2DotRef.current, { scale: 1 });
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = "scaleX(1)";
        }
      });
      const timer = window.setTimeout(() => finishWithFade(true), 900);
      return () => {
        cancelAnimationFrame(raf);
        window.clearTimeout(timer);
      };
    }

    const ctx = gsap.context(() => {
      const dimsCounter = { w: 0, h: 0 };
      const bpmCounter = { val: 72 };

      // Measure ECG SVG path length for real stroke-dashoffset draw
      const ecgPath = beat9EcgPathRef.current;
      const ecgLen = ecgPath ? ecgPath.getTotalLength() || 1400 : 1400;
      if (ecgPath) {
        ecgPath.style.strokeDasharray = `${ecgLen}`;
        ecgPath.style.strokeDashoffset = `${ecgLen}`;
      }

      // Initial deterministic states across all 8 chapters
      if (warmStartRef.current) {
        dimsCounter.w = 184;
        dimsCounter.h = 120;
        if (dimsRef.current) {
          dimsRef.current.textContent = "W 184 × H 120";
        }
        gsap.set(beat1Ref.current, { autoAlpha: 1 });
        gsap.set(beat1BoxRef.current, { scale: 1, autoAlpha: 1 });
        gsap.set(beat1GuidesHRef.current, { scaleX: 1 });
        gsap.set(beat1GuidesVRef.current, { scaleY: 1 });
      } else {
        gsap.set(beat1Ref.current, { autoAlpha: 1 });
        gsap.set(beat1BoxRef.current, { scale: 0.72, autoAlpha: 0 });
        gsap.set(beat1GuidesHRef.current, { scaleX: 0 });
        gsap.set(beat1GuidesVRef.current, { scaleY: 0 });
      }

      gsap.set(beat2Ref.current, { autoAlpha: 0 });
      gsap.set(beat2CharsRef.current.filter(Boolean), { yPercent: 112 });
      gsap.set(beat2DotRef.current, { scale: 0 });
      gsap.set(beat2MetaRef.current, { autoAlpha: 0 });

      gsap.set(darkStageRef.current, { autoAlpha: 0 });
      gsap.set(silWrapRef.current, {
        transformOrigin: "50% 100%",
        xPercent: 0,
        yPercent: 14,
        scale: 1.08,
      });
      gsap.set(beat3ImRef.current, { autoAlpha: 0, scale: 0.88 });
      gsap.set(beat3BarRef.current, { scaleY: 0, transformOrigin: "50% 100%" });
      gsap.set(beat4NameRef.current, { autoAlpha: 0, scale: 1.06 });
      gsap.set(beat5Line1Ref.current, { yPercent: 112, autoAlpha: 0 });
      gsap.set(beat5Line2Ref.current, { yPercent: 112, autoAlpha: 0 });

      gsap.set(beat6Ref.current, { autoAlpha: 0 });
      gsap.set(beat6SilRef.current, {
        transformOrigin: "50% 100%",
        scale: 1.1,
        yPercent: 6,
      });
      gsap.set(beat6DotRef.current, { scale: 0 });
      gsap.set(beat6TitleRef.current, { scale: 0.94, autoAlpha: 0 });

      gsap.set(beat7Ref.current, { autoAlpha: 0 });
      gsap.set(beat7ImgRef.current, { scale: 1.1 });

      gsap.set(beat8Ref.current, { autoAlpha: 0 });
      gsap.set(beat8StampRef.current, {
        scale: 2.35,
        rotation: -14,
        autoAlpha: 0,
      });

      gsap.set(beat9Ref.current, { autoAlpha: 0 });
      gsap.set(beat9RipRef.current, { autoAlpha: 0, y: 12 });

      gsap.set(beat11Ref.current, { autoAlpha: 0 });
      gsap.set(beat11BoxRef.current, { scale: 0.84, autoAlpha: 0 });

      gsap.set(beat12Ref.current, { autoAlpha: 0 });

      gsap.set(beat13aRef.current, { autoAlpha: 0, scale: 0.96 });
      gsap.set(beat13bRef.current, { autoAlpha: 0 });
      gsap.set(beat13LineRef.current, {
        scaleX: 0,
        transformOrigin: "0% 50%",
      });

      gsap.set(beat14aRef.current, { autoAlpha: 0 });
      gsap.set(beat14bRef.current, { autoAlpha: 0 });
      gsap.set(beat14LockupRef.current, { scale: 0.94, autoAlpha: 0 });

      const tl = gsap.timeline({
        onUpdate: () => {
          const t = tl.time();
          const p = Math.min(1, t / FILM_DURATION_SEC);
          if (tcRef.current) {
            tcRef.current.textContent = formatFilmTimecode(t);
          }
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
          }

          // Drive Hero-style 3D OrbitCards hyper-speed acceleration during Beat 12 (11.95s -> 14.05s)
          if (t >= 11.9 && t <= 14.12) {
            const u = Math.max(0, Math.min(1, (t - 11.95) / 2.1));
            // Smooth cruise -> explosive cubic acceleration (~4.8 revolutions/sec at peak!)
            const angleOffset = 0.4 + 2.2 * u + 29.0 * u * u * u;
            const speedMult = 1 + 14.5 * u * u;
            const blurPx = u > 0.34 ? Math.min(4.2, (u - 0.34) * 6.4) : 0;
            const streakX = u > 0.38 ? Math.min(0.24, (u - 0.38) * 0.38) : 0;

            if (beat12SpeedBadgeRef.current) {
              beat12SpeedBadgeRef.current.textContent = `ORBIT VELOCITY · ${speedMult.toFixed(1)}×`;
            }

            const stage = beat12OrbitStageRef.current;
            const width = stage ? stage.clientWidth : 1000;
            const height = stage ? stage.clientHeight : 760;
            const tiltSlope = Math.tan((9 * Math.PI) / 180);
            const maxRy = Math.max(45, height * 0.1);
            const baseRx = Math.max(135, Math.min(315, width * 0.25));
            const rx = Math.min(baseRx, maxRy / tiltSlope);
            const rz = rx * 0.72;
            const ry = rx * tiltSlope;
            const depthTilt = Math.max(18, Math.min(34, rx * 0.12));

            TOOLKIT_CARDS.forEach((_, idx) => {
              const cardEl = beat12OrbitCardsRef.current[idx];
              if (!cardEl) return;

              const theta =
                angleOffset + (idx / TOOLKIT_CARDS.length) * Math.PI * 2;
              const x = Math.sin(theta) * rx;
              const z = Math.cos(theta) * rz;
              const y = -Math.sin(theta) * ry + Math.cos(theta) * depthTilt;

              const depthNorm = (z / rz + 1) * 0.5;
              const scale = 0.66 + depthNorm * 0.44;
              const opacity = 0.54 + depthNorm * 0.46;
              const rotY = -Math.sin(theta) * 28;
              const rotX = Math.cos(theta) * 10;
              const isFront = z >= 0;

              cardEl.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) perspective(700px) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) scale3d(${(scale * (1 + streakX)).toFixed(3)}, ${scale.toFixed(3)}, 1)`;
              cardEl.style.opacity = opacity.toFixed(3);
              cardEl.style.zIndex = isFront ? "25" : "5";
              cardEl.style.filter =
                blurPx > 0.15 ? `blur(${blurPx.toFixed(1)}px)` : "none";
            });
          }
        },
        onComplete: () => finishWithFade(false),
      });

      tlRef.current = tl;

      /* =====================================================
         CH 01 · HELLO (0.00s -> 1.90s)
         ===================================================== */
      tl.to(
        beat1GuidesHRef.current,
        { scaleX: 1, duration: 0.28, ease: "power3.out" },
        0
      )
        .to(
          beat1GuidesVRef.current,
          { scaleY: 1, duration: 0.28, ease: "power3.out" },
          0.04
        )
        .to(
          beat1BoxRef.current,
          { scale: 1, autoAlpha: 1, duration: 0.34, ease: "power3.out" },
          0.08
        )
        .to(
          dimsCounter,
          {
            w: 184,
            h: 120,
            duration: 0.42,
            ease: "power2.out",
            onUpdate: () => {
              if (dimsRef.current) {
                dimsRef.current.textContent = `W ${Math.round(dimsCounter.w)} × H ${Math.round(dimsCounter.h)}`;
              }
            },
          },
          0.1
        )
        .to(
          beat1BoxRef.current,
          { scaleX: 2.35, scaleY: 0.88, duration: 0.17, ease: "power3.in" },
          0.76
        )
        .call(
          () => {
            setIsLight(true);
            setChapter({ num: "01", name: "HELLO" });
            soundEngine.playIntroBeat(2);
          },
          undefined,
          0.95
        )
        .set(beat1Ref.current, { autoAlpha: 0 }, 0.95)
        .set(beat2Ref.current, { autoAlpha: 1 }, 0.95)
        .to(
          beat2CharsRef.current.filter(Boolean),
          { yPercent: 0, duration: 0.42, stagger: 0.035, ease: "power4.out" },
          0.96
        )
        .to(
          beat2DotRef.current,
          { scale: 1, duration: 0.28, ease: "back.out(2.2)" },
          1.22
        )
        .to(
          beat2MetaRef.current,
          { autoAlpha: 1, duration: 0.24, ease: "power2.out" },
          1.12
        )
        .to(
          beat2Ref.current,
          { scale: 1.04, duration: 0.18, ease: "power2.in" },
          1.72
        )

        /* =====================================================
           CH 02 · IDENTITY (1.90s -> 3.78s): I'M -> Glitch THANH VINH
           ===================================================== */
        .call(
          () => {
            setIsLight(false);
            setChapter({ num: "02", name: "IDENTITY" });
            soundEngine.playIntroBeat(3);
          },
          undefined,
          1.9
        )
        .set(beat2Ref.current, { autoAlpha: 0 }, 1.9)
        .set(darkStageRef.current, { autoAlpha: 1 }, 1.9)
        .to(
          silWrapRef.current,
          { yPercent: 0, scale: 1, duration: 0.48, ease: "power3.out" },
          1.9
        )
        .to(
          beat3ImRef.current,
          { autoAlpha: 1, scale: 1, duration: 0.34, ease: "power4.out" },
          1.96
        )
        .to(
          beat3BarRef.current,
          { scaleY: 1, duration: 0.55, ease: "power2.out" },
          2.02
        )
        .call(
          () => {
            setGlitchActive(true);
            soundEngine.playIntroBeat(4);
          },
          undefined,
          2.82
        )
        .set(beat3ImRef.current, { autoAlpha: 0 }, 2.82)
        .to(beat3BarRef.current, { autoAlpha: 0, duration: 0.12 }, 2.82)
        .to(
          beat4NameRef.current,
          { autoAlpha: 1, scale: 1, duration: 0.24, ease: "power4.out" },
          2.82
        )
        .to(
          silWrapRef.current,
          { scale: 1.04, duration: 0.14, ease: "steps(2)" },
          2.84
        )
        .to(
          silWrapRef.current,
          { scale: 1, duration: 0.22, ease: "power2.out" },
          3.08
        )
        .call(() => setGlitchActive(false), undefined, 3.34)

        /* =====================================================
           CH 03 · DISCIPLINE (3.78s -> 5.65s): NEXT GEN FRONTEND -> AI ENGINEER
           ===================================================== */
        .call(
          () => {
            setChapter({ num: "03", name: "DISCIPLINE" });
            soundEngine.playIntroBeat(5);
          },
          undefined,
          3.78
        )
        .to(
          beat4NameRef.current,
          { autoAlpha: 0, yPercent: -24, duration: 0.16, ease: "power2.in" },
          3.74
        )
        .to(
          silWrapRef.current,
          {
            xPercent: 28,
            yPercent: 10,
            scale: 0.72,
            duration: 0.44,
            ease: "power3.inOut",
          },
          3.78
        )
        .to(
          beat5Line1Ref.current,
          { yPercent: 0, autoAlpha: 1, duration: 0.36, ease: "power4.out" },
          3.84
        )
        .to(
          beat5Line2Ref.current,
          { yPercent: 0, autoAlpha: 1, duration: 0.36, ease: "power4.out" },
          3.94
        )
        .call(
          () => {
            setIsLight(true);
            setChapter({ num: "03", name: "DISCIPLINE" });
            soundEngine.playIntroBeat(6);
          },
          undefined,
          4.72
        )
        .set(darkStageRef.current, { autoAlpha: 0 }, 4.72)
        .set(beat6Ref.current, { autoAlpha: 1 }, 4.72)
        .to(
          beat6SilRef.current,
          { scale: 1.02, yPercent: 0, duration: 0.54, ease: "power3.out" },
          4.72
        )
        .to(
          beat6TitleRef.current,
          { scale: 1, autoAlpha: 1, duration: 0.36, ease: "power4.out" },
          4.76
        )
        .to(
          beat6DotRef.current,
          { scale: 1, duration: 0.24, ease: "back.out(2.4)" },
          4.88
        )

        /* =====================================================
           CH 04 · PORTRAIT FLASH (5.65s -> 6.65s)
           ===================================================== */
        .call(
          () => {
            setIsLight(false);
            setChapter({ num: "04", name: "PORTRAIT" });
            soundEngine.playIntroBeat(7);
          },
          undefined,
          5.65
        )
        .set(beat6Ref.current, { autoAlpha: 0 }, 5.65)
        .set(beat7Ref.current, { autoAlpha: 1 }, 5.65)
        .to(
          beat7ImgRef.current,
          { scale: 1.0, duration: 0.98, ease: "power2.out" },
          5.65
        )

        /* =====================================================
           CH 05 · MANIFESTO (6.65s -> 11.95s):
           OUTDATED Stamp -> ECG Flatline R.I.P. -> REBOOTED AS [AI] ENGINEER
           ===================================================== */
        .call(
          () => {
            setChapter({ num: "05", name: "MANIFESTO" });
            soundEngine.playIntroBeat(8);
          },
          undefined,
          6.65
        )
        .set(beat7Ref.current, { autoAlpha: 0 }, 6.65)
        .set(beat8Ref.current, { autoAlpha: 1 }, 6.65)
        .to(
          beat8StampRef.current,
          {
            scale: 1,
            rotation: -7,
            autoAlpha: 1,
            duration: 0.22,
            ease: "power4.in",
          },
          6.88
        )
        .to(
          beat8Ref.current,
          { y: 6, duration: 0.06, yoyo: true, repeat: 1, ease: "power1.inOut" },
          7.08
        )

        // ECG Heartbeat -> Flatline -> R.I.P. (7.80s -> 10.65s)
        .call(
          () => {
            soundEngine.playIntroBeat(9);
            if (pulseStatusRef.current) {
              pulseStatusRef.current.textContent = "0:00:02 · WEAK PULSE";
            }
          },
          undefined,
          7.8
        )
        .set(beat8Ref.current, { autoAlpha: 0 }, 7.8)
        .set(beat9Ref.current, { autoAlpha: 1 }, 7.8)
        .to(
          ecgPath,
          {
            strokeDashoffset: 0,
            duration: 2.1,
            ease: "none",
          },
          7.82
        )
        .to(
          bpmCounter,
          {
            val: 37,
            duration: 0.65,
            ease: "power1.out",
            onUpdate: () => {
              if (bpmRef.current) {
                bpmRef.current.textContent = String(Math.round(bpmCounter.val));
              }
            },
          },
          7.82
        )
        .to(
          bpmCounter,
          {
            val: 0,
            duration: 0.55,
            ease: "power2.in",
            onUpdate: () => {
              if (bpmRef.current) {
                bpmRef.current.textContent = String(Math.round(bpmCounter.val));
              }
            },
            onComplete: () => {
              if (pulseStatusRef.current) {
                pulseStatusRef.current.textContent = "0:00:00 · NO PULSE";
              }
            },
          },
          8.52
        )
        .to(
          beat9RipRef.current,
          { autoAlpha: 1, y: 0, duration: 0.28, ease: "power3.out" },
          9.05
        )
        // Glitch shatter on R.I.P. (10.05s -> 10.65s)
        .call(
          () => {
            setRipGlitchActive(true);
            soundEngine.playIntroBeat(10);
          },
          undefined,
          10.05
        )
        .call(() => setRipGlitchActive(false), undefined, 10.62)

        // REBOOTED AS [AI] ENGINEER 2026— (10.65s -> 11.95s)
        .call(
          () => {
            soundEngine.playIntroBeat(11);
          },
          undefined,
          10.65
        )
        .set(beat9Ref.current, { autoAlpha: 0 }, 10.65)
        .set(beat11Ref.current, { autoAlpha: 1 }, 10.65)
        .to(
          beat11BoxRef.current,
          { scale: 1, autoAlpha: 1, duration: 0.36, ease: "back.out(1.7)" },
          10.68
        )

        /* =====================================================
           CH 06 · TOOLKIT (11.95s -> 14.05s): AI-FIRST (Dark -> Light Flash)
           ===================================================== */
        .call(
          () => {
            setChapter({ num: "06", name: "TOOLKIT" });
            setToolkitLight(false);
            setIsLight(false);
            soundEngine.playIntroBeat(12);
          },
          undefined,
          11.95
        )
        .set(beat11Ref.current, { autoAlpha: 0 }, 11.95)
        .set(beat12Ref.current, { autoAlpha: 1 }, 11.95)
        .call(
          () => {
            setToolkitLight(true);
            setIsLight(true);
          },
          undefined,
          13.0
        )

        /* =====================================================
           CH 07 · PHILOSOPHY (14.05s -> 15.95s): HUMAN CRAFT -> AI SPEED
           ===================================================== */
        .call(
          () => {
            setIsLight(false);
            setToolkitLight(false);
            setChapter({ num: "07", name: "PHILOSOPHY" });
            soundEngine.playIntroBeat(13);
          },
          undefined,
          14.05
        )
        .set(beat12Ref.current, { autoAlpha: 0 }, 14.05)
        .to(
          beat13aRef.current,
          { autoAlpha: 1, scale: 1, duration: 0.28, ease: "power4.out" },
          14.05
        )
        .set(beat13aRef.current, { autoAlpha: 0 }, 15.0)
        .set(beat13bRef.current, { autoAlpha: 1 }, 15.0)
        .to(
          beat13LineRef.current,
          { scaleX: 1, duration: 0.62, ease: "expo.out" },
          15.06
        )

        /* =====================================================
           CH 08 · SIGNATURE (15.95s -> 18.00s): Editorial Grid -> Centered Lockup
           ===================================================== */
        .call(
          () => {
            setChapter({ num: "08", name: "SIGNATURE" });
            soundEngine.playIntroBeat(14);
          },
          undefined,
          15.95
        )
        .set(beat13bRef.current, { autoAlpha: 0 }, 15.95)
        .set(beat14aRef.current, { autoAlpha: 1 }, 15.95)
        .set(beat14aRef.current, { autoAlpha: 0 }, 16.95)
        .set(beat14bRef.current, { autoAlpha: 1 }, 16.95)
        .to(
          beat14LockupRef.current,
          { scale: 1, autoAlpha: 1, duration: 0.4, ease: "power4.out" },
          16.96
        )
        // Final hold before seamless Hero reveal
        .to({}, { duration: 0.62 }, 17.38);

      if (warmStartRef.current) {
        tl.seek(0.52, false);
      }
    }, rootRef);

    return () => {
      tlRef.current = null;
      ctx.revert();
    };
  }, [finishWithFade]);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio intro motion film"
      data-lenis-prevent=""
      className={`v3-intro-film ${isLight ? "is-light" : ""}`}
    >
      {/* Background Architectural Grid + Atmosphere */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          isLight ? "v3-bg-grid-light" : "v3-bg-grid"
        }`}
        aria-hidden="true"
      />
      {!isLight && (
        <div
          className="v3-intro-radial pointer-events-none absolute inset-0"
          aria-hidden="true"
        />
      )}
      <div
        className="v3-intro-vignette pointer-events-none absolute inset-0 z-30"
        aria-hidden="true"
      />

      {/* =====================================================
          BEAT 1 (00:00): Dark Grid + Dashed Figma Bounding Box
         ===================================================== */}
      <div
        ref={beat1Ref}
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
        aria-hidden="true"
      >
        <div ref={beat1GuidesHRef} className="absolute inset-0">
          <div className="v3-intro-guide-h top-[calc(50%-62px)] sm:top-[calc(50%-68px)]" />
          <div className="v3-intro-guide-h top-[calc(50%+62px)] sm:top-[calc(50%+68px)]" />
        </div>
        <div ref={beat1GuidesVRef} className="absolute inset-0">
          <div className="v3-intro-guide-v left-[calc(50%-92px)] sm:left-[calc(50%-110px)]" />
          <div className="v3-intro-guide-v left-[calc(50%+92px)] sm:left-[calc(50%+110px)]" />
        </div>

        <div
          ref={beat1BoxRef}
          className="relative flex h-[124px] w-[184px] items-center justify-center border border-[#EDECF1]/75 bg-[#040306]/40 sm:h-[136px] sm:w-[220px]"
        >
          <span className="v3-mono absolute -top-6 left-0 whitespace-nowrap text-[10px] tracking-[0.14em] text-[#A4A2A9]">
            Text / Hero — Satoshi Black
          </span>
          <span className="v3-intro-caret" />
          <i className="v3-intro-handle -top-1 -left-1" />
          <i className="v3-intro-handle -top-1 -right-1" />
          <i className="v3-intro-handle -bottom-1 -left-1" />
          <i className="v3-intro-handle -right-1 -bottom-1" />
          <span
            ref={dimsRef}
            className="v3-mono absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#EDECF1]/10 px-2 py-0.5 text-[10px] tracking-[0.16em] text-[#EDECF1]"
          >
            W 184 × H 120
          </span>
        </div>
      </div>

      {/* =====================================================
          BEAT 2 (00:01): Light Polarity Flash — Giant HELLO.
         ===================================================== */}
      <div
        ref={beat2Ref}
        className="invisible pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6 opacity-0"
        aria-hidden="true"
      >
        <div className="v3-intro-guide-h top-[34%]" />
        <div className="v3-intro-guide-h bottom-[34%]" />
        <div className="v3-intro-guide-v left-[14%] hidden sm:block" />
        <div className="v3-intro-guide-v right-[14%] hidden sm:block" />

        <div className="relative flex flex-col items-center">
          <div
            ref={beat2MetaRef}
            className="v3-mono mb-2 flex w-full items-center justify-between text-[10px] tracking-[0.14em] text-[#040306]/55 sm:text-[11px]"
          >
            <span>Text / Hello — Satoshi Black 303</span>
            <span className="hidden sm:inline">49px</span>
          </div>

          <div className="flex items-baseline overflow-hidden px-1 py-1">
            {HELLO_CHARS.map((ch, idx) => (
              <span key={ch + idx} className="inline-block overflow-hidden">
                <span
                  ref={(el) => {
                    beat2CharsRef.current[idx] = el;
                  }}
                  className="inline-block text-[clamp(4.2rem,17.5vw,16.5rem)] leading-[0.84] font-black tracking-[-0.045em] text-[#040306] uppercase will-change-transform"
                >
                  {ch}
                </span>
              </span>
            ))}
            <span
              ref={beat2DotRef}
              className="ml-1.5 inline-block size-[clamp(0.85rem,2.6vw,2.35rem)] bg-[#B4A1FB] will-change-transform sm:ml-2.5"
            />
          </div>

          <div className="v3-mono mt-4 bg-[#040306] px-2.5 py-0.5 text-[10px] tracking-[0.16em] text-[#EDECF1]">
            W 765 × H 127
          </div>
        </div>
      </div>

      {/* =====================================================
          BEATS 3, 4 & 5 (00:02–00:04): White Silhouette Stage
         ===================================================== */}
      <div
        ref={darkStageRef}
        className={`invisible pointer-events-none absolute inset-0 z-10 opacity-0 ${
          glitchActive ? "v3-intro-glitch-active" : ""
        }`}
        aria-hidden="true"
      >
        <div
          ref={beat3BarRef}
          className="absolute top-[42%] left-[10%] z-20 hidden h-28 w-[2px] bg-[#B4A1FB]/85 sm:block"
        />

        <div
          ref={silWrapRef}
          className="absolute inset-x-0 -bottom-[28%] z-10 flex h-[126%] items-end justify-center overflow-hidden will-change-transform sm:-bottom-[36%] sm:h-[136%]"
        >
          <div className="relative h-full w-full max-w-[1120px]">
            <Image
              src="/Firefly_RemoveBackground.png"
              alt=""
              fill
              sizes="1120px"
              className="v3-silhouette object-contain object-bottom opacity-95"
              priority
            />
            {glitchActive && (
              <>
                <Image
                  src="/Firefly_RemoveBackground.png"
                  alt=""
                  fill
                  sizes="1120px"
                  className="v3-silhouette v3-intro-slice-1 object-contain object-bottom"
                />
                <Image
                  src="/Firefly_RemoveBackground.png"
                  alt=""
                  fill
                  sizes="1120px"
                  className="v3-silhouette v3-intro-slice-2 object-contain object-bottom"
                />
                <Image
                  src="/Firefly_RemoveBackground.png"
                  alt=""
                  fill
                  sizes="1120px"
                  className="v3-film-rgb-violet v3-intro-slice-3 object-contain object-bottom"
                />
                <Image
                  src="/Firefly_RemoveBackground.png"
                  alt=""
                  fill
                  sizes="1120px"
                  className="v3-film-rgb-cyan v3-intro-slice-4 object-contain object-bottom"
                />
              </>
            )}
          </div>
        </div>

        {glitchActive && (
          <div className="absolute inset-0 z-30 overflow-hidden">
            {GLITCH_BARS.map((bar, idx) => (
              <span
                key={idx}
                style={{
                  top: bar.top,
                  left: bar.left,
                  width: bar.width,
                  height: bar.height,
                  animationDelay: `${idx * 24}ms`,
                }}
                className={`v3-intro-bar absolute block ${
                  bar.accent ? "bg-[#B4A1FB]" : "bg-[#EDECF1]"
                }`}
              />
            ))}
            <div className="v3-intro-scanlines absolute inset-0" />
          </div>
        )}

        <div
          ref={beat3ImRef}
          className="absolute inset-0 z-20 flex items-center justify-center mix-blend-difference will-change-transform"
        >
          <span className="text-[clamp(4.8rem,15vw,14rem)] leading-none font-black tracking-[-0.045em] text-white uppercase">
            I&apos;M
          </span>
        </div>

        <div
          ref={beat4NameRef}
          className="absolute inset-0 z-20 flex items-center justify-center px-4 mix-blend-difference will-change-transform"
        >
          <div className="relative">
            <span className="block text-center text-[clamp(3.1rem,11.4vw,10.8rem)] leading-[0.88] font-black tracking-[-0.045em] whitespace-nowrap text-white uppercase">
              THANH VINH
            </span>
            {glitchActive && (
              <>
                <span className="v3-intro-slice-1 pointer-events-none absolute inset-0 block text-center text-[clamp(3.1rem,11.4vw,10.8rem)] leading-[0.88] font-black tracking-[-0.045em] whitespace-nowrap text-white uppercase">
                  THANH VINH
                </span>
                <span className="v3-intro-slice-3 pointer-events-none absolute inset-0 block text-center text-[clamp(3.1rem,11.4vw,10.8rem)] leading-[0.88] font-black tracking-[-0.045em] whitespace-nowrap text-[#B4A1FB] uppercase">
                  THANH VINH
                </span>
              </>
            )}
          </div>
        </div>

        <div className="absolute inset-0 z-20 flex flex-col justify-center px-5 mix-blend-difference sm:px-11">
          <div className="w-full -translate-y-4">
            <div className="overflow-hidden pb-1">
              <div
                ref={beat5Line1Ref}
                className="text-left text-[clamp(3.4rem,13.4vw,13rem)] leading-[0.86] font-black tracking-[-0.045em] text-white uppercase will-change-transform"
              >
                NEXT GEN
              </div>
            </div>
            <div className="mt-1 overflow-hidden pb-1 pl-[6vw] sm:pl-[10vw]">
              <div
                ref={beat5Line2Ref}
                className="text-left text-[clamp(3.4rem,13.4vw,13rem)] leading-[0.86] font-black tracking-[-0.045em] text-white uppercase will-change-transform"
              >
                FRONTEND
                <span className="ml-2 inline-block size-[0.14em] bg-[#B4A1FB] align-baseline" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================
          BEAT 6 (00:05): Light Polarity — Black Silhouette + AI ENGINEER
         ===================================================== */}
      <div
        ref={beat6Ref}
        className="invisible pointer-events-none absolute inset-0 z-10 flex items-center justify-center opacity-0"
        aria-hidden="true"
      >
        <div
          ref={beat6SilRef}
          className="absolute inset-x-0 -bottom-[28%] z-10 flex h-[126%] items-end justify-center overflow-hidden will-change-transform sm:-bottom-[36%] sm:h-[136%]"
        >
          <div className="relative h-full w-full max-w-[1120px]">
            <Image
              src="/Firefly_RemoveBackground.png"
              alt=""
              fill
              sizes="1120px"
              className="v3-silhouette-dark object-contain object-bottom"
              priority
            />
          </div>
        </div>

        <span
          ref={beat6DotRef}
          className="absolute top-[28%] left-1/2 z-30 size-3.5 -translate-x-1/2 bg-[#B4A1FB] will-change-transform sm:size-4"
        />

        <div className="absolute inset-0 z-20 flex items-center justify-center px-4 mix-blend-difference">
          <div
            ref={beat6TitleRef}
            className="text-center text-[clamp(3.1rem,13.2vw,12.6rem)] leading-[0.88] font-black tracking-[-0.045em] whitespace-nowrap text-white uppercase will-change-transform"
          >
            AI ENGINEER
          </div>
        </div>
      </div>

      {/* =====================================================
          BEAT 7 (00:06): Chapter 04 — Real Portrait Viewfinder Flash
         ===================================================== */}
      <div
        ref={beat7Ref}
        className="invisible pointer-events-none absolute inset-0 z-10 overflow-hidden bg-[#040306] opacity-0"
        aria-hidden="true"
      >
        <div
          ref={beat7ImgRef}
          className="relative h-full w-full will-change-transform"
        >
          <Image
            src="/avatar.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[50%_18%] brightness-[0.68] contrast-[1.16] saturate-[0.62]"
            priority
          />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(4,3,6,0.78)_100%)]" />
        <div className="v3-intro-scanlines absolute inset-0 opacity-60" />
        <div className="v3-mono absolute top-16 left-6 flex items-center gap-2 border border-[#EDECF1]/25 bg-[#040306]/70 px-2.5 py-1 text-[10px] tracking-[0.18em] text-[#EDECF1] sm:top-20 sm:left-11">
          <span className="size-1.5 rounded-full bg-red-500" />
          <span>REC · SGN PORTRAIT</span>
        </div>
      </div>

      {/* =====================================================
          BEAT 8 (00:07): Chapter 05 — FRONTEND DEVELOPER + OUTDATED Stamp
         ===================================================== */}
      <div
        ref={beat8Ref}
        className="invisible pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6 opacity-0"
        aria-hidden="true"
      >
        <div className="relative flex flex-col items-center justify-center text-center">
          <div className="text-[clamp(3rem,10.5vw,9.6rem)] leading-[0.86] font-black tracking-[-0.045em] text-[#EDECF1] uppercase">
            FRONTEND
            <br />
            DEVELOPER
          </div>

          <div
            ref={beat8StampRef}
            className="v3-intro-stamp absolute px-5 py-1.5 text-[clamp(2rem,7.2vw,6.2rem)] leading-none font-black tracking-[0.04em] uppercase will-change-transform sm:px-8 sm:py-2.5"
          >
            OUTDATED
          </div>
        </div>
      </div>

      {/* =====================================================
          BEATS 9 & 10 (00:08–00:10): ECG Heartbeat -> Flatline -> R.I.P. + Glitch
         ===================================================== */}
      <div
        ref={beat9Ref}
        className={`invisible pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-6 py-24 opacity-0 sm:px-14 sm:py-28 ${
          ripGlitchActive ? "v3-intro-glitch-active" : ""
        }`}
        aria-hidden="true"
      >
        {/* Top-right Heart Rate Monitor */}
        <div className="flex items-start justify-end">
          <div className="text-right">
            <div className="v3-mono text-[10px] tracking-[0.2em] text-[#A4A2A9]">
              HR / BPM
            </div>
            <div className="mt-1 flex items-center justify-end gap-3">
              <span className="text-xl text-[#B4A1FB] sm:text-2xl">♥</span>
              <span
                ref={bpmRef}
                className="text-[clamp(3.2rem,8vw,6.8rem)] leading-none font-black tracking-tight tabular-nums text-[#EDECF1]"
              >
                72
              </span>
            </div>
          </div>
        </div>

        {/* Center ECG Lead II Waveform */}
        <div className="relative my-auto w-full">
          <div className="v3-mono mb-2 flex items-center justify-between text-[10px] tracking-[0.18em] text-[#A4A2A9]/75">
            <span>ECG · LEAD II · 25 MM/S</span>
            <span ref={pulseStatusRef}>0:00:02 · WEAK PULSE</span>
          </div>
          <svg
            viewBox="0 0 1200 180"
            preserveAspectRatio="none"
            className="h-28 w-full sm:h-40"
          >
            <path
              ref={beat9EcgPathRef}
              className="v3-intro-ecg-line"
              d="M0 105 L140 105 L165 92 L185 105 L210 105 L224 128 L244 26 L264 152 L282 88 L302 105 L360 105 L392 94 L415 105 L450 105 L466 124 L486 38 L504 144 L522 92 L542 105 L1200 105"
            />
          </svg>
        </div>

        {/* Bottom R.I.P. Lockup */}
        <div
          ref={beat9RipRef}
          className="relative flex flex-col items-center text-center"
        >
          <div className="text-[clamp(2.8rem,7.2vw,5.8rem)] leading-none font-black tracking-[0.06em] text-[#EDECF1] uppercase">
            R.I.P.
          </div>
          <div className="v3-mono mt-2.5 text-[10px] tracking-[0.26em] text-[#A4A2A9] uppercase sm:text-xs">
            FRONTEND DEVELOPER · 1995–2026
          </div>
        </div>

        {ripGlitchActive && (
          <div className="absolute inset-0 z-30 overflow-hidden">
            {GLITCH_BARS.map((bar, idx) => (
              <span
                key={idx}
                style={{
                  top: bar.top,
                  left: bar.left,
                  width: bar.width,
                  height: bar.height,
                  animationDelay: `${idx * 22}ms`,
                }}
                className={`v3-intro-bar absolute block ${
                  bar.accent ? "bg-[#B4A1FB]" : "bg-[#EDECF1]"
                }`}
              />
            ))}
            <div className="v3-intro-scanlines absolute inset-0" />
          </div>
        )}
      </div>

      {/* =====================================================
          BEAT 11 (00:11): REBOOTED AS [AI] ENGINEER 2026—
         ===================================================== */}
      <div
        ref={beat11Ref}
        className="invisible pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6 opacity-0"
        aria-hidden="true"
      >
        <div className="flex flex-col items-center text-center">
          <div className="v3-mono mb-4 text-[11px] tracking-[0.28em] text-[#A4A2A9] uppercase">
            REBOOTED AS
          </div>

          <div
            ref={beat11BoxRef}
            className="relative border border-[#B4A1FB] bg-[#B4A1FB]/10 px-6 py-2 sm:px-10 sm:py-3"
          >
            <span className="v3-mono absolute -top-6 left-0 whitespace-nowrap text-[10px] tracking-[0.14em] text-[#B4A1FB]">
              Text / AI Engineer
            </span>
            <i className="v3-intro-handle -top-1 -left-1 !border-[#B4A1FB]" />
            <i className="v3-intro-handle -top-1 -right-1 !border-[#B4A1FB]" />
            <i className="v3-intro-handle -bottom-1 -left-1 !border-[#B4A1FB]" />
            <i className="v3-intro-handle -right-1 -bottom-1 !border-[#B4A1FB]" />
            <span className="block text-[clamp(4.5rem,14vw,12rem)] leading-[0.86] font-black tracking-[-0.04em] text-[#B4A1FB] uppercase">
              AI
            </span>
          </div>

          <div className="mt-2 text-[clamp(3.2rem,11.2vw,10rem)] leading-[0.88] font-black tracking-[-0.045em] text-[#EDECF1] uppercase">
            ENGINEER
          </div>

          <div className="v3-mono mt-5 text-sm tracking-[0.26em] text-[#B4A1FB] sm:text-base">
            2026—
          </div>
        </div>
      </div>

      {/* =====================================================
          BEAT 12 (00:12–00:14): Chapter 06 — TOOLKIT AI-FIRST (Hero-style 3D Orbiting Tech Cards accelerating to hyper-speed)
         ===================================================== */}
      <div
        ref={beat12Ref}
        className="invisible pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-between px-6 py-20 opacity-0 sm:px-12 sm:py-24"
        aria-hidden="true"
      >
        <div className="z-30 flex flex-col items-center gap-1 text-center">
          <div
            className={`v3-mono text-[10px] tracking-[0.26em] uppercase sm:text-[11px] ${
              toolkitLight ? "text-[#040306]/75" : "text-[#A4A2A9]"
            }`}
          >
            SPEEDING UP WITH THE TOOLS
          </div>
          <span
            ref={beat12SpeedBadgeRef}
            className={`v3-mono text-[9px] tracking-[0.2em] uppercase tabular-nums ${
              toolkitLight ? "text-[#5B3FE8]" : "text-[#B4A1FB]"
            }`}
          >
            ORBIT VELOCITY · 1.0×
          </span>
        </div>

        {/* Center Silhouette (z-10: back orbit cards pass behind at z-5, front orbit cards pass in front at z-25!) */}
        <div className="pointer-events-none absolute inset-x-0 -bottom-[36%] z-10 flex h-[132%] items-end justify-center overflow-hidden sm:-bottom-[42%] sm:h-[138%]">
          <div className="relative h-full w-full max-w-[1120px]">
            <Image
              src="/Firefly_RemoveBackground.png"
              alt=""
              fill
              sizes="1120px"
              className={`object-contain object-bottom ${
                toolkitLight ? "v3-silhouette-dark" : "v3-silhouette opacity-95"
              }`}
              priority
            />
          </div>
        </div>

        {/* Hero-style 3D Elliptical Orbiting Tech Cards revolving around the head */}
        <div
          ref={beat12OrbitStageRef}
          className="pointer-events-none absolute inset-0"
        >
          {TOOLKIT_CARDS.map(({ name, code, Icon }, idx) => (
            <div
              key={name}
              ref={(el) => {
                beat12OrbitCardsRef.current[idx] = el;
              }}
              className={`absolute top-[30%] left-1/2 flex h-[92px] w-[84px] flex-col items-center justify-between border p-2.5 will-change-transform select-none sm:top-[28%] sm:h-[104px] sm:w-[96px] sm:p-3 ${
                toolkitLight
                  ? "border-[#040306]/35 bg-gradient-to-b from-[#FFFFFF] via-[#F3F1FA] to-[#E4DFF5] text-[#040306] shadow-[0_14px_34px_rgba(4,3,6,0.22)]"
                  : "border-[#B4A1FB]/65 bg-gradient-to-b from-[#251547] via-[#150B2B] to-[#090514] text-[#EDECF1] shadow-[0_14px_40px_rgba(4,2,10,0.95),0_0_24px_rgba(148,118,255,0.28),inset_0_1px_0_rgba(210,196,255,0.3)]"
              }`}
            >
              <span
                className={`v3-mono self-start text-[9px] font-semibold ${
                  toolkitLight ? "text-[#5B3FE8]" : "text-[#CBBDFD]"
                }`}
              >
                {code}
              </span>
              <Icon
                className={`size-6 sm:size-7 ${
                  toolkitLight
                    ? "text-[#040306]"
                    : "text-white drop-shadow-[0_0_10px_rgba(180,161,251,0.55)]"
                }`}
                title={name}
              />
              <span className="v3-mono text-[9px] font-semibold sm:text-[10px]">
                {name}
              </span>
            </div>
          ))}
        </div>

        {/* Left & Right Stack Sidebars (desktop, matching dg-film-full 00:12–00:13) */}
        <div className="pointer-events-none absolute inset-y-0 left-8 z-20 hidden flex-col justify-center gap-4 lg:flex">
          <span
            className={`v3-mono text-[9px] tracking-[0.16em] uppercase ${
              toolkitLight ? "text-[#040306]/55" : "text-[#A4A2A9]"
            }`}
          >
            Stack / Core — 3 Tools
          </span>
          {LEFT_STACK.map(({ name, Icon }) => (
            <div
              key={name}
              className={`flex size-16 flex-col items-center justify-center gap-1.5 border ${
                toolkitLight
                  ? "border-[#040306]/20 bg-[#EDECF1]/85 text-[#040306]"
                  : "border-[#EDECF1]/18 bg-[#0B0814]/85 text-[#EDECF1]"
              }`}
            >
              <Icon size={20} color="currentColor" />
              <span className="v3-mono text-[8px] tracking-[0.1em] uppercase">
                {name}
              </span>
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-y-0 right-8 z-20 hidden flex-col justify-center gap-4 lg:flex">
          <span
            className={`v3-mono text-right text-[9px] tracking-[0.16em] uppercase ${
              toolkitLight ? "text-[#040306]/55" : "text-[#A4A2A9]"
            }`}
          >
            Stack / Systems
          </span>
          {RIGHT_STACK.map(({ name, Icon }) => (
            <div
              key={name}
              className={`flex size-16 flex-col items-center justify-center gap-1.5 border ${
                toolkitLight
                  ? "border-[#040306]/20 bg-[#EDECF1]/85 text-[#040306]"
                  : "border-[#EDECF1]/18 bg-[#0B0814]/85 text-[#EDECF1]"
              }`}
            >
              <Icon size={20} color="currentColor" />
              <span className="v3-mono text-[8px] tracking-[0.1em] uppercase">
                {name}
              </span>
            </div>
          ))}
        </div>

        {/* Bottom Giant AI-FIRST Headline */}
        <div
          className={`relative z-30 text-center text-[clamp(3.4rem,11vw,9.4rem)] leading-[0.86] font-black tracking-[-0.045em] uppercase ${
            toolkitLight ? "text-[#040306]" : "text-[#EDECF1]"
          }`}
        >
          AI-FIRST
        </div>
      </div>

      {/* =====================================================
          BEAT 13 (00:14–00:15): Chapter 07 — HUMAN CRAFT -> AI SPEED
         ===================================================== */}
      <div
        ref={beat13aRef}
        className="invisible pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6 opacity-0"
        aria-hidden="true"
      >
        <div className="text-center text-[clamp(3.2rem,11.6vw,10.8rem)] leading-[0.86] font-black tracking-[-0.045em] whitespace-nowrap text-[#EDECF1] uppercase will-change-transform">
          HUMAN CRAFT
        </div>
      </div>

      <div
        ref={beat13bRef}
        className="invisible pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 opacity-0"
        aria-hidden="true"
      >
        <div className="v3-mono mb-4 text-[11px] tracking-[0.26em] text-[#A4A2A9] uppercase">
          HUMAN CRAFT
        </div>
        <div className="relative flex flex-col items-center">
          <div className="text-center text-[clamp(3.8rem,13.6vw,12.8rem)] leading-[0.86] font-black tracking-[-0.045em] whitespace-nowrap text-[#EDECF1] uppercase">
            AI SPEED
          </div>
          <div
            ref={beat13LineRef}
            className="mt-4 h-[3px] w-full bg-gradient-to-r from-[#EDECF1] via-[#EDECF1] to-[#B4A1FB] will-change-transform"
          />
        </div>
      </div>

      {/* =====================================================
          BEAT 14 (00:16–00:18): Chapter 08 — SIGNATURE
         ===================================================== */}
      <div
        ref={beat14aRef}
        className="invisible pointer-events-none absolute inset-0 z-10 flex flex-col justify-center px-6 opacity-0 sm:px-14"
        aria-hidden="true"
      >
        <div className="mx-auto w-full max-w-[1320px]">
          <div className="text-[clamp(2.8rem,8.5vw,7.4rem)] leading-[0.88] font-black tracking-[-0.04em] text-[#EDECF1] uppercase">
            THANH VINH
          </div>
          <div className="my-4 h-px w-full bg-[#EDECF1]/25" />
          <div className="flex items-center justify-between gap-4 text-[clamp(1.1rem,3.2vw,2.8rem)] font-black tracking-[-0.03em] text-[#EDECF1] uppercase">
            <span>NEXT GEN FRONTEND</span>
            <span>AI ENGINEER</span>
          </div>
          <div className="my-4 h-px w-full bg-[#EDECF1]/20" />
          <div className="mt-6 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <span className="v3-mono text-xs tracking-[0.22em] text-[#A4A2A9] uppercase">
              HUMAN CRAFT
            </span>
            <div className="border-b-2 border-[#EDECF1] pb-2 text-right text-[clamp(2.8rem,8.4vw,7.2rem)] leading-[0.86] font-black tracking-[-0.04em] text-[#EDECF1] uppercase">
              AI SPEED
              <span className="ml-1 inline-block size-[0.14em] bg-[#B4A1FB] align-baseline" />
            </div>
          </div>
        </div>
      </div>

      <div
        ref={beat14bRef}
        className="invisible pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6 opacity-0"
        aria-hidden="true"
      >
        <div
          ref={beat14LockupRef}
          className="relative flex flex-col items-center text-center will-change-transform"
        >
          <div className="relative flex items-center gap-3 px-4 py-2 sm:px-6">
            <span className="v3-mono hidden bg-[#EDECF1] px-1.5 py-0.5 text-[10px] font-bold text-[#040306] sm:inline-block">
              08
            </span>
            <span className="relative border border-[#B4A1FB]/65 px-4 py-1.5 text-[clamp(2.4rem,8vw,6.8rem)] leading-[0.88] font-black tracking-[-0.04em] whitespace-nowrap text-[#EDECF1] uppercase sm:px-7">
              <i className="v3-intro-handle -top-1 -left-1 !border-[#B4A1FB]" />
              <i className="v3-intro-handle -top-1 -right-1 !border-[#B4A1FB]" />
              <i className="v3-intro-handle -bottom-1 -left-1 !border-[#B4A1FB]" />
              <i className="v3-intro-handle -right-1 -bottom-1 !border-[#B4A1FB]" />
              THANH VINH
            </span>
          </div>

          <div className="v3-mono mt-5 text-[11px] tracking-[0.24em] text-[#EDECF1]/85 uppercase sm:text-xs">
            NEXT GEN FRONTEND — AI ENGINEER
          </div>
          <div className="v3-mono mt-1.5 text-[10px] tracking-[0.22em] text-[#A4A2A9] uppercase">
            HUMAN CRAFT · AI SPEED
          </div>
        </div>
      </div>

      {/* =====================================================
          FILM HUD CHROME (Auto-inverts Dark <-> Light Polarity)
         ===================================================== */}
      <div
        className={`pointer-events-none absolute inset-0 z-40 flex flex-col justify-between px-6 pt-5 pb-[calc(18px+env(safe-area-inset-bottom,0px))] sm:px-11 sm:pt-8 sm:pb-[calc(30px+env(safe-area-inset-bottom,0px))] ${
          isLight ? "text-[#040306]" : "text-[#EDECF1]"
        }`}
      >
        {/* Top Row: Version stamp + Dynamic Chapter */}
        <div className="v3-mono flex items-center justify-between text-[10px] tracking-[0.18em] uppercase sm:text-[11px]">
          <span className={isLight ? "text-[#040306]/70" : "text-[#A4A2A9]"}>
            TV-2026 / PORTFOLIO V3.0
          </span>
          <span className={isLight ? "text-[#040306]/85" : "text-[#EDECF1]/85"}>
            <span className={isLight ? "text-[#5B3FE8]" : "text-[#B4A1FB]"}>
              {chapter.num}
            </span>{" "}
            / 08 — {chapter.name}
          </span>
        </div>

        {/* Bottom Row: Interactive Film Controls + Full-width Telemetry Footer */}
        <div className="flex flex-col gap-3">
          <div className="v3-mono pointer-events-auto flex items-center justify-end gap-3 text-[10px] tracking-[0.16em] uppercase sm:text-[11px]">
            {onToggleSound && (
              <button
                type="button"
                data-sound-toggle=""
                onClick={onToggleSound}
                aria-pressed={soundOn}
                className={`inline-flex items-center gap-2 border px-3 py-1.5 backdrop-blur-sm transition ${
                  isLight
                    ? "border-[#040306]/25 bg-[#EDECF1]/75 text-[#040306] hover:border-[#5B3FE8] hover:text-[#5B3FE8]"
                    : "border-[#EDECF1]/25 bg-[#040306]/70 text-[#EDECF1] hover:border-[#B4A1FB] hover:text-[#B4A1FB]"
                }`}
              >
                <span
                  className="flex h-2.5 items-end gap-[2px]"
                  aria-hidden="true"
                >
                  {[0, 1, 2, 3].map((i) => (
                    <i
                      key={i}
                      style={{
                        animationDelay: `${i * 0.14}s`,
                        animationPlayState: soundOn ? "running" : "paused",
                      }}
                      className={`v3-eq-bar block w-[2px] ${
                        soundOn
                          ? isLight
                            ? "h-2.5 bg-[#5B3FE8]"
                            : "h-2.5 bg-[#B4A1FB]"
                          : isLight
                            ? "h-[2px] bg-[#040306]/55"
                            : "h-[2px] bg-[#EDECF1]/55"
                      }`}
                    />
                  ))}
                </span>
                <span>{soundOn ? "Sound on" : "Sound off"}</span>
              </button>
            )}

            <button
              type="button"
              data-v3-intro-skip=""
              onClick={() => {
                soundEngine.playClick();
                finishWithFade(true);
              }}
              className={`inline-flex items-center gap-1.5 border px-3.5 py-1.5 backdrop-blur-sm transition ${
                isLight
                  ? "border-[#040306]/30 bg-[#040306] text-[#EDECF1] hover:border-[#5B3FE8] hover:bg-[#5B3FE8]"
                  : "border-[#EDECF1]/30 bg-[#040306]/75 text-[#EDECF1] hover:border-[#B4A1FB] hover:text-[#B4A1FB]"
              }`}
            >
              <span>Skip intro</span>
              <span aria-hidden="true">&rarr;</span>
            </button>
          </div>

          <div
            className={`v3-mono grid grid-cols-[auto_1fr] items-end gap-x-[2.2vw] text-[10.5px] tracking-[0.1em] uppercase tabular-nums sm:grid-cols-[auto_1fr_auto] sm:text-[11px] ${
              isLight ? "text-[#040306]/85" : "text-[#EDECF1]/85"
            }`}
          >
            <span ref={tcRef} className="whitespace-nowrap">
              00:00:00:00
            </span>

            <span
              className={`justify-self-end text-[10px] sm:justify-self-start ${
                isLight ? "text-[#040306]/55" : "text-[#A4A2A9]/75"
              }`}
            >
              ESC / SPACE TO SKIP
            </span>

            <span className="hidden justify-self-end whitespace-nowrap sm:inline">
              SGN 10.82N 106.62E
            </span>

            <span className="relative col-span-full row-start-2 mt-2 block h-[3px] w-full">
              <span
                className={`absolute inset-x-0 bottom-0 h-px ${
                  isLight ? "bg-[#040306]/24" : "bg-[#EDECF1]/24"
                }`}
              />
              <div
                ref={progressBarRef}
                style={{ transform: "scaleX(0)" }}
                className={`absolute bottom-0 left-0 h-[3px] w-full origin-left will-change-transform ${
                  isLight ? "bg-[#040306]" : "bg-[#B4A1FB]"
                }`}
              />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

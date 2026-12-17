"use client";

import { useEffect, useRef } from "react";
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

const ORBIT_ITEMS = [
  { name: "React", code: "FIG. 01", Icon: SiReact },
  { name: "Next.js", code: "FIG. 02", Icon: SiNextdotjs },
  { name: "TypeScript", code: "FIG. 03", Icon: SiTypescript },
  { name: "Tailwind", code: "FIG. 04", Icon: SiTailwindcss },
  { name: "Angular", code: "FIG. 05", Icon: SiAngular },
  { name: "TanStack", code: "FIG. 06", Icon: SiReactquery },
  { name: "JavaScript", code: "FIG. 07", Icon: SiJavascript },
  { name: "Git", code: "FIG. 08", Icon: SiGit },
];

interface SpinState {
  angle: number;
  pop: number;
}

export function OrbitCards() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hoveredRef = useRef(false);
  const spinStatesRef = useRef<SpinState[]>(
    ORBIT_ITEMS.map(() => ({ angle: 0, pop: 0 }))
  );

  const handleCardSpin = (idx: number) => {
    const state = spinStatesRef.current[idx];
    if (!state) return;

    soundEngine.playClick();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.killTweensOf(state);
    const targetAngle = Math.round(state.angle / 360) * 360 + 360;
    gsap.to(state, {
      angle: targetAngle,
      duration: 0.78,
      ease: "power3.out",
    });
    gsap.fromTo(
      state,
      { pop: 0 },
      {
        pop: 1,
        duration: 0.24,
        ease: "power2.out",
        yoyo: true,
        repeat: 1,
      }
    );
  };

  useEffect(() => {
    const spinStates = spinStatesRef.current;
    let rafId = 0;
    let angleOffset = 0.4;
    let speedScale = 1;
    let scrollBoost = 0;
    let lastTime = performance.now();

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const onWheel = (e: WheelEvent) => {
      if (prefersReduced) return;
      // Ramp up orbit speed when wheeling UP at the top of the Hero section
      if (window.scrollY <= 80 && e.deltaY < 0) {
        const impulse = Math.min(1.35, Math.abs(e.deltaY) / 95);
        scrollBoost = Math.min(8.5, scrollBoost + impulse * 0.9);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Ease orbit to a gentle pause while inspecting a front card
      const targetSpeed = hoveredRef.current ? 0.04 : 1;
      speedScale += (targetSpeed - speedScale) * 0.12;

      // Smoothly decay scroll-up speed boost back to baseline when wheeling stops
      if (scrollBoost > 0.005) {
        scrollBoost *= Math.exp(-dt * 1.45);
      } else {
        scrollBoost = 0;
      }

      const effectiveSpeed = hoveredRef.current
        ? speedScale
        : speedScale + scrollBoost;

      angleOffset += dt * 0.62 * effectiveSpeed;

      const stage = stageRef.current;
      const width = stage ? stage.clientWidth : 1000;
      const height = stage ? stage.clientHeight : 760;
      // Subtle ~9° tilted orbital plane: high end on the right, low end on the left
      const tiltSlope = Math.tan((9 * Math.PI) / 180);
      const maxRy = Math.max(45, height * 0.1);
      const baseRx = Math.max(135, Math.min(300, width * 0.24));
      const rx = Math.min(baseRx, maxRy / tiltSlope);
      const rz = rx * 0.72;
      const ry = rx * tiltSlope;
      const depthTilt = Math.max(18, Math.min(34, rx * 0.12));

      ORBIT_ITEMS.forEach((_, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;

        const spin = spinStates[idx];
        const theta = angleOffset + (idx / ORBIT_ITEMS.length) * Math.PI * 2;
        const x = Math.sin(theta) * rx;
        const z = Math.cos(theta) * rz;
        // High end on the right (x > 0 -> y < 0), low end on the left (x < 0 -> y > 0)
        const y = -Math.sin(theta) * ry + Math.cos(theta) * depthTilt;

        const depthNorm = (z / rz + 1) * 0.5; // 0 (back) -> 1 (front)
        const scale = 0.66 + depthNorm * 0.44 + spin.pop * 0.13;
        const opacity = 0.52 + depthNorm * 0.48;
        const rotY = -Math.sin(theta) * 28 + spin.angle;
        const rotX = Math.cos(theta) * 10;
        const isFront = z >= 0;
        const isClickable = z >= -rz * 0.25;

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) perspective(700px) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        // Back half passes behind the silhouette (z-5); front half passes in front (z-25) & snaps Figma frame
        el.style.zIndex = isFront ? "25" : "5";
        el.style.pointerEvents = isClickable ? "auto" : "none";
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("wheel", onWheel);
      spinStates.forEach((s) => gsap.killTweensOf(s));
    };
  }, []);

  return (
    <div
      ref={stageRef}
      role="group"
      aria-label="Interactive orbiting tech cards"
      className="pointer-events-none absolute inset-0"
    >
      {/* Orbit pivot centered right around the head of the silhouette */}
      {ORBIT_ITEMS.map(({ name, code, Icon }, idx) => (
        <div
          key={name}
          role="button"
          tabIndex={0}
          aria-label={`Spin ${name} card`}
          data-figma-frame=""
          data-cursor="Spin 360°"
          ref={(el) => {
            cardRefs.current[idx] = el;
          }}
          onClick={() => handleCardSpin(idx)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleCardSpin(idx);
            }
          }}
          onPointerEnter={() => {
            hoveredRef.current = true;
          }}
          onPointerLeave={() => {
            hoveredRef.current = false;
          }}
          className="absolute top-[27%] left-1/2 flex h-[92px] w-[84px] cursor-pointer flex-col items-center justify-between border border-[#B4A1FB]/65 bg-gradient-to-b from-[#251547] via-[#150B2B] to-[#090514] p-2.5 shadow-[0_14px_40px_rgba(4,2,10,0.95),0_0_24px_rgba(148,118,255,0.28),inset_0_1px_0_rgba(210,196,255,0.3)] backdrop-blur-md transition-colors hover:border-[#EDE7FF] hover:from-[#301C5C] hover:via-[#1C0F38] will-change-transform select-none sm:h-[104px] sm:w-[96px] sm:p-3"
        >
          <span className="v3-mono self-start text-[9px] font-semibold text-[#CBBDFD]">
            {code}
          </span>
          <Icon
            className="size-6 text-white drop-shadow-[0_0_10px_rgba(180,161,251,0.55)] sm:size-7"
            title={name}
          />
          <span className="v3-mono text-[9px] font-semibold text-[#EDECF1] sm:text-[10px]">
            {name}
          </span>
        </div>
      ))}
    </div>
  );
}

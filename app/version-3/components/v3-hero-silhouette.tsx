"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";

interface V3HeroSilhouetteProps {
  containerRef: RefObject<HTMLDivElement | null>;
  darkLayerRef?: RefObject<HTMLDivElement | null>;
}

const GLITCH_DURATION_MS = 540;
const GLITCH_COOLDOWN_MS = 3000;
const SWIPE_THRESHOLD_PX = 14;

export function V3HeroSilhouette({
  containerRef,
  darkLayerRef,
}: V3HeroSilhouetteProps) {
  const [isGlitching, setIsGlitching] = useState(false);

  const isGlitchingRef = useRef(false);
  const cooldownUntilRef = useRef(0);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const swipeDistRef = useRef(0);
  const glitchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (glitchTimerRef.current !== null) {
        window.clearTimeout(glitchTimerRef.current);
      }
    };
  }, []);

  const triggerGlitch = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    isGlitchingRef.current = true;
    setIsGlitching(true);
    swipeDistRef.current = 0;

    if (glitchTimerRef.current !== null) {
      window.clearTimeout(glitchTimerRef.current);
    }

    glitchTimerRef.current = window.setTimeout(() => {
      isGlitchingRef.current = false;
      setIsGlitching(false);
      // Wait 3s after the glitch ends before another swipe can re-trigger it
      cooldownUntilRef.current = performance.now() + GLITCH_COOLDOWN_MS;
      swipeDistRef.current = 0;
      glitchTimerRef.current = null;
    }, GLITCH_DURATION_MS);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prev = lastPosRef.current;
    const x = e.clientX;
    const y = e.clientY;
    lastPosRef.current = { x, y };

    if (!prev) return;

    // Stationary cursor does not trigger; require actual cursor swipe motion
    const dist = Math.hypot(x - prev.x, y - prev.y);
    if (dist < 1) return;

    const now = performance.now();
    if (isGlitchingRef.current || now < cooldownUntilRef.current) {
      swipeDistRef.current = 0;
      return;
    }

    swipeDistRef.current += dist;
    if (swipeDistRef.current >= SWIPE_THRESHOLD_PX) {
      triggerGlitch();
    }
  };

  const handlePointerLeave = () => {
    lastPosRef.current = null;
    swipeDistRef.current = 0;
  };

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-x-0 -bottom-[44%] z-10 flex h-[140%] items-end justify-center overflow-hidden will-change-transform"
      aria-hidden="true"
    >
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`v3-film-stage pointer-events-auto relative h-full w-full max-w-[1170px] ${
          isGlitching ? "v3-film-glitching" : ""
        }`}
      >
        {/* Base Light Silhouette (Stages 01–02) */}
        <Image
          src="/Firefly_RemoveBackground.png"
          alt=""
          fill
          sizes="1170px"
          className="v3-silhouette v3-film-base object-contain object-bottom opacity-95"
          priority
        />

        {/* Pure Black Silhouette Overlay (scrubbed in during Stage 03 Discipline) */}
        <div
          ref={darkLayerRef}
          className="pointer-events-none absolute inset-0 opacity-0 will-change-transform"
        >
          <Image
            src="/Firefly_RemoveBackground.png"
            alt=""
            fill
            sizes="1170px"
            className="v3-silhouette-dark v3-film-base object-contain object-bottom"
            priority
          />
        </div>

        {/* RGB Split + VHS Horizontal Tear Layers (visible only during glitch burst) */}
        {isGlitching && (
          <>
            <Image
              src="/Firefly_RemoveBackground.png"
              alt=""
              fill
              sizes="1170px"
              className="v3-film-rgb-violet pointer-events-none object-contain object-bottom"
            />
            <Image
              src="/Firefly_RemoveBackground.png"
              alt=""
              fill
              sizes="1170px"
              className="v3-film-rgb-cyan pointer-events-none object-contain object-bottom"
            />
            <div className="v3-film-scanlines pointer-events-none absolute inset-0" />
          </>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { V3_CHAPTERS, type V3Chapter } from "../data/v3-data";

gsap.registerPlugin(ScrollTrigger);

interface UseV3ScrollDirectorOptions {
  onChapterChange: (chapter: V3Chapter) => void;
  onProgress: (progress: number) => void;
}

export function useV3ScrollDirector({
  onChapterChange,
  onProgress,
}: UseV3ScrollDirectorOptions) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const lenis = new Lenis({
      duration: prefersReduced ? 0.01 : 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReduced,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    const onLenisScroll = ({ progress }: { progress: number }) => {
      ScrollTrigger.update();
      onProgress(Math.max(0, Math.min(1, progress)));
    };
    lenis.on("scroll", onLenisScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const triggers: ScrollTrigger[] = [];
    V3_CHAPTERS.forEach((chapter) => {
      const el = document.getElementById(chapter.id);
      if (!el) return;
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top 52%",
          end: "bottom 52%",
          onEnter: () => onChapterChange(chapter),
          onEnterBack: () => onChapterChange(chapter),
        })
      );
    });

    // Ensure ScrollTrigger measures after layout & fonts settle
    const rafRefresh = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(rafRefresh);
      triggers.forEach((t) => t.kill());
      gsap.ticker.remove(tick);
      lenis.off("scroll", onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [onChapterChange, onProgress]);

  const scrollToTarget = (target: string | number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0, duration: 1.1 });
      return;
    }
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
    } else {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return { scrollToTarget };
}

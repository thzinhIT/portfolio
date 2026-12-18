"use client";

import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { soundEngine } from "@/app/version-2/components/audio-engine";
import { V3_CHAPTERS, type V3Chapter } from "../data/v3-data";

gsap.registerPlugin(ScrollTrigger);

interface UseV3ScrollDirectorOptions {
  onChapterChange: (chapter: V3Chapter) => void;
  onProgress: (progress: number) => void;
  locked?: boolean;
}

export function useV3ScrollDirector({
  onChapterChange,
  onProgress,
  locked = false,
}: UseV3ScrollDirectorOptions) {
  const lenisRef = useRef<Lenis | null>(null);
  const stairsRef = useRef<HTMLDivElement | null>(null);
  const jumpingRef = useRef(false);
  const lockedRef = useRef(locked);

  useEffect(() => {
    lockedRef.current = locked;
    if (locked) {
      lenisRef.current?.stop();
    } else if (!jumpingRef.current) {
      lenisRef.current?.start();
    }
  }, [locked]);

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
    if (lockedRef.current) {
      lenis.stop();
    }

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
          refreshPriority: -5,
          onEnter: () => onChapterChange(chapter),
          onEnterBack: () => onChapterChange(chapter),
        })
      );
    });

    // Ensure ScrollTrigger measures after layout & fonts settle
    const rafRefresh = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafRefresh);
      triggers.forEach((t) => t.kill());
      gsap.ticker.remove(tick);
      lenis.off("scroll", onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
      if (stairsRef.current) {
        gsap.killTweensOf(stairsRef.current.children);
        stairsRef.current.remove();
        stairsRef.current = null;
      }
      jumpingRef.current = false;
    };
  }, [onChapterChange, onProgress]);

  const resolveTargetY = useCallback((target: string | number): number | null => {
    if (typeof target === "number") return Math.max(0, Math.round(target));
    if (
      target === "#top" ||
      target === "#hero" ||
      target === "#identity"
    ) {
      return 0;
    }
    const el = document.querySelector(target);
    if (!el) return null;
    const rawY = el.getBoundingClientRect().top + window.scrollY;
    // Nudge 2px past #identity's pin end boundary so #work is always 100% locked at top=0
    const pad = target === "#work" ? 2 : 0;
    return Math.max(0, Math.ceil(rawY) + pad);
  }, []);

  const scrollToTarget = useCallback(
    (target: string | number) => {
      const y = resolveTargetY(target);
      if (y === null) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(y, { offset: 0, duration: 1.1 });
        return;
      }
      window.scrollTo({ top: y, behavior: "smooth" });
    },
    [resolveTargetY]
  );

  // 10-column Stair Curtain Page Transition (matching diegogomes.nl nav jump)
  const jumpToTarget = useCallback(
    (target: string | number) => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const initialY = resolveTargetY(target);
      if (initialY === null) return;

      if (reduced || Math.abs(initialY - window.scrollY) < 100) {
        scrollToTarget(target);
        return;
      }

      if (jumpingRef.current) return;
      jumpingRef.current = true;

      const lenis = lenisRef.current;
      // Freeze scroll inertia while stairs cover the screen so targetY never drifts
      lenis?.stop();

      let stairs = stairsRef.current;
      if (!stairs) {
        stairs = document.createElement("div");
        stairs.className = "jump-stairs";
        stairs.setAttribute("aria-hidden", "true");
        stairs.innerHTML = "<i></i>".repeat(10);
        document.body.appendChild(stairs);
        stairsRef.current = stairs;
      }

      const cols = Array.from(stairs.children) as HTMLElement[];
      stairs.style.visibility = "visible";
      soundEngine.playZoneChime();

      gsap
        .timeline({
          onComplete: () => {
            if (stairs) stairs.style.visibility = "hidden";
            jumpingRef.current = false;
          },
        })
        .fromTo(
          cols,
          { scaleY: 0, transformOrigin: "50% 100%" },
          {
            scaleY: 1,
            duration: 0.42,
            ease: "power3.in",
            stagger: 0.03,
          }
        )
        .add(() => {
          const exactY = resolveTargetY(target) ?? initialY;
          window.scrollTo(0, exactY);
          const activeLenis = lenisRef.current;
          if (activeLenis) {
            activeLenis.scrollTo(exactY, { immediate: true, force: true });
            activeLenis.start();
          }
          ScrollTrigger.update();
          requestAnimationFrame(() => {
            // Second sync pass inside the 120ms curtain hold for pinned triggers
            window.scrollTo(0, exactY);
            lenisRef.current?.scrollTo(exactY, {
              immediate: true,
              force: true,
            });
            ScrollTrigger.update();
          });
        })
        .to({}, { duration: 0.14 })
        .to(cols, {
          scaleY: 0,
          transformOrigin: "50% 0%",
          duration: 0.6,
          ease: "expo.out",
          stagger: 0.03,
        });
    },
    [resolveTargetY, scrollToTarget]
  );

  return { scrollToTarget, jumpToTarget };
}

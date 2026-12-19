"use client";

import { type RefObject, useEffect, useRef, useSyncExternalStore } from "react";
import {
  computeStickyProgressFromRect,
  computeViewportProgressFromRect,
} from "./case-motion";

export interface CaseScrollFrame {
  dt: number;
  scrollTop: number;
  scrollDelta: number;
  stickyProgress: number;
  viewportProgress: number;
  inView: boolean;
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
}

export function useCaseScrollFrame(
  targetRef: RefObject<HTMLElement | null>,
  scrollContainerRef: RefObject<HTMLDivElement | null> | undefined,
  onFrame: (frame: CaseScrollFrame) => void,
  active = true,
): void {
  const onFrameRef = useRef(onFrame);

  useEffect(() => {
    onFrameRef.current = onFrame;
  }, [onFrame]);

  useEffect(() => {
    if (!active) return;
    const el = targetRef.current;
    if (!el) return;

    const scroller = scrollContainerRef?.current ?? null;
    let cancelled = false;
    let rafId = 0;
    let inView = false;
    let lastTime = 0;
    let lastScrollTop: number | null = null;

    const sample = (dt: number, currentInView: boolean): CaseScrollFrame => {
      const scrollTop = scroller ? scroller.scrollTop : window.scrollY;
      const scrollDelta =
        lastScrollTop === null ? 0 : scrollTop - lastScrollTop;
      lastScrollTop = scrollTop;

      const rect = el.getBoundingClientRect();
      const containerTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const viewportHeight = scroller
        ? scroller.clientHeight
        : window.innerHeight;
      const elHeight = el.offsetHeight > 0 ? el.offsetHeight : rect.height;

      const stickyProgress = computeStickyProgressFromRect(
        rect.top,
        containerTop,
        elHeight,
        viewportHeight,
      );
      const viewportProgress = computeViewportProgressFromRect(
        rect.top,
        rect.height,
        containerTop,
        viewportHeight,
      );

      return {
        dt,
        scrollTop,
        scrollDelta,
        stickyProgress,
        viewportProgress,
        inView: currentInView,
      };
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    };

    const tick = (now: number) => {
      if (cancelled || !inView) {
        rafId = 0;
        return;
      }
      const rawDt = lastTime === 0 ? 1 / 60 : (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0, rawDt));
      onFrameRef.current(sample(dt, true));
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (cancelled || rafId !== 0) return;
      lastScrollTop = scroller ? scroller.scrollTop : window.scrollY;
      onFrameRef.current(sample(0, true));
      rafId = window.requestAnimationFrame(tick);
    };

    const handleResize = () => {
      if (cancelled || !inView) return;
      onFrameRef.current(sample(0, true));
    };

    window.addEventListener("resize", handleResize);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry || cancelled) return;
          const nextInView = entry.isIntersecting;
          if (nextInView && !inView) {
            inView = true;
            startLoop();
          } else if (!nextInView && inView) {
            inView = false;
            stopLoop();
            onFrameRef.current(sample(0, false));
          }
        },
        {
          root: scroller,
          rootMargin: "20% 0px",
        },
      );
      observer.observe(el);
    } else {
      inView = true;
      startLoop();
    }

    return () => {
      cancelled = true;
      stopLoop();
      window.removeEventListener("resize", handleResize);
      observer?.disconnect();
    };
  }, [targetRef, scrollContainerRef, active]);
}

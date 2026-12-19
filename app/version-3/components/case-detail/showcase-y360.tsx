"use client";

import gsap from "gsap";
import type React from "react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { soundEngine } from "@/app/version-2/components/audio-engine";
import type { V3CaseStudyDetail } from "../../data/v3-case-studies";
import { clamp, clamp01 } from "./case-motion";
import {
  useCaseScrollFrame,
  usePrefersReducedMotion,
} from "./case-motion-hooks";
import {
  buildDomeTiles,
  isDomeTileVisible,
  wrapAngleDeltaDeg,
} from "./showcase-media-math";

export interface ShowcaseY360Props {
  study: V3CaseStudyDetail;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}

/* =====================================================================
   Verified Local Y360 Data Constants (public/work/y360/)
   ===================================================================== */

interface WebsiteCinemaShot {
  code: string;
  label: string;
  src: string;
  alt: string;
  backdrop: string;
  duration: number;
  from: {
    rotationX: number;
    rotationY: number;
    rotationZ: number;
    scale: number;
    xPercent: number;
    yPercent: number;
  };
  to: {
    rotationX: number;
    rotationY: number;
    rotationZ: number;
    scale: number;
    xPercent: number;
    yPercent: number;
  };
}

const WEBSITE_SHOTS: readonly WebsiteCinemaShot[] = [
  {
    code: "01",
    label: "Three quarter",
    src: "/work/y360/y360-web-1.png",
    alt: "Y360 — Hero & Dược sĩ LMS",
    backdrop: "#000000",
    duration: 2.26,
    from: {
      rotationX: 8,
      rotationY: -24,
      rotationZ: 2,
      scale: 1,
      xPercent: 4,
      yPercent: 0,
    },
    to: {
      rotationX: 4,
      rotationY: -12,
      rotationZ: 0,
      scale: 1.08,
      xPercent: -2,
      yPercent: 0,
    },
  },
  {
    code: "02",
    label: "Low angle",
    src: "/work/y360/y360-web-2.png",
    alt: "Y360 — Đào tạo trực tuyến CME",
    backdrop: "#141414",
    duration: 1.74,
    from: {
      rotationX: -16,
      rotationY: -10,
      rotationZ: 2,
      scale: 1.02,
      xPercent: 0,
      yPercent: 6,
    },
    to: {
      rotationX: -8,
      rotationY: -4,
      rotationZ: 1,
      scale: 1.1,
      xPercent: 0,
      yPercent: 0,
    },
  },
  {
    code: "03",
    label: "Top down",
    src: "/work/y360/y360-web-3.png",
    alt: "Y360 — Tin tức Y khoa",
    backdrop: "#0B0B0B",
    duration: 4.7,
    from: {
      rotationX: 38,
      rotationY: 0,
      rotationZ: 12,
      scale: 0.96,
      xPercent: -3,
      yPercent: -2,
    },
    to: {
      rotationX: 30,
      rotationY: 0,
      rotationZ: 7,
      scale: 1.04,
      xPercent: 2,
      yPercent: 3,
    },
  },
  {
    code: "04",
    label: "Side sweep",
    src: "/work/y360/y360-web-4.png",
    alt: "Y360 — Sự kiện Khoa học",
    backdrop: "#141414",
    duration: 4.7,
    from: {
      rotationX: 6,
      rotationY: 24,
      rotationZ: -2,
      scale: 1,
      xPercent: -4,
      yPercent: 0,
    },
    to: {
      rotationX: 3,
      rotationY: 12,
      rotationZ: -1,
      scale: 1.08,
      xPercent: 3,
      yPercent: 0,
    },
  },
  {
    code: "05",
    label: "Hero front",
    src: "/work/y360/y360-web-5.png",
    alt: "Y360 — Cộng đồng Bác sĩ",
    backdrop: "#000000",
    duration: 1.65,
    from: {
      rotationX: 0,
      rotationY: 0,
      rotationZ: 0,
      scale: 0.88,
      xPercent: 0,
      yPercent: 0,
    },
    to: {
      rotationX: 0,
      rotationY: 0,
      rotationZ: 0,
      scale: 0.99,
      xPercent: 0,
      yPercent: 0,
    },
  },
];

const WEBSITE_SHOT_OFFSETS: readonly number[] = WEBSITE_SHOTS.reduce<number[]>(
  (acc, _shot, idx) => {
    if (idx === 0) {
      acc.push(0);
    } else {
      acc.push(acc[idx - 1] + WEBSITE_SHOTS[idx - 1].duration);
    }
    return acc;
  },
  [],
);

interface Y360CmeModule {
  cover: string;
  title: string;
}

const Y360_CME_MODULES: readonly Y360CmeModule[] = [
  {
    cover: "/work/y360/y360-cme-1.png",
    title: "Tăng huyết áp & Đái tháo đường",
  },
  {
    cover: "/work/y360/y360-cme-2.png",
    title: "Tư vấn nhà thuốc · Khóa 1",
  },
  {
    cover: "/work/y360/y360-cme-3.png",
    title: "Bệnh lý chóng mặt · Dược sĩ",
  },
  {
    cover: "/work/y360/y360-cme-4.png",
    title: "Kiểm soát bệnh mạn tính",
  },
  {
    cover: "/work/y360/y360-cme-5.png",
    title: "Broadcast · Chăm sóc cộng đồng",
  },
  {
    cover: "/work/y360/y360-cme-6.png",
    title: "Hội thảo Dược lâm sàng",
  },
  {
    cover: "/work/y360/y360-cme-7.png",
    title: "Broadcast · Phối hợp điều trị",
  },
  {
    cover: "/work/y360/y360-cme-8.png",
    title: "Cập nhật hướng dẫn điều trị",
  },
  {
    cover: "/work/y360/y360-cme-9.png",
    title: "Hội thảo khoa học trực tuyến",
  },
];

interface Y360GalleryItem {
  src: string;
  title: string;
}

const Y360_GALLERY_ITEMS: readonly Y360GalleryItem[] = [
  {
    src: "/work/y360/y360-gal-1.png",
    title: "CME · Tăng huyết áp & Đái tháo đường",
  },
  {
    src: "/work/y360/y360-gal-2.png",
    title: "CME · Tư vấn nhà thuốc Khóa 1",
  },
  {
    src: "/work/y360/y360-gal-3.png",
    title: "CME · Bệnh lý chóng mặt cho Dược sĩ",
  },
  {
    src: "/work/y360/y360-gal-4.png",
    title: "CME · Kiểm soát bệnh mạn tính",
  },
  {
    src: "/work/y360/y360-gal-5.png",
    title: "Broadcast · Chăm sóc sức khỏe cộng đồng",
  },
  {
    src: "/work/y360/y360-gal-6.png",
    title: "Hội thảo · Dược lâm sàng ứng dụng",
  },
  {
    src: "/work/y360/y360-gal-7.png",
    title: "Broadcast · Phối hợp điều trị đa chuyên khoa",
  },
  {
    src: "/work/y360/y360-gal-8.png",
    title: "CME · Cập nhật hướng dẫn điều trị",
  },
  {
    src: "/work/y360/y360-gal-9.png",
    title: "Webinar · Hội thảo khoa học trực tuyến",
  },
  {
    src: "/work/y360/y360-gal-10.png",
    title: "Clinical Brief · Calci & Vitamin D3",
  },
  {
    src: "/work/y360/y360-gal-11.png",
    title: "Clinical Brief · Hệ vi sinh & Probiotics",
  },
  {
    src: "/work/y360/y360-gal-12.png",
    title: "Pharmacist Care · Kỹ năng tư vấn nhà thuốc",
  },
  {
    src: "/work/y360/y360-gal-13.png",
    title: "Y360 App · Trang chủ Dược sĩ LMS",
  },
  {
    src: "/work/y360/y360-gal-14.png",
    title: "Y360 App · Khóa học CME Tiêu hóa",
  },
  {
    src: "/work/y360/y360-gal-15.png",
    title: "Y360 App · Tele-Consult Bác sĩ 2 chiều",
  },
  {
    src: "/work/y360/y360-gal-16.png",
    title: "Y360 App · Tin tức & Sự kiện Y khoa",
  },
];

const LITE_DOME_SCALE = 0.65;

function subscribeLiteDome(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mqWidth = window.matchMedia("(max-width: 760px)");
  const mqCoarse = window.matchMedia("(hover: none) and (pointer: coarse)");
  mqWidth.addEventListener("change", onStoreChange);
  mqCoarse.addEventListener("change", onStoreChange);
  return () => {
    mqWidth.removeEventListener("change", onStoreChange);
    mqCoarse.removeEventListener("change", onStoreChange);
  };
}

function getLiteDomeSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(max-width: 760px)").matches ||
    window.matchMedia("(hover: none) and (pointer: coarse)").matches
  );
}

function getLiteDomeServerSnapshot(): boolean {
  return false;
}

function useIsLiteDome(): boolean {
  return useSyncExternalStore(
    subscribeLiteDome,
    getLiteDomeSnapshot,
    getLiteDomeServerSnapshot,
  );
}

/* =====================================================================
   Asymmetric 12-Col Narrative Block (.cd-block) & Rolling Figure Header (.vs-k)
   ===================================================================== */

function Y360NarrativeBlock({
  eyebrow,
  text,
  accent,
  shifted = false,
}: {
  eyebrow: string;
  text: string;
  accent: string;
  shifted?: boolean;
}) {
  return (
    <div className="cd-block mx-auto grid w-full max-w-[1440px] px-5 sm:px-11 lg:grid-cols-12">
      <div
        className={
          shifted
            ? "lg:col-start-6 lg:col-span-6"
            : "lg:col-start-3 lg:col-span-6"
        }
      >
        <h3
          style={{ color: accent }}
          className="v3-mono text-[11px] tracking-[0.16em] uppercase"
        >
          {eyebrow}
        </h3>
        <p className="mt-3.5 text-[clamp(1.2rem,1.75vw,2rem)] leading-[1.42] text-[#EDECF1]/90">
          {text}
        </p>
      </div>
    </div>
  );
}

function Y360FigureHeader({
  fig,
  title,
  meta,
  scrollContainerRef,
  contained = true,
}: {
  fig: string;
  title: string;
  meta: React.ReactNode;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
  contained?: boolean;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [revealed, setRevealed] = useState(false);
  const barRef = useRef<HTMLDivElement | null>(null);
  const hasTriggeredRef = useRef(false);
  const hasCompletedRef = useRef(false);
  const tweensRef = useRef<gsap.core.Tween[]>([]);

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;

    const restoreTargets = () => {
      const tagged = el.querySelectorAll<HTMLElement>("small b[data-target]");
      tagged.forEach((node) => {
        if (node.dataset.target) {
          node.textContent = node.dataset.target;
        }
      });
    };

    if (reducedMotion) {
      tweensRef.current.forEach((tw) => tw.kill());
      tweensRef.current = [];
      restoreTargets();
      return;
    }

    if (hasTriggeredRef.current) return;

    let cancelled = false;

    const triggerReveal = () => {
      if (cancelled || hasTriggeredRef.current) return;
      hasTriggeredRef.current = true;
      setRevealed(true);

      const boldNodes = Array.from(
        el.querySelectorAll<HTMLElement>("small b"),
      ).filter((node) => !node.className);

      if (boldNodes.length === 0) {
        hasCompletedRef.current = true;
        return;
      }

      let finishedCount = 0;
      const nextTweens: gsap.core.Tween[] = [];

      for (const node of boldNodes) {
        const raw = (node.dataset.target ?? node.textContent ?? "").trim();
        if (!/^\d+$/.test(raw)) {
          finishedCount += 1;
          continue;
        }
        node.dataset.target = raw;
        const targetVal = Number.parseInt(raw, 10);
        const padLen = raw.length;
        if (!Number.isFinite(targetVal) || targetVal <= 0) {
          finishedCount += 1;
          continue;
        }

        node.textContent = "0".repeat(padLen);
        const proxy = { v: 0 };
        const tw = gsap.to(proxy, {
          v: targetVal,
          duration: 1.1,
          ease: "power3.out",
          onUpdate: () => {
            node.textContent = String(Math.round(proxy.v)).padStart(
              padLen,
              "0",
            );
          },
          onComplete: () => {
            node.textContent = raw;
            finishedCount += 1;
            if (finishedCount >= boldNodes.length) {
              hasCompletedRef.current = true;
            }
          },
        });
        nextTweens.push(tw);
      }

      if (nextTweens.length === 0) {
        hasCompletedRef.current = true;
      }
      tweensRef.current = nextTweens;
    };

    if (typeof IntersectionObserver === "undefined") {
      const rafId = window.requestAnimationFrame(triggerReveal);
      return () => {
        cancelled = true;
        window.cancelAnimationFrame(rafId);
        tweensRef.current.forEach((tw) => tw.kill());
        tweensRef.current = [];
        restoreTargets();
        if (!hasCompletedRef.current) {
          hasTriggeredRef.current = false;
        }
      };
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
          triggerReveal();
        }
      },
      {
        root: scrollContainerRef?.current ?? null,
        threshold: 0.1,
      },
    );

    observer.observe(el);

    return () => {
      cancelled = true;
      observer.disconnect();
      tweensRef.current.forEach((tw) => tw.kill());
      tweensRef.current = [];
      restoreTargets();
      if (!hasCompletedRef.current) {
        hasTriggeredRef.current = false;
      }
    };
  }, [reducedMotion, scrollContainerRef]);

  const isOn = reducedMotion || revealed;
  const headerBar = (
    <div ref={barRef} className={`vs-k v3-mono${isOn ? " is-on" : ""}`}>
      <span>{fig}</span> {title}{" "}
      <i className="vs-k-line" aria-hidden="true" /> <small>{meta}</small>
    </div>
  );

  if (!contained) return headerBar;
  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-11">
      {headerBar}
    </div>
  );
}

/* =====================================================================
   FIG. 03.1 — Website 3D Cinema Stage (.er-show.fb-show)
   ===================================================================== */

function resolveWebsiteShotAtTime(timeSec: number): number {
  for (let i = WEBSITE_SHOT_OFFSETS.length - 1; i >= 0; i -= 1) {
    if (timeSec >= WEBSITE_SHOT_OFFSETS[i] - 0.001) {
      return i;
    }
  }
  return 0;
}

function Y360WebsiteCinemaShowcase({
  scrollContainerRef,
}: {
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [manualAnnouncement, setManualAnnouncement] = useState("");

  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const showElRef = useRef<HTMLDivElement | null>(null);
  const devElRef = useRef<HTMLDivElement | null>(null);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const shotCodeRef = useRef<HTMLElement | null>(null);
  const shotNameRef = useRef<HTMLSpanElement | null>(null);

  const shotIdxRef = useRef(0);
  const lastScaleRef = useRef(-1);
  const isFocusedRef = useRef(false);
  const inViewRef = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const applyShotVisuals = useCallback((nextIdx: number) => {
    const idx =
      ((nextIdx % WEBSITE_SHOTS.length) + WEBSITE_SHOTS.length) %
      WEBSITE_SHOTS.length;
    shotIdxRef.current = idx;
    const shot = WEBSITE_SHOTS[idx];

    if (showElRef.current) {
      showElRef.current.style.backgroundColor = shot.backdrop;
      showElRef.current.setAttribute(
        "aria-label",
        `Y360 Website showcase — Shot ${shot.code} ${shot.label}: ${shot.alt}. Click or press Enter for next shot.`,
      );
    }
    if (shotCodeRef.current) {
      shotCodeRef.current.textContent = shot.code;
    }
    if (shotNameRef.current) {
      shotNameRef.current.textContent = shot.label;
    }
    for (let i = 0; i < WEBSITE_SHOTS.length; i += 1) {
      const img = imgRefs.current[i];
      if (img) {
        img.style.opacity = i === idx ? "1" : "0";
      }
    }
  }, []);

  // Scroll entrance scale (0.9 -> 1.0) reading non-transformed wrapper with dirty check
  useCaseScrollFrame(
    stageWrapRef,
    scrollContainerRef,
    () => {
      const wrapEl = stageWrapRef.current;
      const showEl = showElRef.current;
      if (!wrapEl || !showEl) return;
      const scroller = scrollContainerRef?.current ?? null;
      const containerTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const vh = scroller ? scroller.clientHeight : window.innerHeight;
      if (vh <= 0) return;

      const rectTop = wrapEl.getBoundingClientRect().top - containerTop;
      const t = clamp01((vh - rectTop) / (vh * 0.8));
      const eased = 1 - (1 - t) * (1 - t);
      const scale = 0.9 + 0.1 * eased;

      if (Math.abs(scale - lastScaleRef.current) < 0.0005) return;
      lastScaleRef.current = scale;
      showEl.style.transform = `scale(${scale.toFixed(4)})`;
    },
    !reducedMotion,
  );

  // Continuous 5-shot 3D GSAP cinema timeline + IntersectionObserver play/pause
  useEffect(() => {
    const showEl = showElRef.current;
    const devEl = devElRef.current;
    if (!showEl || !devEl) return;

    applyShotVisuals(shotIdxRef.current);

    if (reducedMotion) {
      lastScaleRef.current = -1;
      showEl.style.transform = "";
      gsap.set(devEl, {
        rotationX: 0,
        rotationY: 0,
        rotationZ: 0,
        xPercent: 0,
        yPercent: 0,
        scale: 0.96,
      });
      imgRefs.current.forEach((img) => {
        if (img) {
          gsap.set(img, { clearProps: "transform" });
        }
      });
      return;
    }

    const tl = gsap.timeline({
      repeat: -1,
      paused: true,
      onUpdate: () => {
        const idx = resolveWebsiteShotAtTime(tl.time());
        if (idx !== shotIdxRef.current) {
          applyShotVisuals(idx);
        }
      },
    });

    for (let i = 0; i < WEBSITE_SHOTS.length; i += 1) {
      const shot = WEBSITE_SHOTS[i];
      const offset = WEBSITE_SHOT_OFFSETS[i];

      tl.fromTo(
        devEl,
        {
          rotationX: shot.from.rotationX,
          rotationY: shot.from.rotationY,
          rotationZ: shot.from.rotationZ,
          scale: shot.from.scale,
          xPercent: shot.from.xPercent,
          yPercent: shot.from.yPercent,
        },
        {
          rotationX: shot.to.rotationX,
          rotationY: shot.to.rotationY,
          rotationZ: shot.to.rotationZ,
          scale: shot.to.scale,
          xPercent: shot.to.xPercent,
          yPercent: shot.to.yPercent,
          duration: shot.duration,
          ease: "none",
          immediateRender: i === 0,
        },
        offset,
      );

      const img = imgRefs.current[i];
      if (img) {
        tl.fromTo(
          img,
          { scale: 1.03, yPercent: 0 },
          {
            scale: 1.03,
            yPercent: -3,
            duration: shot.duration,
            ease: "none",
            immediateRender: i === 0,
          },
          offset,
        );
      }
    }

    const startOffset = WEBSITE_SHOT_OFFSETS[shotIdxRef.current] ?? 0;
    tl.seek(startOffset + 0.001);
    tlRef.current = tl;

    if (typeof IntersectionObserver === "undefined") {
      inViewRef.current = true;
      tl.play();
      return () => {
        tl.kill();
        tlRef.current = null;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        inViewRef.current = visible;
        if (visible && !isFocusedRef.current) {
          tl.play();
        } else {
          tl.pause();
        }
      },
      {
        root: scrollContainerRef?.current ?? null,
        threshold: 0.12,
      },
    );

    observer.observe(showEl);

    return () => {
      observer.disconnect();
      tl.kill();
      tlRef.current = null;
    };
  }, [applyShotVisuals, reducedMotion, scrollContainerRef]);

  const stepShot = useCallback(
    (delta: 1 | -1) => {
      if (soundEngine.isEnabled()) {
        soundEngine.playClick();
      }
      const nextIdx =
        (shotIdxRef.current + delta + WEBSITE_SHOTS.length) %
        WEBSITE_SHOTS.length;
      applyShotVisuals(nextIdx);
      const nextShot = WEBSITE_SHOTS[nextIdx];
      setManualAnnouncement(
        `Shot ${nextShot.code} ${nextShot.label} — ${nextShot.alt}`,
      );

      const tl = tlRef.current;
      if (tl && !reducedMotion) {
        tl.seek(WEBSITE_SHOT_OFFSETS[nextIdx] + 0.02);
        if (inViewRef.current && !isFocusedRef.current) {
          tl.play();
        }
      }
    },
    [applyShotVisuals, reducedMotion],
  );

  const handleClick = useCallback(() => {
    stepShot(1);
  }, [stepShot]);

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
      e.preventDefault();
      stepShot(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepShot(-1);
    }
  };

  const initialShot = WEBSITE_SHOTS[0];

  return (
    <section
      aria-label="FIG. 03.1 Website"
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-5 sm:gap-7 sm:px-11"
    >
      <Y360FigureHeader
        fig="FIG. 03.1"
        title="Website"
        contained={false}
        scrollContainerRef={scrollContainerRef}
        meta={
          <>
            <b>05</b> moments &nbsp;/&nbsp; click or tap for the next shot
          </>
        }
      />

      <span className="sr-only" role="status" aria-live="polite">
        {manualAnnouncement}
      </span>

      <div ref={stageWrapRef} className="w-full">
        <div
          ref={showElRef}
          role="button"
          tabIndex={0}
          data-cursor="Next shot"
          aria-label={`Y360 Website showcase — Shot ${initialShot.code} ${initialShot.label}: ${initialShot.alt}. Click or press Enter for next shot.`}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          onFocus={(e) => {
            if (e.currentTarget.matches(":focus-visible")) {
              isFocusedRef.current = true;
              tlRef.current?.pause();
            }
          }}
          onBlur={() => {
            isFocusedRef.current = false;
            if (inViewRef.current && !reducedMotion) {
              tlRef.current?.play();
            }
          }}
          className="er-show fb-show"
        >
        <div className="ers-cam">
          <div ref={devElRef} className="ers-dev">
            <div className="ers-screen">
              {WEBSITE_SHOTS.map((shot, idx) => (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  key={shot.src}
                  ref={(el) => {
                    imgRefs.current[idx] = el;
                  }}
                  src={shot.src}
                  alt={shot.alt}
                  width={1440}
                  height={900}
                  loading={idx === 0 ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                  style={{ opacity: idx === 0 ? 1 : 0 }}
                  className="ers-img"
                />
              ))}
            </div>
          </div>
        </div>

        <p className="ers-tag" aria-hidden="true">
          <b ref={shotCodeRef}>{initialShot.code}</b>{" "}
          <span ref={shotNameRef}>{initialShot.label}</span>
        </p>
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   FIG. 03.2 — The CME Turntable (.fb-tt, 260svh Full-Bleed Sticky Deck)
   ===================================================================== */

function Y360TurntableShowcase({
  scrollContainerRef,
}: {
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isArmOn, setIsArmOn] = useState(false);
  const [isHeld, setIsHeld] = useState(false);
  const [rpm, setRpm] = useState<33 | 45>(33);

  const ttRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const recRef = useRef<HTMLDivElement | null>(null);
  const discRef = useRef<HTMLDivElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);

  const isPlayingRef = useRef(false);
  const isArmOnRef = useRef(false);
  const rpmRef = useRef<33 | 45>(33);
  const autoStartedRef = useRef(false);
  const userToggledRef = useRef(false);
  const preloadedRef = useRef(false);
  const dropReadyRef = useRef(false);

  const physRef = useRef({
    angle: 0,
    vel: 0,
    lastZ: -1,
    isHeld: false,
    pointerId: null as number | null,
    prevPtrAngle: 0,
    lastMoveTime: 0,
    lastTickTime: 0,
  });

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    isArmOnRef.current = isArmOn;
  }, [isArmOn]);

  useEffect(() => {
    rpmRef.current = rpm;
  }, [rpm]);

  const scrollSpanRef = useRef(1);

  // Dynamic responsive stage scale + cached scroll span matching sticky container dimensions
  useEffect(() => {
    const ttEl = ttRef.current;
    const stickyEl = stickyRef.current;
    const stageEl = stageRef.current;
    if (!ttEl || !stickyEl || !stageEl) return;

    const updateMetrics = () => {
      const stickyW = stickyEl.clientWidth;
      const stickyH = stickyEl.clientHeight;
      if (stickyW > 0 && stickyH > 0) {
        const scale = Math.min(1, stickyW / 1000, stickyH / 1050);
        stageEl.style.transform = `scale(${scale.toFixed(4)})`;
      }
      scrollSpanRef.current = Math.max(
        1,
        ttEl.offsetHeight - stickyEl.clientHeight,
      );
      physRef.current.lastZ = -1;
    };

    updateMetrics();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateMetrics);
      observer.observe(stickyEl);
      observer.observe(ttEl);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateMetrics);
    return () => window.removeEventListener("resize", updateMetrics);
  }, []);

  // Lazily preload all 9 CME turntable covers once deck enters viewport
  useEffect(() => {
    const ttEl = ttRef.current;
    if (!ttEl || preloadedRef.current) return;

    const preloadCovers = () => {
      if (preloadedRef.current) return;
      preloadedRef.current = true;
      Y360_CME_MODULES.forEach((mod) => {
        const img = new window.Image();
        img.src = mod.cover;
      });
    };

    if (typeof IntersectionObserver === "undefined") {
      preloadCovers();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          preloadCovers();
          observer.disconnect();
        }
      },
      { root: scrollContainerRef?.current ?? null, threshold: 0.05 },
    );
    observer.observe(ttEl);
    return () => observer.disconnect();
  }, [scrollContainerRef]);

  // Sync static seated state when prefers-reduced-motion toggles
  useEffect(() => {
    const ttEl = ttRef.current;
    const recEl = recRef.current;
    const copyEl = copyRef.current;
    physRef.current.lastZ = -1;

    if (reducedMotion) {
      dropReadyRef.current = true;
      physRef.current.vel = 0;
      ttEl?.classList.add("is-seated");
      if (recEl) {
        recEl.style.transform = "translateZ(0.0px) rotateX(0.00deg)";
      }
      if (copyEl) {
        copyEl.style.opacity = "1";
        copyEl.style.transform = "translateY(0.0px)";
        copyEl.style.visibility = "visible";
        copyEl.style.pointerEvents = "auto";
      }
    } else {
      ttEl?.classList.remove("is-seated");
    }
  }, [reducedMotion]);

  // Scroll drop-in (0 -> 50%), copy fade-in (50% -> 65%), and platter spin physics
  useCaseScrollFrame(
    ttRef,
    scrollContainerRef,
    ({ dt }) => {
      const ttEl = ttRef.current;
      const recEl = recRef.current;
      const discEl = discRef.current;
      const copyEl = copyRef.current;
      if (!ttEl || !recEl || !discEl || !copyEl) return;

      const phys = physRef.current;
      const scroller = scrollContainerRef?.current ?? null;
      const containerTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const z = clamp01(
        (containerTop - ttEl.getBoundingClientRect().top) /
          scrollSpanRef.current,
      );

      const dropProgress = clamp01(z / 0.5);
      const seated = dropProgress >= 1;
      if (seated !== dropReadyRef.current) {
        dropReadyRef.current = seated;
        ttEl.classList.toggle("is-seated", seated);
      }

      if (Math.abs(z - phys.lastZ) > 0.0005) {
        phys.lastZ = z;
        const easedDrop = 1 - Math.pow(1 - dropProgress, 3);
        recEl.style.transform = `translateZ(${((1 - easedDrop) * 420).toFixed(1)}px) rotateX(${((1 - easedDrop) * -30).toFixed(2)}deg)`;

        const copyProgress = clamp01((z - 0.5) / 0.15);
        copyEl.style.opacity = copyProgress.toFixed(3);
        copyEl.style.transform = `translateY(${((1 - copyProgress) * 24).toFixed(1)}px)`;
        copyEl.style.visibility = copyProgress > 0 ? "visible" : "hidden";
        copyEl.style.pointerEvents = copyProgress > 0.05 ? "auto" : "none";
      }

      if (seated && !autoStartedRef.current && !userToggledRef.current) {
        autoStartedRef.current = true;
        isPlayingRef.current = true;
        isArmOnRef.current = true;
        setIsPlaying(true);
        setIsArmOn(true);
      }

      if (!phys.isHeld && dt > 0) {
        const targetVel = isArmOnRef.current
          ? (rpmRef.current / 60) * 360 * 0.45
          : 0;
        phys.vel +=
          (targetVel - phys.vel) * (1 - Math.pow(1 - 0.035, dt * 60));

        if (Math.abs(phys.vel) < 0.01 && targetVel === 0) {
          phys.vel = 0;
          return;
        }

        if (Math.abs(phys.vel) >= 0.01) {
          phys.angle = (phys.angle + phys.vel * dt) % 360;
          discEl.style.transform = `rotate(${phys.angle.toFixed(2)}deg)`;
        }
      }
    },
    !reducedMotion,
  );

  const handleTogglePlay = useCallback(() => {
    if (soundEngine.isEnabled()) {
      soundEngine.playClick();
    }
    userToggledRef.current = true;
    const next = !isPlayingRef.current;
    isPlayingRef.current = next;
    isArmOnRef.current = next;
    setIsPlaying(next);
    setIsArmOn(next);
  }, []);

  const handleStepModule = useCallback((delta: 1 | -1) => {
    if (soundEngine.isEnabled()) {
      soundEngine.playClick();
    }
    setActiveIdx(
      (prev) =>
        (prev + delta + Y360_CME_MODULES.length) % Y360_CME_MODULES.length,
    );
  }, []);

  const handleSelectSpeed = useCallback((nextRpm: 33 | 45) => {
    if (soundEngine.isEnabled()) {
      soundEngine.playClick();
    }
    rpmRef.current = nextRpm;
    setRpm(nextRpm);
  }, []);

  const computePointerAngleDeg = (
    e: ReactPointerEvent<HTMLDivElement>,
    fallbackEl: HTMLDivElement,
  ): number => {
    const targetEl = recRef.current ?? fallbackEl;
    const rect = targetEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const aspect = rect.width / Math.max(1, rect.height);
    return (
      (Math.atan2((e.clientY - cy) * aspect, e.clientX - cx) * 180) / Math.PI
    );
  };

  const handleDiscPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!dropReadyRef.current) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const discEl = discRef.current;
      if (!discEl) return;

      e.preventDefault();
      try {
        discEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore pointer capture errors on synthetic events
      }

      const phys = physRef.current;
      phys.isHeld = true;
      phys.pointerId = e.pointerId;
      phys.prevPtrAngle = computePointerAngleDeg(e, discEl);
      phys.lastMoveTime = performance.now();
      phys.vel = 0;
      setIsHeld(true);
    },
    [],
  );

  const handleDiscPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const phys = physRef.current;
      if (!phys.isHeld || phys.pointerId !== e.pointerId) return;
      const discEl = discRef.current;
      if (!discEl) return;

      const curAngle = computePointerAngleDeg(e, discEl);
      const delta = wrapAngleDeltaDeg(curAngle - phys.prevPtrAngle);
      phys.prevPtrAngle = curAngle;
      phys.angle = (phys.angle + delta) % 360;
      discEl.style.transform = `rotate(${phys.angle.toFixed(2)}deg)`;

      const now = performance.now();
      const elapsedSec = Math.max(8, now - phys.lastMoveTime) / 1000;
      phys.lastMoveTime = now;

      const degPerSec = Math.abs(delta) / elapsedSec;
      phys.vel = clamp((delta / elapsedSec) * 0.35, -360, 360);

      if (
        degPerSec > 60 &&
        now - phys.lastTickTime > 70 &&
        soundEngine.isEnabled()
      ) {
        phys.lastTickTime = now;
        soundEngine.playKey();
      }
    },
    [],
  );

  const releaseDisc = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const phys = physRef.current;
    if (!phys.isHeld || phys.pointerId !== e.pointerId) return;

    if (performance.now() - phys.lastMoveTime > 80) {
      phys.vel = 0;
    }

    phys.isHeld = false;
    phys.pointerId = null;

    const discEl = discRef.current;
    if (discEl && discEl.hasPointerCapture(e.pointerId)) {
      try {
        discEl.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors if pointer was already lost
      }
    }

    setIsHeld(false);
  }, []);

  const activeCourse = Y360_CME_MODULES[activeIdx] ?? Y360_CME_MODULES[0];

  return (
    <section
      aria-label="FIG. 03.2 The CME deck"
      className="flex w-full flex-col gap-5 sm:gap-7"
    >
      <Y360FigureHeader
        fig="FIG. 03.2"
        title="The CME deck"
        scrollContainerRef={scrollContainerRef}
        meta={
          <>
            <b>09</b> modules &nbsp;/&nbsp; play one, drag the record
          </>
        }
      />

      <div
        ref={ttRef}
        className={`fb-tt${reducedMotion ? " is-still" : ""}${isPlaying ? " is-playing" : ""}${isArmOn ? " is-on" : ""}${isHeld ? " is-held" : ""}`}
        role="group"
        aria-label="Interactive 3D Y360 CME deck: the record drops onto the deck as you scroll. Play, pause, skip through nine Y360 courses, switch speed between 1x and 1.5x, and drag the disc to scrub"
      >
        <div ref={stickyRef} className="ftt-sticky">
          <div ref={stageRef} className="ftt-stage">
            <i className="ftt-shadow" aria-hidden="true" />
            <div className="ftt-deck">
              <div className="ftt-top">
                <i className="ftt-glare" aria-hidden="true" />
                <i className="ftt-front" aria-hidden="true" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="ftt-logo"
                  src="/work/y360/y360-logo.png"
                  alt=""
                  draggable={false}
                />
                <i className="ftt-strobe" aria-hidden="true" />
                <i className="ftt-platter" aria-hidden="true" />

                <div ref={recRef} className="ftt-rec">
                  <div
                    ref={discRef}
                    className="ftt-disc"
                    data-cursor="Drag"
                    onPointerDown={handleDiscPointerDown}
                    onPointerMove={handleDiscPointerMove}
                    onPointerUp={releaseDisc}
                    onPointerCancel={releaseDisc}
                    onLostPointerCapture={releaseDisc}
                  >
                    <span className="ftt-lblw">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className="ftt-lbl"
                        src={activeCourse.cover}
                        width={480}
                        height={480}
                        alt=""
                        draggable={false}
                      />
                    </span>
                    <i className="ftt-pin" aria-hidden="true" />
                  </div>
                  <i className="ftt-sheen" aria-hidden="true" />
                </div>

                <i className="ftt-pivot" aria-hidden="true" />
                <i className="ftt-ball" aria-hidden="true" />
                <i className="ftt-rest" aria-hidden="true" />
                <div className="ftt-arm" aria-hidden="true">
                  <i className="ftt-cw" />
                  <i className="ftt-rod" />
                  <i className="ftt-head" />
                </div>
              </div>
            </div>
          </div>

          <div ref={copyRef} className="ftt-copy">
            <span className="ftt-k">
              {isPlaying ? "Playing CME" : "CME Module"} &middot;{" "}
              <b className="ftt-n">{String(activeIdx + 1).padStart(2, "0")}</b>{" "}
              / 09
            </span>
            <span className="ftt-title" aria-live="polite">
              {activeCourse.title}
            </span>

            <div className="ftt-ctl">
              <button
                type="button"
                className="ftt-b ftt-prev"
                aria-label="Previous module"
                onClick={() => handleStepModule(-1)}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M3 3h2v10H3V3zm10 0L6.5 8 13 13V3z" />
                </svg>
              </button>

              <button
                type="button"
                className="ftt-b ftt-pp"
                aria-label={isPlaying ? "Pause module" : "Play module"}
                aria-pressed={isPlaying}
                onClick={handleTogglePlay}
              >
                <span className="ftt-ic-play" aria-hidden="true" />
                <span className="ftt-ic-pause" aria-hidden="true">
                  <i />
                  <i />
                </span>
              </button>

              <button
                type="button"
                className="ftt-b ftt-next"
                aria-label="Next module"
                onClick={() => handleStepModule(1)}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M11 3h2v10h-2V3zM3 3l6.5 5L3 13V3z" />
                </svg>
              </button>

              <span className="ftt-sp" role="group" aria-label="Playback speed">
                <button
                  type="button"
                  aria-label="33 RPM (1x speed)"
                  aria-pressed={rpm === 33}
                  className={rpm === 33 ? "is-on" : undefined}
                  onClick={() => handleSelectSpeed(33)}
                >
                  1&times;
                </button>
                <button
                  type="button"
                  aria-label="45 RPM (1.5x speed)"
                  aria-pressed={rpm === 45}
                  className={rpm === 45 ? "is-on" : undefined}
                  onClick={() => handleSelectSpeed(45)}
                >
                  1.5&times;
                </button>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   FIG. 03.3 — Galería 3D Spherical Dome (.fg-gal)
   ===================================================================== */

function Y360DomeGalleryShowcase({
  scrollContainerRef,
}: {
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const isLite = useIsLiteDome();
  const liteScale = isLite ? LITE_DOME_SCALE : 1;

  const tiles = useMemo(
    () => buildDomeTiles(Y360_GALLERY_ITEMS.length, liteScale),
    [liteScale],
  );

  const [isDrag, setIsDrag] = useState(false);
  const [focusItem, setFocusItem] = useState<Y360GalleryItem | null>(null);
  const [displayItem, setDisplayItem] = useState<Y360GalleryItem>(
    Y360_GALLERY_ITEMS[0],
  );

  const galRef = useRef<HTMLDivElement | null>(null);
  const domeRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tilesRef = useRef(tiles);
  const isLiteRef = useRef(isLite);
  const liteScaleRef = useRef(liteScale);
  const focusOpenRef = useRef(false);

  const domeStateRef = useRef({
    yaw: 0,
    pitch: 0,
    vy: 0,
    vp: 0,
    mx: 0,
    my: 0,
    targetMx: 0,
    targetMy: 0,
    lastRenderedYaw: Number.NaN,
    lastRenderedPitch: Number.NaN,
    lastCullYaw: Number.NaN,
    isPointerActive: false,
    isDragging: false,
    pointerId: null as number | null,
    pointerType: "mouse",
    touchAxis: "pending" as "pending" | "horizontal" | "vertical",
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastMoveTime: 0,
    totalDist: 0,
    downAssetIdx: null as number | null,
  });

  useEffect(() => {
    tilesRef.current = tiles;
    isLiteRef.current = isLite;
    liteScaleRef.current = liteScale;
    domeStateRef.current.lastCullYaw = Number.NaN;

    // Reset display when exiting lite culling mode so all tiles reappear on desktop
    if (!isLite) {
      tileRefs.current.forEach((el) => {
        if (el) el.style.display = "";
      });
    }
  }, [tiles, isLite, liteScale]);

  useEffect(() => {
    focusOpenRef.current = focusItem !== null;
  }, [focusItem]);

  const applyDomeTransformAndCulling = useCallback(
    (force = false) => {
      const domeEl = domeRef.current;
      const galEl = galRef.current;
      if (!domeEl || !galEl) return;

      const state = domeStateRef.current;
      const visualYaw = state.yaw + state.mx;
      const visualPitch = clamp(state.pitch + state.my, -44, 44);

      if (
        force ||
        Number.isNaN(state.lastRenderedYaw) ||
        Math.abs(visualYaw - state.lastRenderedYaw) > 0.005 ||
        Math.abs(visualPitch - state.lastRenderedPitch) > 0.005
      ) {
        state.lastRenderedYaw = visualYaw;
        state.lastRenderedPitch = visualPitch;
        const forwardZ = 900 * liteScaleRef.current;
        domeEl.style.transform = `translateZ(${forwardZ.toFixed(1)}px) rotateX(${visualPitch.toFixed(2)}deg) rotateY(${visualYaw.toFixed(2)}deg)`;
      }

      if (
        isLiteRef.current &&
        (force ||
          Number.isNaN(state.lastCullYaw) ||
          Math.abs(visualYaw - state.lastCullYaw) > 0.25)
      ) {
        state.lastCullYaw = visualYaw;
        const galW = galEl.clientWidth || 375;
        const fovHalfDeg =
          (Math.atan(galW / 2 / (1000 * liteScaleRef.current)) * 180) /
            Math.PI +
          22;
        const activeTiles = tilesRef.current;
        for (let i = 0; i < activeTiles.length; i += 1) {
          const tileEl = tileRefs.current[i];
          if (!tileEl) continue;
          const tile = activeTiles[i];
          const visible = isDomeTileVisible(
            tile.yawDeg,
            tile.pitchDeg,
            visualYaw,
            fovHalfDeg,
          );
          tileEl.style.display = visible ? "" : "none";
        }
      }
    },
    [],
  );

  // Set deterministic initial centered pose (and re-apply if reducedMotion / isLite changes)
  useEffect(() => {
    if (reducedMotion) {
      domeStateRef.current.vy = 0;
      domeStateRef.current.vp = 0;
      domeStateRef.current.mx = 0;
      domeStateRef.current.my = 0;
      domeStateRef.current.targetMx = 0;
      domeStateRef.current.targetMy = 0;
    }
    applyDomeTransformAndCulling(true);
  }, [reducedMotion, isLite, applyDomeTransformAndCulling]);

  // Move focus into lightbox & intercept Escape/Tab cleanly while .fg-focus is open
  useEffect(() => {
    if (!focusItem) return;
    const focusRaf = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onCaptureKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        if (soundEngine.isEnabled()) {
          soundEngine.playClick();
        }
        setFocusItem(null);
        galRef.current?.focus();
      } else if (e.key === "Tab") {
        e.preventDefault();
        closeBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onCaptureKeyDown, true);
    return () => {
      window.cancelAnimationFrame(focusRaf);
      window.removeEventListener("keydown", onCaptureKeyDown, true);
    };
  }, [focusItem]);

  // Smooth 60fps inertia, gentle idle drift, mouse parallax, and lite culling
  useCaseScrollFrame(
    galRef,
    scrollContainerRef,
    ({ dt }) => {
      const state = domeStateRef.current;
      const frameScale = dt > 0 ? dt * 60 : 0;

      if (!state.isDragging && !focusOpenRef.current && frameScale > 0) {
        state.vy *= Math.pow(0.95, frameScale);
        state.vp *= Math.pow(0.92, frameScale);

        if (Math.abs(state.vy) < 0.02) {
          state.vy = 0;
          state.yaw += 0.03 * frameScale;
        } else {
          state.yaw += state.vy * frameScale;
        }

        if (Math.abs(state.vp) < 0.005) {
          state.vp = 0;
        } else {
          state.pitch = clamp(state.pitch + state.vp * frameScale, -40, 40);
        }
      }

      if (!isLiteRef.current && frameScale > 0) {
        const follow = 1 - Math.pow(1 - 0.08, frameScale);
        state.mx += (state.targetMx - state.mx) * follow;
        state.my += (state.targetMy - state.my) * follow;
      }

      applyDomeTransformAndCulling(false);
    },
    !reducedMotion,
  );

  const openLightbox = useCallback((assetIdx: number) => {
    const item = Y360_GALLERY_ITEMS[assetIdx];
    if (!item) return;
    if (soundEngine.isEnabled()) {
      soundEngine.playClick();
    }
    setDisplayItem(item);
    setFocusItem(item);
  }, []);

  const handleCloseFocus = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();
      if (!focusOpenRef.current) return;
      if (soundEngine.isEnabled()) {
        soundEngine.playClick();
      }
      setFocusItem(null);
      galRef.current?.focus();
    },
    [],
  );

  const handlePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (focusOpenRef.current) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;

      const galEl = galRef.current;
      if (!galEl) return;

      const tileNode = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        ".fg-t",
      );
      const rawIdx = tileNode?.dataset.assetIdx;
      const parsedIdx = rawIdx !== undefined ? Number.parseInt(rawIdx, 10) : -1;

      const state = domeStateRef.current;
      state.isPointerActive = true;
      state.isDragging = false;
      state.pointerId = e.pointerId;
      state.pointerType = e.pointerType;
      state.touchAxis = e.pointerType === "mouse" ? "horizontal" : "pending";
      state.startX = e.clientX;
      state.startY = e.clientY;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      state.totalDist = 0;
      state.downAssetIdx =
        Number.isFinite(parsedIdx) &&
        parsedIdx >= 0 &&
        parsedIdx < Y360_GALLERY_ITEMS.length
          ? parsedIdx
          : null;

      if (e.pointerType === "mouse") {
        state.vy = 0;
        state.vp = 0;
        try {
          galEl.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture errors
        }
      }
    },
    [],
  );

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const galEl = galRef.current;
      if (!galEl) return;
      const state = domeStateRef.current;

      // Passive desktop mouse parallax when not actively dragging
      if (
        !state.isPointerActive &&
        e.pointerType === "mouse" &&
        !isLiteRef.current &&
        !reducedMotion &&
        !focusOpenRef.current
      ) {
        const rect = galEl.getBoundingClientRect();
        const normX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const normY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
        state.targetMx = clamp(normX, -1, 1) * 7;
        state.targetMy = clamp(normY, -1, 1) * 5;
        return;
      }

      if (!state.isPointerActive || state.pointerId !== e.pointerId) return;

      const dx = e.clientX - state.lastX;
      const dy = e.clientY - state.lastY;
      const totalDx = Math.abs(e.clientX - state.startX);
      const totalDy = Math.abs(e.clientY - state.startY);
      state.totalDist = Math.hypot(totalDx, totalDy);

      // On touch, yield to vertical page scrolling if gesture is predominantly vertical
      if (state.touchAxis === "pending") {
        if (totalDx < 5 && totalDy < 5) return;
        if (totalDy > totalDx) {
          state.touchAxis = "vertical";
          state.isPointerActive = false;
          state.pointerId = null;
          state.isDragging = false;
          setIsDrag(false);
          return;
        }
        state.touchAxis = "horizontal";
        state.vy = 0;
        state.vp = 0;
        try {
          galEl.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture errors on touch
        }
      }

      state.lastX = e.clientX;
      state.lastY = e.clientY;
      state.lastMoveTime = performance.now();

      if (!state.isDragging && state.totalDist >= 6) {
        state.isDragging = true;
        setIsDrag(true);
      }

      if (state.isDragging) {
        const yawStep = -dx * (state.pointerType === "touch" ? 0.22 : 0.18);
        state.yaw += yawStep;
        state.vy = yawStep;

        if (state.pointerType === "mouse") {
          const pitchStep = dy * 0.14;
          state.pitch = clamp(state.pitch + pitchStep, -40, 40);
          state.vp = pitchStep;
        }

        if (reducedMotion) {
          applyDomeTransformAndCulling(false);
        }
      }
    },
    [applyDomeTransformAndCulling, reducedMotion],
  );

  const finishPointerInteraction = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>, allowClickOpen: boolean) => {
      const state = domeStateRef.current;
      if (!state.isPointerActive || state.pointerId !== e.pointerId) return;

      const wasClick = allowClickOpen && state.totalDist < 6;
      const clickedIdx = state.downAssetIdx;

      if (performance.now() - state.lastMoveTime > 80) {
        state.vy = 0;
        state.vp = 0;
      }

      state.isPointerActive = false;
      state.isDragging = false;
      state.pointerId = null;
      state.downAssetIdx = null;
      setIsDrag(false);

      const galEl = galRef.current;
      if (galEl && galEl.hasPointerCapture(e.pointerId)) {
        try {
          galEl.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore pointer release errors
        }
      }

      if (wasClick && clickedIdx !== null && !focusOpenRef.current) {
        openLightbox(clickedIdx);
      }
    },
    [openLightbox],
  );

  const handlePointerLeave = useCallback(() => {
    domeStateRef.current.targetMx = 0;
    domeStateRef.current.targetMy = 0;
  }, []);

  const handleKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>) => {
      if (focusOpenRef.current) {
        if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          if (soundEngine.isEnabled()) {
            soundEngine.playClick();
          }
          setFocusItem(null);
        }
        return;
      }

      const state = domeStateRef.current;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (reducedMotion) {
          state.yaw -= 12;
          applyDomeTransformAndCulling(false);
        } else {
          state.vy -= 1.8;
        }
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (reducedMotion) {
          state.yaw += 12;
          applyDomeTransformAndCulling(false);
        } else {
          state.vy += 1.8;
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (reducedMotion) {
          state.pitch = clamp(state.pitch + 8, -40, 40);
          applyDomeTransformAndCulling(false);
        } else {
          state.vp += 1.2;
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (reducedMotion) {
          state.pitch = clamp(state.pitch - 8, -40, 40);
          applyDomeTransformAndCulling(false);
        } else {
          state.vp -= 1.2;
        }
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        // Open the tile closest to the front-center of the dome
        const visualYaw = state.yaw + state.mx;
        const visualPitch = state.pitch + state.my;
        let bestIdx = 0;
        let bestScore = Number.POSITIVE_INFINITY;
        for (const tile of tilesRef.current) {
          const dyaw = Math.abs(wrapAngleDeltaDeg(tile.yawDeg + visualYaw));
          const dpitch = Math.abs(tile.pitchDeg - visualPitch);
          const score = dyaw + dpitch;
          if (score < bestScore) {
            bestScore = score;
            bestIdx = tile.assetIdx;
          }
        }
        openLightbox(bestIdx);
      }
    },
    [applyDomeTransformAndCulling, openLightbox, reducedMotion],
  );

  return (
    <section
      aria-label="FIG. 03.3 Visual archive"
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-5 sm:gap-7 sm:px-11"
    >
      <Y360FigureHeader
        fig="FIG. 03.3"
        title="Visual archive"
        contained={false}
        scrollContainerRef={scrollContainerRef}
        meta={
          <>
            <b>16</b> courses &amp; app views &nbsp;/&nbsp; drag it, click or
            tap a tile
          </>
        }
      />

      <div
        ref={galRef}
        style={
          isLite ? { ["--k" as string]: String(LITE_DOME_SCALE) } : undefined
        }
        className={`fg-gal${isDrag ? " is-drag" : ""}${isLite ? " is-lite" : ""}${focusItem ? " is-focus" : ""}`}
        data-cursor="Drag"
        role="group"
        tabIndex={0}
        aria-label="Interactive 3D dome gallery of Y360 courses, broadcasts, and mobile screens. Drag or use arrow keys to rotate, click or tap a tile to inspect"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishPointerInteraction(e, true)}
        onPointerCancel={(e) => finishPointerInteraction(e, false)}
        onLostPointerCapture={(e) => finishPointerInteraction(e, false)}
        onPointerLeave={handlePointerLeave}
        onKeyDown={handleKeyDown}
      >
        <div className="fg-cam" aria-hidden="true">
          <div ref={domeRef} className="fg-dome">
            {tiles.map((tile, idx) => {
              const item = Y360_GALLERY_ITEMS[tile.assetIdx];
              return (
                <div
                  key={tile.id}
                  ref={(el) => {
                    tileRefs.current[idx] = el;
                  }}
                  className="fg-t"
                  data-asset-idx={tile.assetIdx}
                  style={{
                    transform: `rotateY(${tile.yawDeg}deg) rotateX(${-tile.pitchDeg}deg) translateZ(${tile.zPx}px)`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={item.title}
                    width={480}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <span className="fg-k v3-mono" aria-hidden="true">
          Y360 Galer&iacute;a
        </span>

        <div
          className="fg-focus"
          role="dialog"
          aria-modal="true"
          aria-label={`Inspecting ${displayItem.title}. Click or press Escape to close`}
          aria-hidden={!focusItem}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={handleCloseFocus}
        >
          <button
            ref={closeBtnRef}
            type="button"
            tabIndex={focusItem ? 0 : -1}
            className="fg-focus-close"
            aria-label="Close image preview"
            onClick={(e) => {
              e.stopPropagation();
              if (!focusOpenRef.current) return;
              if (soundEngine.isEnabled()) {
                soundEngine.playClick();
              }
              setFocusItem(null);
              galRef.current?.focus();
            }}
          >
            Close [Esc]
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={displayItem.src}
            alt={displayItem.title}
            width={480}
            height={600}
            decoding="async"
            draggable={false}
          />
          <span className="fg-focus-cap v3-mono">{displayItem.title}</span>
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   Public Export — ShowcaseY360 (#case-fabio 1:1 parity)
   ===================================================================== */

export const ShowcaseY360 = memo(function ShowcaseY360({
  study,
  scrollContainerRef,
}: ShowcaseY360Props) {
  return (
    <div className="flex w-full flex-col gap-20 sm:gap-28 lg:gap-36">
      {/* 1. The goal (.cd-block, col 3 / span 6) */}
      <Y360NarrativeBlock
        eyebrow="The goal"
        text={study.goal}
        accent={study.accent}
      />

      {/* 2. FIG. 03.1 — Website 3D Cinema Stage (.er-show.fb-show) */}
      <Y360WebsiteCinemaShowcase scrollContainerRef={scrollContainerRef} />

      {/* 3. The challenge (.cd-block, shifted right: col 6 / span 6) */}
      <Y360NarrativeBlock
        eyebrow="The challenge"
        text={study.challenge}
        accent={study.accent}
        shifted
      />

      {/* 4. FIG. 03.2 — The CME Turntable (.fb-tt, 260svh full-bleed sticky deck) */}
      <Y360TurntableShowcase scrollContainerRef={scrollContainerRef} />

      {/* 5. FIG. 03.3 — Galería 3D Spherical Dome (.fg-gal) */}
      <Y360DomeGalleryShowcase scrollContainerRef={scrollContainerRef} />

      {/* 6. The result (.cd-block, col 3 / span 6) */}
      <Y360NarrativeBlock
        eyebrow="The result"
        text={study.result}
        accent={study.accent}
      />
    </div>
  );
});

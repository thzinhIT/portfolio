"use client";

import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import type { CaseStudy } from "@/app/version-2/data/v2-portfolio";
import { usePrefersReducedMotion } from "./case-detail/case-motion-hooks";
import {
  createDwBrandMarkModel,
  DW_STATIC_MARK_PATHS,
  DW_WORDMARK_PATHS,
  DW_WORDMARK_TRANSFORM,
} from "./dw-brand-geometry";

export interface V3WorkReelProps {
  project: CaseStudy;
  hovered: boolean;
  tintColor: string;
  variant?: "card" | "hero";
  diving?: boolean;
}

/**
 * Shared visibility hook so each bespoke showcase reel pauses automatically
 * when scrolled out of view and respects prefers-reduced-motion.
 */
function useInView(ref: React.RefObject<HTMLDivElement | null>) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const raf = window.requestAnimationFrame(() => setInView(true));
      return () => window.cancelAnimationFrame(raf);
    }
    const io = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);

  return inView;
}

/* =====================================================================
   ITEM 02 — Doctor Workspace (mirrors diegogomes.nl Earbuds Restore reel--er)
   14.8s continuous GSAP Brand & System Reel:
   Logo mark -> Construction -> Logo mark flash -> Full Lockup pen draw ->
   4-Col Colour wipe -> Satoshi Typeface wipe -> Seamless Clean Blue loop
   ===================================================================== */
const DW_SWATCHES = [
  { name: "Clinical White", hex: "#F6F4F1", light: true },
  { name: "Night Void", hex: "#040306", light: false },
  { name: "Console Slate", hex: "#0E1525", light: false },
  { name: "Clean Blue", hex: "#2A4FFB", light: false },
] as const;

function DoctorWorkspaceReel({
  hovered,
  variant = "card",
  diving = false,
}: {
  hovered: boolean;
  variant?: "card" | "hero";
  diving?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const camRef = useRef<HTMLDivElement | null>(null);
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<SVGGElement | null>(null);
  const lockupRef = useRef<SVGGElement | null>(null);
  const markRef = useRef<SVGGElement | null>(null);
  const outlineRef = useRef<SVGPathElement | null>(null);
  const anchorsGroupRef = useRef<SVGGElement | null>(null);
  const penRef = useRef<SVGPathElement | null>(null);
  const typeRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const entranceTweenRef = useRef<gsap.core.Tween | null>(null);
  const quickRotYRef = useRef<gsap.QuickToFunc | null>(null);
  const quickRotXRef = useRef<gsap.QuickToFunc | null>(null);

  const inView = useInView(rootRef);
  const reducedMotion = usePrefersReducedMotion();
  const anchors = useMemo(() => createDwBrandMarkModel().anchors, []);

  useEffect(() => {
    const rootEl = rootRef.current;
    const camEl = camRef.current;
    const fieldEl = fieldRef.current;
    const gridEl = gridRef.current;
    const viewEl = viewRef.current;
    const lockupEl = lockupRef.current;
    const markEl = markRef.current;
    const outlineEl = outlineRef.current;
    const anchorsGroupEl = anchorsGroupRef.current;
    const penEl = penRef.current;
    const typeEl = typeRef.current;
    const labelEl = labelRef.current;

    if (
      !rootEl ||
      !camEl ||
      !fieldEl ||
      !gridEl ||
      !viewEl ||
      !lockupEl ||
      !markEl ||
      !outlineEl ||
      !anchorsGroupEl ||
      !penEl ||
      !typeEl ||
      !labelEl
    ) {
      return;
    }

    const fills = Array.from(rootEl.querySelectorAll<SVGPathElement>(".er-f"));
    const anchorRects = Array.from(
      rootEl.querySelectorAll<SVGRectElement>(".er-a"),
    );
    const letters = Array.from(
      rootEl.querySelectorAll<SVGPathElement>(".er-l"),
    );
    const swatches = Array.from(rootEl.querySelectorAll<HTMLElement>(".er-sw"));

    const setLabel = (text: string) => () => {
      labelEl.textContent = text;
    };

    gsap.set(camEl, {
      rotationX: 0,
      rotationY: 0,
      transformPerspective: 900,
    });

    if (reducedMotion) {
      labelEl.textContent = "Doctor Workspace / Logo mark";
      gsap.set(fieldEl, {
        backgroundColor: "#2A4FFB",
        color: "#F6F4F1",
        zIndex: 0,
        clipPath: "inset(0% 0% 0% 0%)",
      });
      gsap.set(viewEl, {
        scale: 1,
        rotation: 0,
        x: 0,
        y: 0,
        svgOrigin: "0 0",
        smoothOrigin: false,
      });
      gsap.set(lockupEl, {
        x: 0,
        y: 0,
        scale: 1,
        svgOrigin: "0 0",
        smoothOrigin: false,
      });
      gsap.set(markEl, {
        x: 0,
        y: 0,
        scale: 1.75,
        opacity: 1,
        svgOrigin: "0 0",
        smoothOrigin: false,
      });
      gsap.set(fills, { fillOpacity: 1 });
      gsap.set([outlineEl, anchorsGroupEl, penEl, gridEl], { opacity: 0 });
      gsap.set(anchorRects, { scale: 0, transformOrigin: "50% 50%" });
      gsap.set(letters, { fillOpacity: 0, strokeOpacity: 0 });
      gsap.set(swatches, { yPercent: 101 });
      gsap.set(typeEl, { clipPath: "inset(100% 0% 0% 0%)" });

      tlRef.current = null;
      entranceTweenRef.current = null;
      quickRotYRef.current = null;
      quickRotXRef.current = null;

      return () => {
        gsap.killTweensOf([
          camEl,
          fieldEl,
          gridEl,
          viewEl,
          lockupEl,
          markEl,
          outlineEl,
          anchorsGroupEl,
          penEl,
          typeEl,
          ...fills,
          ...anchorRects,
          ...letters,
          ...swatches,
        ]);
      };
    }

    labelEl.textContent = "Doctor Workspace / Logo mark";
    gsap.set(fieldEl, {
      backgroundColor: "#2A4FFB",
      color: "#F6F4F1",
      zIndex: 0,
      clipPath: "inset(0% 0% 0% 0%)",
    });
    gsap.set(viewEl, {
      scale: 1,
      rotation: 0,
      x: 0,
      y: 0,
      svgOrigin: "0 0",
      smoothOrigin: false,
    });
    gsap.set(lockupEl, {
      x: 0,
      y: 0,
      scale: 1,
      svgOrigin: "0 0",
      smoothOrigin: false,
    });
    gsap.set(markEl, {
      x: 0,
      y: 0,
      scale: 1.75,
      svgOrigin: "0 0",
      smoothOrigin: false,
    });
    gsap.set(fills, { fillOpacity: 1 });
    gsap.set([outlineEl, anchorsGroupEl, penEl, gridEl], { opacity: 0 });
    gsap.set(gridEl, { scale: 1, rotation: 0 });
    gsap.set(anchorRects, { scale: 0, transformOrigin: "50% 50%" });
    gsap.set(letters, { fillOpacity: 0, strokeOpacity: 0 });
    gsap.set(swatches, { yPercent: 101 });
    gsap.set(typeEl, { clipPath: "inset(100% 0% 0% 0%)" });

    const entranceTween = gsap.fromTo(
      markEl,
      {
        scale: 1.75 * 0.82,
        opacity: 0,
        x: 0,
        y: 0,
        svgOrigin: "0 0",
        smoothOrigin: false,
      },
      {
        scale: 1.75,
        opacity: 1,
        x: 0,
        y: 0,
        duration: 1.1,
        ease: "expo.out",
        svgOrigin: "0 0",
        smoothOrigin: false,
        paused: true,
      },
    );
    entranceTweenRef.current = entranceTween;

    const flashPair: readonly [string, string] =
      variant === "hero" ? ["#2A4FFB", "#F6F4F1"] : ["#F6F4F1", "#0E0E10"];

    const tl = gsap.timeline({ repeat: -1, paused: true });

    // 0.7s — Construction blueprint stage
    tl.set(fieldEl, { backgroundColor: "#000000", color: "#F6F4F1" }, 0.7)
      .call(setLabel("Doctor Workspace / Construction"), undefined, 0.7)
      .set(fills, { fillOpacity: 0 }, 0.7)
      .set([outlineEl, anchorsGroupEl, gridEl], { opacity: 1 }, 0.7)
      .fromTo(
        viewEl,
        {
          scale: 1.7,
          rotation: -10,
          x: 70,
          y: -30,
          svgOrigin: "0 0",
          smoothOrigin: false,
        },
        {
          scale: 1,
          rotation: 0,
          x: 0,
          y: 0,
          duration: 1.8,
          ease: "expo.inOut",
          immediateRender: false,
          svgOrigin: "0 0",
          smoothOrigin: false,
        },
        0.7,
      )
      .fromTo(
        gridEl,
        { scale: 1.5, rotation: -10 },
        {
          scale: 1,
          rotation: 0,
          duration: 1.8,
          ease: "expo.inOut",
          immediateRender: false,
        },
        0.7,
      )
      .fromTo(
        anchorRects,
        { scale: 0 },
        {
          scale: 1,
          duration: 0.3,
          ease: "power3.out",
          stagger: 0.03,
          immediateRender: false,
          transformOrigin: "50% 50%",
        },
        0.7,
      )
      .to(
        fills,
        {
          fillOpacity: 0.17,
          duration: 0.3,
          stagger: 0.14,
        },
        2.5,
      )

      // 3.05s — Logo mark flash & scale punch
      .call(setLabel("Doctor Workspace / Logo mark"), undefined, 3.05)
      .set(fills, { fillOpacity: 1 }, 3.05)
      .set([outlineEl, anchorsGroupEl, gridEl], { opacity: 0 }, 3.05)
      .set(anchorRects, { scale: 0 }, 3.05)
      .set(
        fieldEl,
        { backgroundColor: flashPair[0], color: flashPair[1] },
        3.55,
      )
      .set(fieldEl, { backgroundColor: "#2A4FFB", color: "#F6F4F1" }, 4.05)
      .fromTo(
        markEl,
        {
          scale: 1.75 * 1.09,
          x: 0,
          y: 0,
          svgOrigin: "0 0",
          smoothOrigin: false,
        },
        {
          scale: 1.75,
          x: 0,
          y: 0,
          duration: 0.7,
          ease: "expo.out",
          immediateRender: false,
          svgOrigin: "0 0",
          smoothOrigin: false,
        },
        4.05,
      )

      // 4.75s — Full lockup slide & Illustrator pen path draw
      .set(fieldEl, { backgroundColor: "#000000", color: "#F6F4F1" }, 4.75)
      .call(setLabel("Doctor Workspace / Lockup"), undefined, 4.75)
      .set(gridEl, { opacity: 0.7 }, 4.75)
      .to(
        lockupEl,
        {
          x: -215,
          y: 0,
          scale: 1.35,
          duration: 1,
          ease: "expo.inOut",
          svgOrigin: "0 0",
          smoothOrigin: false,
        },
        4.75,
      )
      .to(
        markEl,
        {
          scale: 1,
          x: 0,
          y: 0,
          duration: 1,
          ease: "expo.inOut",
          svgOrigin: "0 0",
          smoothOrigin: false,
        },
        4.75,
      )
      .set(penEl, { opacity: 1 }, 5.1)
      .fromTo(
        penEl,
        { x: -110, y: -85 },
        {
          x: 350,
          y: -35,
          duration: 0.65,
          ease: "power1.inOut",
          immediateRender: false,
        },
        5.1,
      )
      .to(
        letters,
        {
          strokeOpacity: 1,
          duration: 0.18,
          stagger: 0.095,
        },
        5.15,
      )
      .to(
        penEl,
        {
          x: -115,
          y: 35,
          duration: 0.25,
          ease: "power2.inOut",
        },
        5.75,
      )
      .to(
        penEl,
        {
          x: 355,
          y: 85,
          duration: 0.75,
          ease: "power1.inOut",
        },
        6.0,
      )
      .set(penEl, { opacity: 0 }, 6.8)
      .to(
        letters,
        {
          fillOpacity: 1,
          duration: 0.25,
          stagger: 0.035,
        },
        6.8,
      )
      .to(
        letters,
        {
          strokeOpacity: 0,
          duration: 0.2,
        },
        7.3,
      )
      .set(gridEl, { opacity: 0 }, 7.3)
      .set(
        fieldEl,
        { backgroundColor: flashPair[0], color: flashPair[1] },
        7.75,
      )
      .set(fieldEl, { backgroundColor: "#2A4FFB", color: "#F6F4F1" }, 8.25)

      // 9.1s — 4-column colour palette upward wipe
      .call(setLabel("Doctor Workspace / Colour"), undefined, 9.1)
      .to(
        swatches,
        {
          yPercent: 0,
          duration: 0.95,
          ease: "expo.inOut",
          stagger: 0.09,
        },
        9.1,
      )

      // 11.3s — Satoshi typeface specimen wipe
      .to(
        typeEl,
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.85,
          ease: "expo.inOut",
        },
        11.3,
      )
      .call(setLabel("Doctor Workspace / Typeface"), undefined, 11.5)
      .set(swatches, { yPercent: 101 }, 12.2)

      // 13.5s — Clean Blue field wipe back to seamless 0.0s loop
      .set(fieldEl, { zIndex: 9 }, 13.5)
      .set(
        lockupEl,
        { x: 0, y: 0, scale: 1, svgOrigin: "0 0", smoothOrigin: false },
        13.5,
      )
      .set(
        markEl,
        { x: 0, y: 0, scale: 1.75, svgOrigin: "0 0", smoothOrigin: false },
        13.5,
      )
      .set(letters, { fillOpacity: 0, strokeOpacity: 0 }, 13.5)
      .fromTo(
        fieldEl,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.85,
          ease: "expo.inOut",
          immediateRender: false,
        },
        13.5,
      )
      .call(setLabel("Doctor Workspace / Logo mark"), undefined, 13.7)
      .set(typeEl, { clipPath: "inset(100% 0% 0% 0%)" }, 14.4)
      .set(fieldEl, { zIndex: 0 }, 14.4)
      .set({}, {}, 14.8);

    tlRef.current = tl;
    quickRotYRef.current = gsap.quickTo(camEl, "rotationY", {
      duration: 1,
      ease: "power3",
    });
    quickRotXRef.current = gsap.quickTo(camEl, "rotationX", {
      duration: 1,
      ease: "power3",
    });

    return () => {
      tl.kill();
      entranceTween.kill();
      quickRotYRef.current?.tween.kill();
      quickRotXRef.current?.tween.kill();
      gsap.killTweensOf(tl);
      gsap.killTweensOf([
        camEl,
        fieldEl,
        gridEl,
        viewEl,
        lockupEl,
        markEl,
        outlineEl,
        anchorsGroupEl,
        penEl,
        typeEl,
        ...fills,
        ...anchorRects,
        ...letters,
        ...swatches,
      ]);
      tlRef.current = null;
      entranceTweenRef.current = null;
      quickRotYRef.current = null;
      quickRotXRef.current = null;
    };
  }, [variant, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const tl = tlRef.current;
    const entranceTween = entranceTweenRef.current;
    if (!tl) return;

    if (inView) {
      if (entranceTween && entranceTween.progress() < 1) {
        entranceTween.play();
      }
      tl.play();
    } else {
      if (entranceTween && entranceTween.progress() < 1) {
        entranceTween.pause();
      }
      tl.pause();
    }
  }, [inView, variant, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const tl = tlRef.current;
    if (!tl) return;

    const targetScale = diving ? 1.8 : hovered ? 1.2 : 1;
    const tween = gsap.to(tl, {
      timeScale: targetScale,
      duration: 0.6,
      ease: "power2.out",
      overwrite: true,
    });

    return () => {
      tween.kill();
    };
  }, [diving, hovered, variant, reducedMotion]);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (reducedMotion || event.pointerType === "touch") return;
      const rootEl = rootRef.current;
      const rotY = quickRotYRef.current;
      const rotX = quickRotXRef.current;
      if (!rootEl || !rotY || !rotX) return;

      const rect = rootEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = Math.max(
        -0.5,
        Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5),
      );
      const ny = Math.max(
        -0.5,
        Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5),
      );

      rotY(nx * 16);
      rotX(-ny * 10);
    },
    [reducedMotion],
  );

  const handlePointerLeave = useCallback(() => {
    quickRotYRef.current?.(0);
    quickRotXRef.current?.(0);
  }, []);

  return (
    <div
      ref={rootRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`reel reel--er${variant === "hero" ? " is-hero" : ""}`}
    >
      <div ref={camRef} className="er-cam" aria-hidden="true">
        {/* Stage 1: Clean Blue & Blueprint Vector Field */}
        <div ref={fieldRef} className="er-s er-field">
          <div ref={gridRef} className="er-grid" aria-hidden="true" />
          <svg
            viewBox="-500 -300 1000 600"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <g ref={viewRef} className="er-view">
              <g ref={lockupRef} className="er-lockup">
                <g ref={markRef} className="er-mk">
                  <path className="er-f" d={DW_STATIC_MARK_PATHS[0]} />
                  <path className="er-f er-f--w" d={DW_STATIC_MARK_PATHS[1]} />
                  <path
                    ref={outlineRef}
                    className="er-o"
                    d={`${DW_STATIC_MARK_PATHS[0]}${DW_STATIC_MARK_PATHS[1]}`}
                  />
                  <g ref={anchorsGroupRef} className="er-an">
                    {anchors.map((a, idx) => (
                      <g
                        key={idx}
                        transform={`translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`}
                      >
                        <rect
                          className="er-a"
                          x="-3.4"
                          y="-3.4"
                          width="6.8"
                          height="6.8"
                        />
                        {idx % 2 === 0 && (
                          <text x="9" y="-8">{`${Math.round(500 + a.x * 2)}:${Math.round(500 + a.y * 2)}`}</text>
                        )}
                      </g>
                    ))}
                  </g>
                </g>
                <g
                  className="er-wm"
                  transform={`translate(${DW_WORDMARK_TRANSFORM.tx} ${DW_WORDMARK_TRANSFORM.ty}) scale(${DW_WORDMARK_TRANSFORM.scale})`}
                >
                  {DW_WORDMARK_PATHS.map((d, idx) => (
                    <path key={idx} className="er-l" d={d} />
                  ))}
                </g>
              </g>
              <path
                ref={penRef}
                className="er-pen"
                d="M0 0V17L4.6 12.6 7.6 19.4 10.2 18.2 7.3 11.6H13.4Z"
              />
            </g>
          </svg>
        </div>

        {/* Stage 2: 4-Column Colour Swatches */}
        <div className="er-s er-pal">
          {DW_SWATCHES.map((sw) => (
            <div
              key={sw.hex}
              style={{ backgroundColor: sw.hex }}
              className={`er-sw${sw.light ? " is-light" : ""}`}
            >
              <span className="er-sw-t">
                <i className="v3-mono">Primary</i>
                <b>{sw.name}</b>
                <i className="v3-mono">{sw.hex}</i>
              </span>
            </div>
          ))}
        </div>

        {/* Stage 3: Editorial Satoshi Typeface Specimen */}
        <div ref={typeRef} className="er-s er-type">
          <div className="er-type-in">
            <b>Aa</b>
            <span className="er-type-w">
              <i className="v3-mono">Typeface</i>
              <em>Satoshi</em>
              <span className="w9">Black</span>
              <span className="w7">Bold</span>
              <span className="w5">Medium</span>
              <span className="w4">Regular</span>
              <span className="w3">Light</span>
            </span>
          </div>
        </div>
      </div>

      <span ref={labelRef} className="reel-label v3-mono" aria-hidden="true">
        Doctor Workspace / Logo mark
      </span>
    </div>
  );
}

/* =====================================================================
   ITEM 03 — Y360 Pharmacist Platform (mirrors diegogomes.nl Fabio Capri us(e))
   Floating 3D Tilted Browser Window with 14s continuous 5-page live tour,
   fine-pointer 3D tilt, and Hold-to-Dive straightening
   ===================================================================== */
const Y360_REEL_SLIDES = [
  {
    src: "/work/y360/y360-web-1.png",
    label: "Y360 / Pharmacist platform",
  },
  {
    src: "/work/y360/y360-web-2.png",
    label: "Y360 / CME courses",
  },
  {
    src: "/work/y360/y360-web-3.png",
    label: "Y360 / Medical news",
  },
  {
    src: "/work/y360/y360-web-4.png",
    label: "Y360 / Science broadcasts",
  },
  {
    src: "/work/y360/y360-web-5.png",
    label: "Y360 / Verified doctors",
  },
] as const;

function Y360BrowserReel({
  hovered,
  variant = "card",
  diving = false,
}: {
  hovered: boolean;
  variant?: "card" | "hero";
  diving?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const camRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<HTMLDivElement | null>(null);
  const winRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const entranceRef = useRef<gsap.core.Timeline | null>(null);
  const diveTweenRef = useRef<gsap.core.Tween | null>(null);
  const quickRotYRef = useRef<gsap.QuickToFunc | null>(null);
  const quickRotXRef = useRef<gsap.QuickToFunc | null>(null);
  const hasDivedRef = useRef(false);

  const inView = useInView(rootRef);
  const reducedMotion = usePrefersReducedMotion();
  const active = inView || hovered;

  useEffect(() => {
    const rootEl = rootRef.current;
    const camEl = camRef.current;
    const rigEl = rigRef.current;
    const winEl = winRef.current;
    const labelEl = labelRef.current;

    if (!rootEl || !camEl || !rigEl || !winEl || !labelEl) return;

    const slides = Array.from(
      rootEl.querySelectorAll<HTMLImageElement>(".rd-slide"),
    );
    if (slides.length === 0) return;

    const firstSlide = slides[0];
    const restSlides = slides.slice(1);

    gsap.set(camEl, { rotationX: 0, rotationY: 0 });
    gsap.set(rigEl, { rotateY: -16, rotateX: 9, yPercent: 0, z: 0 });
    gsap.set(winEl, { opacity: 1 });
    labelEl.textContent = Y360_REEL_SLIDES[0].label;

    if (reducedMotion) {
      gsap.set(firstSlide, { opacity: 1, zIndex: 1, scale: 1, yPercent: 0 });
      gsap.set(restSlides, { opacity: 0, zIndex: 0, scale: 1, yPercent: 0 });

      tlRef.current = null;
      entranceRef.current = null;
      diveTweenRef.current = null;
      quickRotYRef.current = null;
      quickRotXRef.current = null;
      hasDivedRef.current = false;

      return () => {
        gsap.killTweensOf([camEl, rigEl, winEl, ...slides]);
      };
    }

    gsap.set(firstSlide, { opacity: 1, zIndex: 1, scale: 1.03, yPercent: 0 });
    gsap.set(restSlides, { opacity: 0, zIndex: 0, scale: 1.03, yPercent: 0 });

    const entrance = gsap.timeline({ paused: true });
    entrance
      .from(
        rigEl,
        {
          yPercent: 24,
          rotateX: 34,
          z: -300,
          duration: 1.6,
          ease: "expo.out",
        },
        0,
      )
      .from(winEl, { opacity: 0, duration: 0.5 }, 0);
    entranceRef.current = entrance;

    const step = 2.8;
    const fade = 0.75;
    const count = slides.length;
    const tl = gsap.timeline({ repeat: -1, paused: true });

    // 14s gentle continuous 3D sway matching diegogomes.nl us(e)
    tl.to(rigEl, { rotateY: -7, duration: 7, ease: "sine.inOut" }, 0).to(
      rigEl,
      { rotateY: -16, duration: 7, ease: "sine.inOut" },
      7,
    );

    // Ensure clean state at loop start (t = 0) with zero black frames
    tl.set(firstSlide, { opacity: 1, zIndex: 1 }, 0).set(
      restSlides,
      { opacity: 0, zIndex: 0 },
      0,
    );

    for (let i = 0; i < count; i += 1) {
      const currentSlide = slides[i];
      const nextIdx = (i + 1) % count;
      const nextSlide = slides[nextIdx];
      const slotStart = i * step;
      const fadeStart = (i + 1) * step - fade;

      // Gentle Ken Burns scale(1.03 -> 1.0) & vertical pan drift across each 2.8s page view
      tl.fromTo(
        currentSlide,
        { scale: 1.03, yPercent: 0 },
        {
          scale: 1,
          yPercent: -2.5,
          duration: step,
          ease: "sine.out",
          immediateRender: false,
        },
        slotStart,
      );

      // Crossfade next live capture cleanly over outgoing capture
      tl.set(
        nextSlide,
        { zIndex: i + 2, opacity: 0, scale: 1.03, yPercent: 0 },
        fadeStart,
      )
        .to(
          nextSlide,
          { opacity: 1, duration: fade, ease: "power2.inOut" },
          fadeStart,
        )
        .call(
          () => {
            labelEl.textContent = Y360_REEL_SLIDES[nextIdx].label;
          },
          undefined,
          fadeStart + fade * 0.5,
        );

      // Hide outgoing frame once incoming frame is fully opaque
      if (i < count - 1) {
        tl.set(currentSlide, { opacity: 0, zIndex: 0 }, (i + 1) * step + 0.01);
      } else {
        tl.set(currentSlide, { opacity: 0, zIndex: 0 }, count * step).set(
          firstSlide,
          { zIndex: 1 },
          count * step,
        );
      }
    }

    tlRef.current = tl;

    const quickRotY = gsap.quickTo(camEl, "rotationY", {
      duration: 0.65,
      ease: "power3.out",
    });
    const quickRotX = gsap.quickTo(camEl, "rotationX", {
      duration: 0.65,
      ease: "power3.out",
    });
    quickRotYRef.current = quickRotY;
    quickRotXRef.current = quickRotX;

    return () => {
      tl.kill();
      entrance.kill();
      diveTweenRef.current?.kill();
      quickRotY.tween.kill();
      quickRotX.tween.kill();
      gsap.killTweensOf([camEl, rigEl, winEl, ...slides]);
      tlRef.current = null;
      entranceRef.current = null;
      diveTweenRef.current = null;
      quickRotYRef.current = null;
      quickRotXRef.current = null;
      hasDivedRef.current = false;
    };
  }, [variant, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const tl = tlRef.current;
    const entrance = entranceRef.current;
    if (!tl) return;

    if (active) {
      if (entrance && entrance.progress() < 1) {
        entrance.play();
      }
      tl.play();
    } else {
      if (entrance && entrance.progress() < 1) {
        entrance.pause();
      }
      tl.pause();
    }
  }, [active, variant, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const camEl = camRef.current;
    if (!camEl) return;

    if (!diving && !hasDivedRef.current) return;
    if (diving) {
      hasDivedRef.current = true;
    }

    diveTweenRef.current?.kill();
    quickRotYRef.current?.tween.pause().invalidate();
    quickRotXRef.current?.tween.pause().invalidate();

    const tween = diving
      ? gsap.to(camEl, {
          rotationY: 11.5,
          rotationX: -9,
          duration: 0.9,
          ease: "expo.out",
          overwrite: "auto",
        })
      : gsap.to(camEl, {
          rotationY: 0,
          rotationX: 0,
          duration: 0.8,
          ease: "expo.out",
          overwrite: "auto",
        });

    diveTweenRef.current = tween;

    return () => {
      tween.kill();
      if (diveTweenRef.current === tween) {
        diveTweenRef.current = null;
      }
    };
  }, [diving, reducedMotion]);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (reducedMotion || diving || event.pointerType !== "mouse") return;
      const rootEl = rootRef.current;
      const rotY = quickRotYRef.current;
      const rotX = quickRotXRef.current;
      if (!rootEl || !rotY || !rotX) return;

      if (diveTweenRef.current) {
        diveTweenRef.current.kill();
        diveTweenRef.current = null;
      }

      const rect = rootEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = Math.max(
        -0.5,
        Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5),
      );
      const ny = Math.max(
        -0.5,
        Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5),
      );

      rotY(nx * 24);
      rotX(-ny * 14);
    },
    [reducedMotion, diving],
  );

  const handlePointerLeave = useCallback(() => {
    if (reducedMotion || diving) return;
    if (diveTweenRef.current) {
      diveTweenRef.current.kill();
      diveTweenRef.current = null;
    }
    quickRotYRef.current?.(0);
    quickRotXRef.current?.(0);
  }, [reducedMotion, diving]);

  return (
    <div
      ref={rootRef}
      className={`reel reel--fabio${variant === "hero" ? " is-hero" : ""}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div ref={camRef} className="rd-cam" aria-hidden="true">
        <div ref={rigRef} className="rd-rig">
          <div ref={winRef} className="rd-win">
            <div className="rd-bar">
              <i />
              <i />
              <i />
              <span className="rd-title">Y360 · y360.vn</span>
            </div>
            <div className="rd-view">
              {Y360_REEL_SLIDES.map((slide, idx) => (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  key={slide.src}
                  src={slide.src}
                  className="rd-slide"
                  draggable={false}
                  alt=""
                  loading={variant === "hero" || idx === 0 ? "eager" : "lazy"}
                  decoding="async"
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <span ref={labelRef} className="reel-label v3-mono" aria-hidden="true">
        {Y360_REEL_SLIDES[0].label}
      </span>
    </div>
  );
}

/* =====================================================================
   ITEM 04 — National Healthcare Facility Portal (mirrors diegogomes.nl Explore ps(e))
   3D Multi-Device Floating Phone Fan with 8.8s continuous slide carousel,
   elevated telemetry cards, fine-pointer 3D tilt, and Hold-to-Dive
   ===================================================================== */
const KCB_CENTER_SLIDES = [
  {
    src: "/work/kcb/kcb-screen-1.png",
    caption: "Trang chủ & Tra cứu",
  },
  {
    src: "/work/kcb/kcb-screen-2.png",
    caption: "Danh bạ Cơ sở",
  },
  {
    src: "/work/kcb/kcb-screen-3.png",
    caption: "Tin tức Bộ Y tế",
  },
  {
    src: "/work/kcb/kcb-screen-4.png",
    caption: "Cổng Đăng nhập",
  },
] as const;

function KcbMultiDeviceReel({
  hovered,
  variant = "card",
  diving = false,
}: {
  hovered: boolean;
  variant?: "card" | "hero";
  diving?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const camRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<HTMLDivElement | null>(null);
  const leftPhRef = useRef<HTMLDivElement | null>(null);
  const rightPhRef = useRef<HTMLDivElement | null>(null);
  const centerPhRef = useRef<HTMLDivElement | null>(null);
  const popARef = useRef<HTMLDivElement | null>(null);
  const popBRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const entranceRef = useRef<gsap.core.Timeline | null>(null);
  const diveTweenRef = useRef<gsap.core.Tween | null>(null);
  const quickRotYRef = useRef<gsap.QuickToFunc | null>(null);
  const quickRotXRef = useRef<gsap.QuickToFunc | null>(null);
  const hasDivedRef = useRef(false);

  const inView = useInView(rootRef);
  const reducedMotion = usePrefersReducedMotion();
  const active = inView || hovered;

  useEffect(() => {
    const rootEl = rootRef.current;
    const camEl = camRef.current;
    const rigEl = rigRef.current;
    const leftPh = leftPhRef.current;
    const rightPh = rightPhRef.current;
    const centerPh = centerPhRef.current;
    const popA = popARef.current;
    const popB = popBRef.current;
    const labelEl = labelRef.current;

    if (
      !rootEl ||
      !camEl ||
      !rigEl ||
      !leftPh ||
      !rightPh ||
      !centerPh ||
      !popA ||
      !popB ||
      !labelEl
    ) {
      return;
    }

    const slides = Array.from(rootEl.querySelectorAll<HTMLElement>(".rx-s"));
    if (slides.length === 0) return;

    const firstSlide = slides[0];
    const restSlides = slides.slice(1);

    const applySidePhones = (isPortrait: boolean) => {
      gsap.set(leftPh, {
        xPercent: isPortrait ? -50 : -74,
        z: isPortrait ? -150 : -90,
        rotateY: 24,
      });
      gsap.set(rightPh, {
        xPercent: isPortrait ? 50 : 74,
        z: isPortrait ? -150 : -90,
        rotateY: -24,
      });
    };

    const isCompactContainer = () =>
      rootEl.clientHeight > rootEl.clientWidth || rootEl.clientWidth <= 520;

    let lastIsPortrait = isCompactContainer();

    gsap.set(camEl, { rotationX: 0, rotationY: 0 });
    gsap.set(rigEl, { rotateY: -12, rotateX: 6, yPercent: 0 });
    gsap.set([leftPh, centerPh, rightPh], { opacity: 1 });
    gsap.set(centerPh, { z: 30 });
    gsap.set([popA, popB], { z: 120, opacity: 1, scale: 1, yPercent: 0 });
    gsap.set(firstSlide, { xPercent: 0, zIndex: 1 });
    gsap.set(restSlides, { xPercent: 100, zIndex: 1 });
    applySidePhones(lastIsPortrait);
    labelEl.textContent = `KCB Portal / ${KCB_CENTER_SLIDES[0].caption}`;

    if (reducedMotion) {
      const ro = new ResizeObserver(() => {
        const nextIsPortrait = isCompactContainer();
        if (nextIsPortrait === lastIsPortrait) return;
        lastIsPortrait = nextIsPortrait;
        applySidePhones(nextIsPortrait);
      });
      ro.observe(rootEl);

      tlRef.current = null;
      entranceRef.current = null;
      diveTweenRef.current = null;
      quickRotYRef.current = null;
      quickRotXRef.current = null;
      hasDivedRef.current = false;

      return () => {
        ro.disconnect();
        gsap.killTweensOf([
          camEl,
          rigEl,
          leftPh,
          rightPh,
          centerPh,
          popA,
          popB,
          ...slides,
        ]);
      };
    }

    const entrance = gsap.timeline({
      defaults: { ease: "expo.out" },
      paused: true,
    });
    entrance
      .from(rigEl, { yPercent: 30, rotateX: 38, duration: 1.6 }, 0)
      .from(
        [leftPh, centerPh, rightPh],
        { opacity: 0, z: -520, duration: 1.4, stagger: 0.09 },
        0,
      )
      .from(
        [popA, popB],
        { opacity: 0, z: 0, scale: 0.7, duration: 1.1, stagger: 0.12 },
        0.75,
      );
    entranceRef.current = entrance;

    const ro = new ResizeObserver(() => {
      const nextIsPortrait = isCompactContainer();
      if (nextIsPortrait === lastIsPortrait) return;
      lastIsPortrait = nextIsPortrait;

      if (entrance.progress() >= 1) {
        applySidePhones(nextIsPortrait);
      } else {
        gsap.set(leftPh, {
          xPercent: nextIsPortrait ? -50 : -74,
          rotateY: 24,
        });
        gsap.set(rightPh, {
          xPercent: nextIsPortrait ? 50 : 74,
          rotateY: -24,
        });
        entrance.eventCallback("onComplete", () => {
          gsap.set(leftPh, { z: lastIsPortrait ? -150 : -90 });
          gsap.set(rightPh, { z: lastIsPortrait ? -150 : -90 });
        });
      }
    });
    ro.observe(rootEl);

    const v = 2.2;
    const count = slides.length;
    const tl = gsap.timeline({ repeat: -1, paused: true });

    // 8.8s sway + floating badge bobbing matching diegogomes.nl ps(e)
    tl.to(rigEl, { rotateY: 12, duration: v * 2, ease: "sine.inOut" }, 0)
      .to(rigEl, { rotateY: -12, duration: v * 2, ease: "sine.inOut" }, v * 2)
      .to(
        popA,
        {
          yPercent: -10,
          duration: v,
          ease: "sine.inOut",
          yoyo: true,
          repeat: 3,
        },
        0,
      )
      .to(
        popB,
        {
          yPercent: 12,
          duration: v,
          ease: "sine.inOut",
          yoyo: true,
          repeat: 3,
        },
        0,
      )
      .set(firstSlide, { zIndex: 1, xPercent: 0 }, 0)
      .set(restSlides, { zIndex: 1, xPercent: 100 }, 0);

    for (let y = 0; y < count; y += 1) {
      const outgoing = slides[y];
      const nextIdx = (y + 1) % count;
      const incoming = slides[nextIdx];
      const t = v * (y + 1) - 0.75;

      tl.set(incoming, { zIndex: y + 2, xPercent: 100 }, t)
        .to(incoming, { xPercent: 0, duration: 0.75, ease: "expo.inOut" }, t)
        .to(outgoing, { xPercent: -30, duration: 0.75, ease: "expo.inOut" }, t)
        .call(
          () => {
            labelEl.textContent = `KCB Portal / ${KCB_CENTER_SLIDES[nextIdx].caption}`;
          },
          undefined,
          t + 0.4,
        )
        .set(outgoing, { xPercent: 100 }, t + 0.76);
    }

    tlRef.current = tl;

    const quickRotY = gsap.quickTo(camEl, "rotationY", {
      duration: 0.65,
      ease: "power3.out",
    });
    const quickRotX = gsap.quickTo(camEl, "rotationX", {
      duration: 0.65,
      ease: "power3.out",
    });
    quickRotYRef.current = quickRotY;
    quickRotXRef.current = quickRotX;

    return () => {
      ro.disconnect();
      tl.kill();
      entrance.kill();
      diveTweenRef.current?.kill();
      quickRotY.tween.kill();
      quickRotX.tween.kill();
      gsap.killTweensOf([
        camEl,
        rigEl,
        leftPh,
        rightPh,
        centerPh,
        popA,
        popB,
        ...slides,
      ]);
      tlRef.current = null;
      entranceRef.current = null;
      diveTweenRef.current = null;
      quickRotYRef.current = null;
      quickRotXRef.current = null;
      hasDivedRef.current = false;
    };
  }, [variant, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const tl = tlRef.current;
    const entrance = entranceRef.current;
    if (!tl) return;

    if (active) {
      if (entrance && entrance.progress() < 1) {
        entrance.play();
      }
      tl.play();
    } else {
      if (entrance && entrance.progress() < 1) {
        entrance.pause();
      }
      tl.pause();
    }
  }, [active, variant, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const camEl = camRef.current;
    if (!camEl) return;

    if (!diving && !hasDivedRef.current) return;
    if (diving) {
      hasDivedRef.current = true;
    }

    diveTweenRef.current?.kill();
    quickRotYRef.current?.tween.pause().invalidate();
    quickRotXRef.current?.tween.pause().invalidate();

    const tween = diving
      ? gsap.to(camEl, {
          rotationY: 0,
          rotationX: -6,
          duration: 0.9,
          ease: "expo.out",
          overwrite: "auto",
        })
      : gsap.to(camEl, {
          rotationY: 0,
          rotationX: 0,
          duration: 0.8,
          ease: "expo.out",
          overwrite: "auto",
        });

    diveTweenRef.current = tween;

    return () => {
      tween.kill();
      if (diveTweenRef.current === tween) {
        diveTweenRef.current = null;
      }
    };
  }, [diving, reducedMotion]);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (reducedMotion || diving || event.pointerType !== "mouse") return;
      const rootEl = rootRef.current;
      const rotY = quickRotYRef.current;
      const rotX = quickRotXRef.current;
      if (!rootEl || !rotY || !rotX) return;

      if (diveTweenRef.current) {
        diveTweenRef.current.kill();
        diveTweenRef.current = null;
      }

      const rect = rootEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = Math.max(
        -0.5,
        Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5),
      );
      const ny = Math.max(
        -0.5,
        Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5),
      );

      rotY(nx * 32);
      rotX(-ny * 18);
    },
    [reducedMotion, diving],
  );

  const handlePointerLeave = useCallback(() => {
    if (reducedMotion || diving) return;
    if (diveTweenRef.current) {
      diveTweenRef.current.kill();
      diveTweenRef.current = null;
    }
    quickRotYRef.current?.(0);
    quickRotXRef.current?.(0);
  }, [reducedMotion, diving]);

  const imgLoading = variant === "hero" ? "eager" : "lazy";

  return (
    <div
      ref={rootRef}
      className={`reel reel--explore${variant === "hero" ? " is-hero" : ""}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div ref={camRef} className="rx-cam" aria-hidden="true">
        <div ref={rigRef} className="rx-rig">
          {/* Left Tilted Phone */}
          <div ref={leftPhRef} className="rx-ph rx-ph--l">
            <div className="rx-scr">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/work/kcb/kcb-screen-5.png"
                alt=""
                draggable={false}
                loading={imgLoading}
                decoding="async"
              />
            </div>
          </div>

          {/* Right Tilted Phone */}
          <div ref={rightPhRef} className="rx-ph rx-ph--r">
            <div className="rx-scr">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/work/kcb/kcb-screen-2.png"
                alt=""
                draggable={false}
                loading={imgLoading}
                decoding="async"
              />
            </div>
          </div>

          {/* Center Hero Phone with 4 stacked animated slides */}
          <div ref={centerPhRef} className="rx-ph rx-ph--c">
            <div className="rx-scr">
              {KCB_CENTER_SLIDES.map((slide, idx) => (
                <div key={slide.src} className="rx-s">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={slide.src}
                    alt=""
                    draggable={false}
                    loading={variant === "hero" || idx === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className="block h-full w-full object-cover object-top"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Elevated Floating Card A — Ministry of Health National Coverage */}
          <div ref={popARef} className="rx-pop rx-pop--a">
            <div className="flex items-center gap-[clamp(6px,calc(var(--pw,180px)*0.05),12px)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/work/kcb/moh-logo.svg"
                alt=""
                draggable={false}
                className="shrink-0 object-contain"
                style={{
                  width: "max(20px, calc(var(--pw) * 0.16))",
                  height: "max(20px, calc(var(--pw) * 0.16))",
                }}
              />
              <div className="min-w-0 leading-tight">
                <div className="v3-mono text-[clamp(9px,calc(var(--pw,180px)*0.044),11px)] tracking-[0.1em] text-[#A5F3FC] uppercase whitespace-nowrap">
                  MOH VIETNAM
                </div>
                <div className="mt-0.5 text-[clamp(11px,calc(var(--pw,180px)*0.068),16px)] font-bold tracking-[-0.02em] text-[#EDECF1] whitespace-nowrap">
                  63+ Provinces
                </div>
              </div>
            </div>
          </div>

          {/* Elevated Floating Card B — RxJS · PrimeNG Verification Progress */}
          <div ref={popBRef} className="rx-pop rx-pop--b">
            <div className="flex items-center justify-between gap-[clamp(6px,calc(var(--pw,180px)*0.06),14px)]">
              <span className="v3-mono text-[clamp(9px,calc(var(--pw,180px)*0.044),11px)] tracking-[0.08em] text-[#A4A2A9] uppercase whitespace-nowrap">
                RxJS · PrimeNG
              </span>
              <span className="size-[clamp(5px,calc(var(--pw,180px)*0.032),7px)] shrink-0 rounded-full bg-[#4bd865]" />
            </div>
            <div className="mt-0.5 text-[clamp(11px,calc(var(--pw,180px)*0.068),16px)] font-bold tracking-[-0.02em] text-[#EDECF1] whitespace-nowrap">
              99.8% Verified
            </div>
            <div className="mt-[clamp(4px,calc(var(--pw,180px)*0.035),8px)] h-[clamp(3px,calc(var(--pw,180px)*0.022),5px)] w-full overflow-hidden rounded-full bg-[#EDECF1]/14">
              <div className="h-full w-[94%] rounded-full bg-[#4bd865]" />
            </div>
          </div>
        </div>
      </div>

      <span ref={labelRef} className="reel-label v3-mono" aria-hidden="true">
        KCB Portal / Trang chủ &amp; Tra cứu
      </span>
    </div>
  );
}

/* =====================================================================
   ITEM 05 — Tech Accessories & Visual Search (mirrors diegogomes.nl LUA reel)
   4-Stage Editorial Identity & Gemini Vision AI Showcase:
   0: Figma Wordmark + Guides -> 1: Color System -> 2: Gemini Vision Scan ->
   3: Live Commerce & Socket.io Chat
   ===================================================================== */
const AI_SWATCHES = [
  { hex: "#040306", label: "Void", light: false },
  { hex: "#140C23", label: "Midnight", light: false },
  { hex: "#B4A1FB", label: "Lavender", light: true },
  { hex: "#EDECF1", label: "Canvas", light: true },
] as const;

const AI_STAGE_LABELS = [
  "Visual AI / Wordmark",
  "Visual AI / System Palette",
  "Visual AI / Gemini Vision Scan",
  "Visual AI / Storefront & Chat",
] as const;

function EcommerceAiReel({ hovered }: { hovered: boolean }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(rootRef);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = window.setInterval(() => {
      setStage((prev) => (prev + 1) % 4);
    }, hovered ? 1950 : 2850);
    return () => window.clearInterval(id);
  }, [inView, hovered]);

  return (
    <div
      ref={rootRef}
      className="relative h-full w-full overflow-hidden bg-[#0A0E0C] select-none"
    >
      {/* Stage 0: Editorial Wordmark with Figma Guides & Corner Handles (exact LUA rl-logo) */}
      <div
        className={`absolute inset-0 flex items-center justify-center bg-[#0C120E] transition-opacity duration-500 ${
          stage === 0 ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="v3-intro-guide-h top-[32%]" />
        <div className="v3-intro-guide-h bottom-[32%]" />
        <div className="v3-intro-guide-v left-[18%]" />
        <div className="v3-intro-guide-v right-[18%]" />

        <div className="relative border border-[#B4A1FB]/80 px-6 py-4 sm:px-9 sm:py-5">
          <i className="v3-intro-handle -top-1 -left-1" />
          <i className="v3-intro-handle -top-1 -right-1" />
          <i className="v3-intro-handle -bottom-1 -left-1" />
          <i className="v3-intro-handle -right-1 -bottom-1" />
          <span className="v3-mono absolute -top-6 left-0 text-[9px] tracking-[0.16em] text-[#B4A1FB]">
            GEMINI VISION · AI COMMERCE
          </span>
          <div className="text-4xl leading-none font-black tracking-[-0.04em] text-[#EDECF1] uppercase sm:text-6xl">
            VISION<span className="text-[#B4A1FB]">.</span>AI
          </div>
        </div>
      </div>

      {/* Stage 1: 4-Column Editorial Color Swatches */}
      <div
        className={`pointer-events-none absolute inset-0 z-10 grid grid-cols-4 transition-opacity duration-300 ${
          stage === 1 ? "opacity-100" : "opacity-0"
        }`}
      >
        {AI_SWATCHES.map((sw, idx) => (
          <div
            key={sw.hex}
            style={{
              backgroundColor: sw.hex,
              transitionDelay: stage === 1 ? `${idx * 70}ms` : "0ms",
            }}
            className={`flex h-full flex-col justify-end p-3 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-5 ${
              stage === 1 ? "translate-y-0" : "translate-y-full"
            } ${sw.light ? "text-[#040306]" : "text-[#EDECF1]"}`}
          >
            <span className="text-xs font-black sm:text-sm">{sw.label}</span>
            <span className="v3-mono mt-0.5 text-[9px] opacity-75">
              {sw.hex}
            </span>
          </div>
        ))}
      </div>

      {/* Stage 2: Gemini Vision Image Scan Reticle */}
      <div
        className={`absolute inset-0 z-20 flex items-center justify-center bg-[radial-gradient(ellipse_at_50%_40%,rgba(216,180,254,0.22),#090711_68%)] p-5 transition-opacity duration-500 ${
          stage === 2 ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="v3-bg-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative grid w-full max-w-[460px] gap-4 sm:grid-cols-[1fr_1fr]">
          {/* Photo Scan Box */}
          <div className="relative flex flex-col items-center justify-center rounded border border-[#D8B4FE]/60 bg-[#0D0918]/90 p-5">
            <span className="pointer-events-none absolute top-2 left-2 size-3 border-t-2 border-l-2 border-[#D8B4FE]" />
            <span className="pointer-events-none absolute top-2 right-2 size-3 border-t-2 border-r-2 border-[#D8B4FE]" />
            <span className="pointer-events-none absolute bottom-2 left-2 size-3 border-b-2 border-l-2 border-[#D8B4FE]" />
            <span className="pointer-events-none absolute right-2 bottom-2 size-3 border-r-2 border-b-2 border-[#D8B4FE]" />

            <svg viewBox="0 0 80 80" className="size-20" aria-hidden="true">
              <rect
                x="14"
                y="22"
                width="52"
                height="36"
                rx="6"
                fill="none"
                stroke="#EDECF1"
                strokeWidth="2"
              />
              <circle
                cx="40"
                cy="40"
                r="11"
                fill="none"
                stroke="#D8B4FE"
                strokeWidth="2"
              />
              <circle cx="40" cy="40" r="4" fill="#D8B4FE" />
            </svg>
            <div className="v3-mono mt-2 rounded bg-[#D8B4FE]/20 px-2 py-0.5 text-[9px] text-[#D8B4FE]">
              98.4% VISUAL MATCH
            </div>
          </div>

          {/* Matched Accessories List */}
          <div className="flex flex-col justify-center gap-2">
            <div className="v3-mono text-[9px] tracking-[0.16em] text-[#D8B4FE]">
              GEMINI VISION RESULTS
            </div>
            {[
              { name: "MagSafe GaN Hub", price: "$69", score: "98%" },
              { name: "Keycap Set Pro", price: "$48", score: "95%" },
              { name: "USB-C Braided 240W", price: "$24", score: "92%" },
            ].map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded border border-[#EDECF1]/12 bg-[#07050C]/90 px-3 py-2"
              >
                <div>
                  <div className="text-xs font-bold text-[#EDECF1]">
                    {item.name}
                  </div>
                  <div className="v3-mono text-[9px] text-[#A4A2A9]">
                    MATCH {item.score}
                  </div>
                </div>
                <span className="v3-mono text-xs font-bold text-[#D8B4FE]">
                  {item.price}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stage 3: Storefront + Live Socket.io Chat */}
      <div
        className={`absolute inset-0 z-20 flex items-center justify-center bg-[linear-gradient(155deg,#101812_0%,#090B0E_55%,#040306_100%)] p-5 transition-opacity duration-500 ${
          stage === 3 ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="w-full max-w-[440px] rounded-lg border border-[#EDECF1]/16 bg-[#0B0D10]/95 p-4 shadow-2xl">
          <div className="v3-mono flex items-center justify-between border-b border-[#EDECF1]/10 pb-2.5 text-[9px] tracking-[0.14em]">
            <span className="text-[#EDECF1]">SOCKET.IO LIVE SUPPORT</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              ONLINE
            </span>
          </div>
          <div className="mt-3 space-y-2.5 text-xs">
            <div className="max-w-[82%] rounded border border-[#EDECF1]/10 bg-[#15181F] px-3 py-2 text-[#EDECF1]/90">
              Uploaded desk photo — does this USB-C hub support dual 4K?
            </div>
            <div className="ml-auto max-w-[82%] rounded border border-[#B4A1FB]/40 bg-[#B4A1FB]/15 px-3 py-2 text-[#EDECF1]">
              Matched via Gemini Vision: Yes, 100W PD + Dual 4K@60Hz in stock!
            </div>
          </div>
          <div className="v3-mono mt-3.5 flex items-center justify-between border-t border-[#EDECF1]/10 pt-2.5 text-[9px] text-[#A4A2A9]">
            <span>NEXT.JS · NODE.JS · SOCKET.IO</span>
            <span className="text-[#B4A1FB]">CART (2)</span>
          </div>
        </div>
      </div>

      {/* Bottom-left live reel stage caption */}
      <div className="v3-mono pointer-events-none absolute bottom-3.5 left-4 z-30 border border-[#EDECF1]/16 bg-[#08060D]/85 px-2.5 py-1 text-[10px] tracking-[0.12em] text-[#EDECF1]/85 backdrop-blur-sm">
        {AI_STAGE_LABELS[stage]}
      </div>
    </div>
  );
}

export function V3WorkReel({
  project,
  hovered,
  variant = "card",
  diving = false,
}: V3WorkReelProps) {
  switch (project.slug) {
    case "doctor-workspace":
      return (
        <DoctorWorkspaceReel
          hovered={hovered}
          variant={variant}
          diving={diving}
        />
      );
    case "y360":
      return (
        <Y360BrowserReel
          hovered={hovered}
          variant={variant}
          diving={diving}
        />
      );
    case "kcb-portal":
      return (
        <KcbMultiDeviceReel
          hovered={hovered}
          variant={variant}
          diving={diving}
        />
      );
    case "ecommerce-ai":
      return <EcommerceAiReel hovered={hovered} />;
    default:
      return (
        <DoctorWorkspaceReel
          hovered={hovered}
          variant={variant}
          diving={diving}
        />
      );
  }
}

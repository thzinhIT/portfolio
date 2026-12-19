"use client";

import { type CSSProperties, useEffect, useMemo, useRef } from "react";
import { soundEngine } from "@/app/version-2/components/audio-engine";
import {
  computeCenterDwellSpeed,
  computeCylinderLayout,
  computePanelVisuals,
  findNearestPanel,
  wrapCylinderAngle,
} from "./cc-carousel-math";

export interface FlexCarouselSlide {
  src: string | null;
  label: string;
  sublabel?: string;
  metric?: string;
  dimensions?: string;
}

export interface V3FlexCarouselProps {
  slides: FlexCarouselSlide[];
  accentColor?: string;
  hovered?: boolean;
  variant?: "card" | "hero";
  diving?: boolean;
  onActiveChange?: (index: number) => void;
  onCardClick?: (index: number) => void;
}

interface CylinderPanel {
  panelIndex: number;
  slideIndex: number;
  slide: FlexCarouselSlide;
}

export function V3FlexCarousel({
  slides,
  accentColor = "#B4A1FB",
  hovered = false,
  variant = "card",
  diving = false,
  onActiveChange,
  onCardClick,
}: V3FlexCarouselProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const hoveredRef = useRef(hovered);
  const divingRef = useRef(diving);
  const onActiveChangeRef = useRef(onActiveChange);
  const onCardClickRef = useRef(onCardClick);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    divingRef.current = diving;
  }, [diving]);

  useEffect(() => {
    onActiveChangeRef.current = onActiveChange;
  }, [onActiveChange]);

  useEffect(() => {
    onCardClickRef.current = onCardClick;
  }, [onCardClick]);

  const panels = useMemo<CylinderPanel[]>(() => {
    if (slides.length === 0) return [];
    const repeatSets = Math.max(1, Math.ceil(10 / slides.length));
    const totalPanels = repeatSets * slides.length;
    return Array.from({ length: totalPanels }, (_, pIdx) => {
      const slideIndex = pIdx % slides.length;
      return {
        panelIndex: pIdx,
        slideIndex,
        slide: slides[slideIndex],
      };
    });
  }, [slides]);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const slideCount = slides.length;
    const panelCount = panels.length;
    if (!root || !stage || slideCount === 0 || panelCount === 0) return;

    const panelEls = Array.from(stage.querySelectorAll<HTMLElement>(".v3-cc-p"));
    const sheenEls = panelEls.map((el) => el.querySelector<HTMLElement>(".v3-cc-gl"));
    const shadeEls = panelEls.map((el) => el.querySelector<HTMLElement>(".v3-cc-sh"));
    const isHero = variant === "hero";

    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = mql.matches;
    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
    };
    mql.addEventListener("change", handleMotionChange);

    let stageW = root.clientWidth;
    let stageH = root.clientHeight;
    let layout = computeCylinderLayout(stageW, stageH, panelCount, 0.5625, isHero);

    let offset = 0;
    let vel = 0;
    let snapTarget: number | null = null;
    let snapHold = 0;
    let diveProgress = 0;
    let wasDiving = false;
    let lastDiveTickMs = 0;

    let camX = 0;
    let camY = 0;
    let targetCamX = 0;
    let targetCamY = 0;

    let hoveredPanelIdx = -1;
    const hoverWeights = new Float32Array(panelCount);
    const panelVisible: Array<boolean | null> = Array.from(
      { length: panelCount },
      () => null,
    );
    let lastReportedSlide = -1;

    let activePointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastMoveTime = 0;
    let pressedSlideIdx = 0;
    let isDragging = false;
    let didDrag = false;

    let isInView = false;
    let hasEntered = false;
    let rafId = 0;
    let lastTime = 0;

    const setHoveredPanel = (nextIdx: number) => {
      if (nextIdx === hoveredPanelIdx) return;
      if (hoveredPanelIdx >= 0) {
        panelEls[hoveredPanelIdx]?.classList.remove("is-on");
      }
      hoveredPanelIdx = nextIdx;
      if (nextIdx >= 0) {
        panelEls[nextIdx]?.classList.add("is-on");
      }
    };

    const applyLayout = () => {
      stageW = root.clientWidth;
      stageH = root.clientHeight;
      layout = computeCylinderLayout(stageW, stageH, panelCount, 0.5625, isHero);

      const cardWPx = `${layout.cardW.toFixed(1)}px`;
      const cardHPx = `${layout.cardH.toFixed(1)}px`;
      const marginLPx = `${(-layout.cardW * 0.5).toFixed(1)}px`;
      const marginTPx = `${(-layout.cardH * 0.5).toFixed(1)}px`;

      for (let i = 0; i < panelCount; i += 1) {
        const panelEl = panelEls[i];
        if (!panelEl) continue;
        panelEl.style.width = cardWPx;
        panelEl.style.height = cardHPx;
        panelEl.style.marginLeft = marginLPx;
        panelEl.style.marginTop = marginTPx;
      }

      stage.style.top = `${layout.centerY.toFixed(1)}px`;
      root.style.perspective = `${layout.perspective}px`;
      root.style.perspectiveOrigin = `50% ${layout.centerY.toFixed(1)}px`;
      root.style.setProperty("--cc-floor", `${layout.floorY}px`);
    };

    const renderVisuals = (dt: number) => {
      const hoverLerp = prefersReducedMotion ? 1 : Math.min(1, dt * 10);
      let anyHoverWeight = 0;

      for (let i = 0; i < panelCount; i += 1) {
        const targetHw =
          i === hoveredPanelIdx && !isDragging && !divingRef.current ? 1 : 0;
        hoverWeights[i] += (targetHw - hoverWeights[i]) * hoverLerp;
        if (hoverWeights[i] > anyHoverWeight) {
          anyHoverWeight = hoverWeights[i];
        }
      }

      stage.style.transform = `translateZ(${(diveProgress * layout.radius * 0.36).toFixed(1)}px) rotateX(${(-camY * 4.5 * (1 - diveProgress)).toFixed(2)}deg) rotateY(${(camX * 6.5 * (1 - diveProgress)).toFixed(2)}deg)`;

      for (let pIdx = 0; pIdx < panelCount; pIdx += 1) {
        const panelEl = panelEls[pIdx];
        if (!panelEl) continue;

        const deltaAngle = wrapCylinderAngle(
          layout.angles[pIdx] - offset,
          layout.totalSpan,
        );
        const vis = computePanelVisuals({
          deltaAngle,
          stageW,
          cardW: layout.cardW,
          cardH: layout.cardH,
          radius: layout.radius,
          hoverWeight: hoverWeights[pIdx],
          anyHoverWeight,
          diveProgress,
        });

        if (!vis.visible) {
          if (panelVisible[pIdx] !== false) {
            panelEl.style.visibility = "hidden";
            panelVisible[pIdx] = false;
          }
          continue;
        }

        if (panelVisible[pIdx] !== true) {
          panelEl.style.visibility = "";
          panelVisible[pIdx] = true;
        }

        panelEl.style.transform = `translate3d(${vis.x.toFixed(1)}px, 0, ${vis.z.toFixed(1)}px) rotateY(${vis.rotateYRad.toFixed(4)}rad) translateZ(${vis.popZ.toFixed(1)}px)`;

        const sheenEl = sheenEls[pIdx];
        if (sheenEl) {
          sheenEl.style.transform = `translate3d(${vis.sheenPercent.toFixed(1)}%, 0, 0)`;
        }

        const shadeEl = shadeEls[pIdx];
        if (shadeEl) {
          shadeEl.style.opacity = vis.shadeOpacity.toFixed(3);
        }
      }

      const nearest = findNearestPanel(offset, layout.angles, layout.totalSpan);
      const activePanel = hoveredPanelIdx >= 0 ? hoveredPanelIdx : nearest.index;
      const activeSlideIdx = ((activePanel % slideCount) + slideCount) % slideCount;
      if (activeSlideIdx !== lastReportedSlide) {
        lastReportedSlide = activeSlideIdx;
        onActiveChangeRef.current?.(activeSlideIdx);
      }
    };

    const tick = (now: number) => {
      if (!isInView) {
        rafId = 0;
        return;
      }

      const rawDt = lastTime > 0 ? (now - lastTime) / 1000 : 1 / 60;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0, rawDt));

      const isDivingNow = Boolean(divingRef.current) && !prefersReducedMotion;
      const targetDive = isDivingNow ? 1 : 0;
      diveProgress += (targetDive - diveProgress) * Math.min(1, dt * 5.5);

      if (isDivingNow) {
        wasDiving = true;
        snapTarget = null;
        snapHold = 0;
        if (hoveredPanelIdx >= 0) {
          setHoveredPanel(-1);
        }

        const step = Math.max(0.0001, layout.stepAngle);
        const diveVel = step * (0.4 + 14 * diveProgress * diveProgress);
        vel += (diveVel - vel) * Math.min(1, dt * 6);

        const prevStep = Math.floor(offset / step);
        offset += vel * dt;
        const nextStep = Math.floor(offset / step);

        if (nextStep > prevStep && now - lastDiveTickMs > 42) {
          const highSpeed = diveProgress > 0.55;
          if (!highSpeed || (nextStep & 1) === 0) {
            lastDiveTickMs = now;
            soundEngine.playKey();
          }
        }
      } else if (!isDragging) {
        if (wasDiving) {
          wasDiving = false;
          vel = Math.max(-3.2, Math.min(3.2, vel));
          const projected = offset + vel * 0.24;
          const n = findNearestPanel(projected, layout.angles, layout.totalSpan);
          snapTarget = projected + n.delta;
          snapHold = 0.65;
        }

        if (snapTarget !== null) {
          vel += (34 * (snapTarget - offset) - 9.5 * vel) * dt;
          offset += vel * dt;

          if (hoveredPanelIdx < 0) {
            snapHold -= dt;
            if (
              (snapHold <= 0 &&
                Math.abs(snapTarget - offset) < 0.006 &&
                Math.abs(vel) < 0.025) ||
              snapHold < -1.4
            ) {
              offset = snapTarget;
              vel = 0;
              snapTarget = null;
            }
          }
        } else {
          const nearest = findNearestPanel(offset, layout.angles, layout.totalSpan);
          const targetVel = prefersReducedMotion
            ? 0
            : computeCenterDwellSpeed(
                nearest.delta,
                layout.stepAngle,
                hoveredRef.current ? 0.16 : 0.3,
              );
          vel += (targetVel - vel) * Math.min(1, dt * 2.2);
          offset += vel * dt;
        }
      }

      const camEase = Math.min(1, dt * 5);
      const effCamX = prefersReducedMotion ? 0 : targetCamX;
      const effCamY = prefersReducedMotion ? 0 : targetCamY;
      camX += (effCamX - camX) * camEase;
      camY += (effCamY - camY) * camEase;

      renderVisuals(dt);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== 0) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId === 0) return;
      cancelAnimationFrame(rafId);
      rafId = 0;
    };

    applyLayout();
    renderVisuals(1 / 60);

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            applyLayout();
            if (!isInView) {
              renderVisuals(1 / 60);
            }
          })
        : null;
    resizeObserver?.observe(root);

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              if (entry.isIntersecting) {
                isInView = true;
                if (!hasEntered) {
                  hasEntered = true;
                  if (!prefersReducedMotion) {
                    offset = -layout.stepAngle * 2.2;
                    snapTarget = 0;
                    snapHold = 1.4;
                  }
                }
                startLoop();
              } else {
                isInView = false;
                stopLoop();
              }
            },
            { threshold: 0.05 },
          )
        : null;

    if (intersectionObserver) {
      intersectionObserver.observe(root);
    } else {
      isInView = true;
      startLoop();
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (activePointerId !== null) return;

      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastMoveTime = performance.now();
      isDragging = false;
      didDrag = false;

      const hitPanel = (e.target as Element | null)?.closest<HTMLElement>(".v3-cc-p");
      if (hitPanel && hitPanel.dataset.slide !== undefined) {
        const parsed = Number(hitPanel.dataset.slide);
        pressedSlideIdx = Number.isInteger(parsed) ? parsed : 0;
      } else {
        const nearest = findNearestPanel(offset, layout.angles, layout.totalSpan);
        pressedSlideIdx = ((nearest.index % slideCount) + slideCount) % slideCount;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && !isDragging && !divingRef.current) {
        const rect = root.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          targetCamX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          targetCamY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        }

        const panelNode = (e.target as Element | null)?.closest<HTMLElement>(".v3-cc-p");
        const rawIdx =
          panelNode && panelNode.dataset.panel !== undefined
            ? Number(panelNode.dataset.panel)
            : -1;
        const nextHovered =
          Number.isInteger(rawIdx) && rawIdx >= 0 && rawIdx < panelCount
            ? rawIdx
            : -1;

        if (nextHovered !== hoveredPanelIdx) {
          setHoveredPanel(nextHovered);
          if (nextHovered >= 0) {
            const nearest = findNearestPanel(offset, layout.angles, layout.totalSpan);
            snapTarget = offset + nearest.delta;
            snapHold = 0.85;
          }
        }
      }

      if (e.pointerId !== activePointerId) return;

      if (divingRef.current && !isDragging) {
        activePointerId = null;
        return;
      }

      const dx = Math.abs(e.clientX - startX);
      const dy = Math.abs(e.clientY - startY);
      const isTouch = e.pointerType === "touch";

      if (!isDragging) {
        if (isTouch && dy > 10 && dy > dx) {
          activePointerId = null;
          return;
        }

        const shouldDrag = isTouch ? dx > 10 && dx > dy : dx + dy > 6;
        if (!shouldDrag) return;

        isDragging = true;
        didDrag = true;
        lastX = e.clientX;
        lastMoveTime = performance.now();
        snapTarget = null;
        snapHold = 0;
        vel = 0;
        setHoveredPanel(-1);
        root.classList.add("is-drag");

        try {
          root.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer events without active capture target
        }
      }

      const nowMs = performance.now();
      const deltaX = e.clientX - lastX;
      const moveDt = Math.max(0.004, (nowMs - lastMoveTime) / 1000);
      lastX = e.clientX;
      lastMoveTime = nowMs;

      const angleDelta = -deltaX / Math.max(120, layout.radius);
      offset += angleDelta;
      const instVel = angleDelta / moveDt;
      vel = vel * 0.45 + instVel * 0.55;
    };

    const finishPointer = (e: PointerEvent, isCancel: boolean) => {
      if (e.pointerId !== activePointerId) return;

      const wasDragging = isDragging;
      const hadDragged = didDrag;
      const clickedSlide = pressedSlideIdx;

      activePointerId = null;
      isDragging = false;
      didDrag = false;
      root.classList.remove("is-drag");

      if (wasDragging) {
        try {
          if (root.hasPointerCapture(e.pointerId)) {
            root.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore capture release errors
        }

        if (performance.now() - lastMoveTime > 80) {
          vel *= 0.25;
        }
        vel = Math.max(-3.2, Math.min(3.2, vel));
        const projected = offset + vel * 0.32;
        const nearest = findNearestPanel(projected, layout.angles, layout.totalSpan);
        snapTarget = projected + nearest.delta;
        snapHold = 0.85;
      } else if (!hadDragged && !isCancel && !divingRef.current) {
        onCardClickRef.current?.(clickedSlide);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      finishPointer(e, false);
    };

    const onPointerCancel = (e: PointerEvent) => {
      finishPointer(e, true);
    };

    const onPointerLeave = () => {
      targetCamX = 0;
      targetCamY = 0;
      if (!isDragging) {
        setHoveredPanel(-1);
      }
    };

    root.addEventListener("pointerdown", onPointerDown);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerup", onPointerUp);
    root.addEventListener("pointercancel", onPointerCancel);
    root.addEventListener("pointerleave", onPointerLeave);

    return () => {
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      mql.removeEventListener("change", handleMotionChange);
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerup", onPointerUp);
      root.removeEventListener("pointercancel", onPointerCancel);
      root.removeEventListener("pointerleave", onPointerLeave);
      root.classList.remove("is-drag");
      setHoveredPanel(-1);
    };
  }, [panels, slides.length, variant]);

  return (
    <div
      ref={rootRef}
      data-cursor={
        variant === "hero" ? (diving ? "Inspecting" : "Hold") : "Open"
      }
      style={{ ["--cd-accent" as string]: accentColor } as CSSProperties}
      className={`v3-cc ${
        variant === "hero" ? "is-hero min-h-[300px]" : "is-card"
      }`}
    >
      <div ref={stageRef} className="v3-cc-stage">
        {panels.map(({ panelIndex, slideIndex, slide }) => (
          <div
            key={panelIndex}
            data-panel={panelIndex}
            data-slide={slideIndex}
            className="v3-cc-p"
          >
            <div className="v3-cc-f">
              {slide.src ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={slide.src}
                  alt=""
                  decoding="async"
                  draggable={false}
                />
              ) : (
                <div className="flex h-full w-full flex-col justify-between bg-[linear-gradient(160deg,#150e24_0%,#0d0917_55%,#06040b_100%)] p-4">
                  <div className="flex items-center justify-between">
                    <span className="v3-mono text-[10px] tracking-[0.14em] text-[#A4A2A9]/80 uppercase">
                      SCREEN {String(slideIndex + 1).padStart(2, "0")}
                    </span>
                    <span
                      className="size-1.5 rounded-full"
                      style={{ backgroundColor: accentColor }}
                    />
                  </div>
                  <div className="my-auto border border-[#EDECF1]/14 px-3 py-5 text-center">
                    <div
                      className="text-2xl font-black tracking-tight"
                      style={{ color: accentColor }}
                    >
                      {slide.metric ?? String(slideIndex + 1).padStart(2, "0")}
                    </div>
                    <div className="v3-mono mt-1.5 text-[11px] font-semibold tracking-[0.08em] text-[#EDECF1]/90 uppercase">
                      {slide.label}
                    </div>
                    {slide.sublabel ? (
                      <div className="mt-1 text-[10px] text-[#A4A2A9]/80">
                        {slide.sublabel}
                      </div>
                    ) : null}
                  </div>
                  <div className="h-0.5 w-full bg-[#EDECF1]/12">
                    <div
                      className="h-full w-1/2"
                      style={{ backgroundColor: accentColor }}
                    />
                  </div>
                </div>
              )}
              <i className="v3-cc-gl" aria-hidden="true" />
              <i className="v3-cc-sh" aria-hidden="true" />
            </div>

            <span className="v3-cc-sel" aria-hidden="true">
              <i className="cd-hd tl" />
              <i className="cd-hd tr" />
              <i className="cd-hd bl" />
              <i className="cd-hd br" />
              <b className="v3-cc-dims v3-mono">
                {slide.label}
                <em>{slide.dimensions ?? "784 × 1392"}</em>
              </b>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ComponentPropsWithoutRef,
  ElementType,
  ReactNode,
} from "react";
import { useEffect, useRef } from "react";

export interface FigmaHoverOverlayProps {
  /**
   * CSS selector for elements that snap the Figma bounding frame + W × H badge.
   * Defaults to buttons, links, role="button", and [data-figma-frame].
   */
  selector?: string;
  /**
   * Frame & dimension badge light color (matches the warm off-white Figma spec in screenshot).
   */
  frameColor?: string;
  /**
   * Accent color used when pressing mouse down on handles and on floating labels.
   */
  accentColor?: string;
  /**
   * Render the precision `+` crosshair cursor and live X/Y coordinates.
   */
  showCrosshair?: boolean;
  /**
   * Maximum viewport area ratio (0..1) for auto-snapping generic links/buttons.
   */
  maxAreaRatio?: number;
}

/**
 * Shared Figma-style selection bounding box (`W × H`) & precision crosshair overlay.
 * Place `<FigmaHoverOverlay />` once in a layout or page to activate across all buttons/links.
 */
export function FigmaHoverOverlay({
  selector = 'button, a, [role="button"], [data-figma-frame]',
  frameColor = "#F3F1E5",
  accentColor = "#B4A1FB",
  showCrosshair = true,
  maxAreaRatio = 0.18,
}: FigmaHoverOverlayProps) {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const crossRef = useRef<HTMLDivElement | null>(null);
  const coordRef = useRef<HTMLSpanElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const dimsRef = useRef<HTMLSpanElement | null>(null);
  const labelWrapRef = useRef<HTMLDivElement | null>(null);
  const labelTextRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (!finePointer) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const cursorEl = cursorRef.current;
    const crossEl = crossRef.current;
    const coordEl = coordRef.current;
    const frameEl = frameRef.current;
    const dimsEl = dimsRef.current;
    const labelWrapEl = labelWrapRef.current;
    const labelTextEl = labelTextRef.current;
    if (!frameEl || !dimsEl) return;

    const root = document.documentElement;
    let styleEl: HTMLStyleElement | null = null;
    if (showCrosshair) {
      root.classList.add("has-figma-cursor");
      styleEl = document.createElement("style");
      styleEl.setAttribute("data-figma-cursor", "");
      styleEl.textContent =
        "@media (hover:hover) and (pointer:fine){html.has-figma-cursor,html.has-figma-cursor *{cursor:none!important}}";
      document.head.appendChild(styleEl);
    }

    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let trailX = pointerX;
    let trailY = pointerY;
    let hasMoved = false;
    let pointerDirty = false;
    let isDown = false;
    let lastMoveAt = performance.now();
    let isStill = false;

    let activeTarget: HTMLElement | null = null;
    let mode: "" | "snap" | "label" = "";
    let lastCoordText = "";
    let lastDimsText = "";
    let labelWidth = -1;

    const box = { x: 0, y: 0, w: 0, h: 0 };

    const classifyTarget = (el: HTMLElement): "" | "snap" | "label" => {
      if (
        el.hasAttribute("data-figma-ignore") ||
        el.hasAttribute("data-cursor-none")
      ) {
        return "";
      }
      if (el.hasAttribute("data-figma-frame")) {
        return "snap";
      }
      if (el.dataset.cursorMode === "label" && el.dataset.cursor) {
        return "label";
      }
      if (!el.matches(selector) && el.dataset.cursor) {
        return "label";
      }
      const rect = el.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 8) return "";
      const viewportArea = Math.max(
        1,
        window.innerWidth * window.innerHeight
      );
      if (rect.width * rect.height > viewportArea * maxAreaRatio) {
        return el.dataset.cursor ? "label" : "";
      }
      return "snap";
    };

    const applyVisualState = () => {
      frameEl.style.opacity = hasMoved && mode === "snap" ? "1" : "0";

      if (cursorEl && crossEl && coordEl) {
        cursorEl.style.opacity = hasMoved ? "1" : "0";
        if (isDown) {
          crossEl.style.transform = "scale(0.38) rotate(45deg)";
          crossEl.style.opacity = "0.75";
        } else if (mode === "snap") {
          crossEl.style.transform = "scale(0.45)";
          crossEl.style.opacity = "0.55";
        } else if (mode === "label") {
          crossEl.style.transform = "rotate(45deg) scale(0.8)";
          crossEl.style.opacity = "0.85";
        } else {
          crossEl.style.transform = "scale(1)";
          crossEl.style.opacity = "1";
        }

        const hideCoords = mode === "snap" || mode === "label" || isStill;
        coordEl.style.opacity = hideCoords ? "0" : "0.72";
      }

      if (labelWrapEl) {
        const showLabel = hasMoved && mode === "label";
        labelWrapEl.style.opacity = showLabel ? "1" : "0";
        const pill = labelWrapEl.firstElementChild as HTMLElement | null;
        if (pill) {
          pill.style.clipPath = showLabel
            ? "inset(0 0% 0 0)"
            : "inset(0 100% 0 0)";
        }
      }
    };

    const updateHandleColors = (pressed: boolean) => {
      const handles = frameEl.querySelectorAll<HTMLElement>("[data-figma-h]");
      handles.forEach((h) => {
        h.style.backgroundColor = pressed ? accentColor : "transparent";
        h.style.borderColor = pressed ? accentColor : frameColor;
      });
    };

    const evaluateHover = (force = false) => {
      const hit = document.elementFromPoint(
        pointerX,
        pointerY
      ) as HTMLElement | null;
      const candidate =
        hit?.closest<HTMLElement>(`${selector}, [data-cursor]`) ?? null;

      if (candidate === activeTarget && !force) return;

      const hadSnap = mode === "snap";
      activeTarget = candidate;
      const nextMode = candidate ? classifyTarget(candidate) : "";
      mode = nextMode;

      if (nextMode === "snap" && !hadSnap) {
        box.x = pointerX - 6;
        box.y = pointerY - 6;
        box.w = 12;
        box.h = 12;
      }

      if (nextMode === "label" && candidate && labelTextEl) {
        labelTextEl.textContent = candidate.dataset.cursor || "OPEN";
        labelWidth = -1;
      }

      applyVisualState();
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      lastMoveAt = performance.now();
      if (!hasMoved) {
        trailX = pointerX;
        trailY = pointerY;
        hasMoved = true;
      }
      pointerDirty = true;
      evaluateHover();
    };

    let scrollTimer = 0;
    let lastScrollCheck = 0;
    const onScroll = () => {
      if (!hasMoved) return;
      const now = performance.now();
      if (now - lastScrollCheck > 90) {
        lastScrollCheck = now;
        evaluateHover(true);
      }
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => evaluateHover(true), 90);
    };

    const onPointerDown = () => {
      isDown = true;
      updateHandleColors(true);
      applyVisualState();
    };

    const onPointerUp = () => {
      isDown = false;
      updateHandleColors(false);
      applyVisualState();
    };

    const onDocLeave = () => {
      frameEl.style.opacity = "0";
      if (cursorEl) cursorEl.style.opacity = "0";
      if (labelWrapEl) labelWrapEl.style.opacity = "0";
    };

    const onDocEnter = () => {
      if (hasMoved) applyVisualState();
    };

    const onClickRevalidate = () => {
      [80, 420].forEach((ms) =>
        window.setTimeout(() => {
          if (hasMoved) evaluateHover(true);
        }, ms)
      );
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("scroll", onScroll, {
      passive: true,
      capture: true,
    });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onDocLeave);
    document.addEventListener("mouseenter", onDocEnter);
    window.addEventListener("click", onClickRevalidate);

    let rafId = 0;
    const tick = () => {
      if (pointerDirty && cursorEl) {
        cursorEl.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
        pointerDirty = false;
      }

      const followEase = prefersReduced ? 1 : 0.24;
      trailX += (pointerX - trailX) * followEase;
      trailY += (pointerY - trailY) * followEase;

      if (labelWrapEl) {
        if (labelWidth < 0) labelWidth = labelWrapEl.offsetWidth;
        const lx =
          trailX + 18 + labelWidth > window.innerWidth - 8
            ? trailX - 18 - labelWidth
            : trailX + 18;
        labelWrapEl.style.transform = `translate3d(${lx.toFixed(1)}px, ${(
          trailY + 16
        ).toFixed(1)}px, 0)`;
      }

      const nowStill = performance.now() - lastMoveAt > 900;
      if (nowStill !== isStill) {
        isStill = nowStill;
        applyVisualState();
      }

      if (mode !== "snap") {
        if (coordEl) {
          const nextCoord = `X ${String(Math.round(pointerX)).padStart(
            4,
            "0"
          )}  Y ${String(Math.round(pointerY)).padStart(4, "0")}`;
          if (nextCoord !== lastCoordText) {
            coordEl.textContent = nextCoord;
            lastCoordText = nextCoord;
          }
        }
      } else {
        if (!activeTarget || !activeTarget.isConnected) {
          evaluateHover(true);
        } else {
          const rect = activeTarget.getBoundingClientRect();
          const pad = (rect.height < 40 ? 6 : 8) - (isDown ? 3 : 0);
          const minH =
            (activeTarget.closest("header, nav") ? 36 : 30) - (isDown ? 6 : 0);

          const targetX = rect.left - pad;
          const targetW = rect.width + pad * 2;
          let targetY = rect.top - pad;
          let targetH = rect.height + pad * 2;
          if (targetH < minH) {
            targetY -= (minH - targetH) / 2;
            targetH = minH;
          }

          const snapEase = prefersReduced ? 1 : 0.28;
          box.x += (targetX - box.x) * snapEase;
          box.y += (targetY - box.y) * snapEase;
          box.w += (targetW - box.w) * snapEase;
          box.h += (targetH - box.h) * snapEase;

          frameEl.style.transform = `translate3d(${box.x.toFixed(
            1
          )}px, ${box.y.toFixed(1)}px, 0)`;
          frameEl.style.width = `${box.w.toFixed(1)}px`;
          frameEl.style.height = `${box.h.toFixed(1)}px`;

          const dimsText = `${Math.round(rect.width)} × ${Math.round(
            rect.height
          )}`;
          if (dimsText !== lastDimsText) {
            dimsEl.textContent = dimsText;
            lastDimsText = dimsText;
          }

          // Keep W × H pill visible if a tall card's bottom edge is below the viewport
          const bottomOverflow = box.y + box.h + 26 > window.innerHeight - 4;
          const topOverflow = box.y - 24 < 4;
          if (bottomOverflow && !topOverflow) {
            dimsEl.style.top = "-23px";
            dimsEl.style.bottom = "auto";
          } else if (bottomOverflow && topOverflow) {
            dimsEl.style.top = "auto";
            dimsEl.style.bottom = "8px";
          } else {
            dimsEl.style.top = "calc(100% + 8px)";
            dimsEl.style.bottom = "auto";
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(scrollTimer);
      root.classList.remove("has-figma-cursor");
      styleEl?.remove();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onDocLeave);
      document.removeEventListener("mouseenter", onDocEnter);
      window.removeEventListener("click", onClickRevalidate);
    };
  }, [selector, frameColor, accentColor, showCrosshair, maxAreaRatio]);

  return (
    <>
      {/* 1. Figma Bounding Frame: 4 inset lines + 4 true-hollow corner squares + W × H badge */}
      <div
        ref={frameRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[299] opacity-0 transition-opacity duration-150 will-change-[transform,width,height]"
        style={{ width: 10, height: 10, color: frameColor }}
      >
        {/* 4 edge segments stopping cleanly at the 4 corner handles */}
        <span className="absolute top-0 right-[3px] left-[3px] h-[1px] bg-current" />
        <span className="absolute right-[3px] bottom-0 left-[3px] h-[1px] bg-current" />
        <span className="absolute top-[3px] bottom-[3px] left-0 w-[1px] bg-current" />
        <span className="absolute top-[3px] right-0 bottom-[3px] w-[1px] bg-current" />

        {/* 4 hollow 7×7 corner handles */}
        <span
          data-figma-h
          style={{ borderColor: frameColor }}
          className="absolute -top-[3.5px] -left-[3.5px] size-[7px] border bg-transparent transition-colors duration-100"
        />
        <span
          data-figma-h
          style={{ borderColor: frameColor }}
          className="absolute -top-[3.5px] -right-[3.5px] size-[7px] border bg-transparent transition-colors duration-100"
        />
        <span
          data-figma-h
          style={{ borderColor: frameColor }}
          className="absolute -bottom-[3.5px] -left-[3.5px] size-[7px] border bg-transparent transition-colors duration-100"
        />
        <span
          data-figma-h
          style={{ borderColor: frameColor }}
          className="absolute -right-[3.5px] -bottom-[3.5px] size-[7px] border bg-transparent transition-colors duration-100"
        />

        {/* Dimensions pill (e.g. 160 × 45) */}
        <span
          ref={dimsRef}
          style={{ backgroundColor: frameColor }}
          className="v3-mono absolute top-[calc(100%+8px)] left-1/2 -translate-x-1/2 px-2 pt-[3px] pb-[2.5px] font-mono text-[10px] leading-none font-semibold tracking-[0.05em] whitespace-nowrap text-[#040306] shadow-sm tabular-nums"
        />
      </div>

      {/* 2. Precision `+` Crosshair + Coordinates */}
      {showCrosshair && (
        <div
          ref={cursorRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-[300] text-white opacity-0 mix-blend-difference"
        >
          <div
            ref={crossRef}
            className="absolute -top-[9px] -left-[9px] size-[19px] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          >
            <span className="absolute top-0 left-[9px] h-[19px] w-[1px] bg-current" />
            <span className="absolute top-[9px] left-0 h-[1px] w-[19px] bg-current" />
          </div>
          <span
            ref={coordRef}
            className="v3-mono absolute top-3 left-3.5 font-mono text-[10px] leading-none font-medium tracking-[0.08em] whitespace-nowrap uppercase opacity-70 tabular-nums transition-opacity duration-200"
          />
        </div>
      )}

      {/* 3. Optional Floating Label Pill for non-button zones */}
      <div
        ref={labelWrapRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[301] opacity-0"
      >
        <span
          style={{ backgroundColor: frameColor }}
          className="v3-mono flex items-center gap-2 px-3 pt-[8px] pb-[7px] font-mono text-[10.5px] leading-none font-semibold tracking-[0.1em] whitespace-nowrap text-[#040306] uppercase transition-[clip-path] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
        >
          <span
            className="size-1.5 shrink-0"
            style={{ backgroundColor: accentColor }}
          />
          <b ref={labelTextRef} className="font-semibold" />
        </span>
      </div>
    </>
  );
}

/* -----------------------------------------------------------
   Shared Reusable Figma Button & Wrapper Components
   ----------------------------------------------------------- */
type FigmaButtonVariant = "solid" | "outline" | "ghost";

const FIGMA_BUTTON_VARIANTS: Record<FigmaButtonVariant, string> = {
  solid:
    "bg-[#DFDFE4] text-[#040306] hover:bg-[#F3F1E5] active:bg-[#B4A1FB]",
  outline:
    "border border-[#EDECF1]/30 bg-[#040306]/75 text-[#EDECF1] backdrop-blur-sm hover:border-[#F3F1E5]",
  ghost:
    "border border-transparent bg-transparent text-[#EDECF1] hover:border-[#EDECF1]/25",
};

interface SharedFigmaButtonProps {
  variant?: FigmaButtonVariant;
  arrow?: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Shared editorial rectangular button matching the `VIEW CASE →` reference design.
 * Automatically triggers `<FigmaHoverOverlay />` with its live `W × H` pixel badge.
 */
export function FigmaButton({
  variant = "solid",
  arrow = false,
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & SharedFigmaButtonProps) {
  return (
    <button
      data-figma-frame=""
      className={`v3-mono inline-flex items-center justify-center gap-3 px-6 py-3 font-mono text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors ${FIGMA_BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    >
      <span>{children}</span>
      {arrow && <span aria-hidden="true">→</span>}
    </button>
  );
}

export function FigmaButtonLink({
  variant = "solid",
  arrow = false,
  children,
  className = "",
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & SharedFigmaButtonProps) {
  return (
    <a
      data-figma-frame=""
      className={`v3-mono inline-flex items-center justify-center gap-3 px-6 py-3 font-mono text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors ${FIGMA_BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    >
      <span>{children}</span>
      {arrow && <span aria-hidden="true">→</span>}
    </a>
  );
}

type FigmaCardVariant = "default" | "elevated" | "subtle" | "bare";

const FIGMA_CARD_VARIANTS: Record<FigmaCardVariant, string> = {
  default:
    "border border-[#EDECF1]/12 bg-[#0C0815]/80 transition-colors duration-300 hover:border-[#B4A1FB]/55 hover:bg-[#140C23]/45",
  elevated:
    "border border-[#EDECF1]/15 bg-[#0C0815] shadow-[0_16px_40px_rgba(4,3,6,0.75)] transition-colors duration-300 hover:border-[#B4A1FB]/60",
  subtle:
    "border border-[#EDECF1]/12 bg-[#040306]/80 transition-colors duration-300 hover:border-[#B4A1FB]/45",
  bare: "",
};

export type FigmaCardProps<T extends ElementType = "div"> = {
  as?: T;
  variant?: FigmaCardVariant;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className">;

/**
 * Shared reusable card primitive that automatically triggers `<FigmaHoverOverlay />`
 * with the white 1px Figma bounding box, 4 hollow corner handles, and live `W × H` badge.
 */
export function FigmaCard<T extends ElementType = "div">({
  as,
  variant = "default",
  className = "",
  children,
  ...rest
}: FigmaCardProps<T>) {
  const Tag = (as || "div") as ElementType;
  const variantClasses = FIGMA_CARD_VARIANTS[variant];
  return (
    <Tag
      data-figma-frame=""
      className={variantClasses ? `${variantClasses} ${className}` : className}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export type FigmaInspectableProps<T extends ElementType = "div"> = {
  as?: T;
} & Omit<ComponentPropsWithoutRef<T>, "as">;

/**
 * Optional wrapper to opt any arbitrary block/card into the Figma hover frame + W × H badge.
 */
export function FigmaInspectable<T extends ElementType = "div">({
  as,
  children,
  ...rest
}: FigmaInspectableProps<T>) {
  const Tag = (as || "div") as ElementType;
  return (
    <Tag data-figma-frame="" {...rest}>
      {children}
    </Tag>
  );
}

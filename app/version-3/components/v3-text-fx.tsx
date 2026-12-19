"use client";

import { type RefObject, useEffect, useId, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

/* -----------------------------------------------------------
   1. TrueFocus (GSAP + CSS filter blur, matching diegogomes.nl)
   ----------------------------------------------------------- */
interface TrueFocusProps {
  phrases: string[];
  intervalMs?: number;
}

export function TrueFocus({ phrases, intervalMs = 2200 }: TrueFocusProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || phrases.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % phrases.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [paused, phrases.length, intervalMs]);

  return (
    <div
      className="v3-mono flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] uppercase tracking-[0.16em]"
      onMouseLeave={() => setPaused(false)}
    >
      {phrases.map((phrase, idx) => {
        const isActive = idx === activeIndex;
        return (
          <button
            key={phrase}
            type="button"
            data-figma-ignore=""
            onMouseEnter={() => {
              setPaused(true);
              setActiveIndex(idx);
            }}
            onFocus={() => {
              setPaused(true);
              setActiveIndex(idx);
            }}
            className={`relative px-2.5 py-1 transition-all duration-300 ${
              isActive
                ? "text-[#EDECF1] blur-0"
                : "text-[#A4A2A9]/60 blur-[1.4px] hover:text-[#EDECF1]"
            }`}
          >
            {isActive && (
              <>
                <span className="pointer-events-none absolute top-0 left-0 size-1.5 border-t border-l border-[#B4A1FB]" />
                <span className="pointer-events-none absolute top-0 right-0 size-1.5 border-t border-r border-[#B4A1FB]" />
                <span className="pointer-events-none absolute bottom-0 left-0 size-1.5 border-b border-l border-[#B4A1FB]" />
                <span className="pointer-events-none absolute right-0 bottom-0 size-1.5 border-r border-b border-[#B4A1FB]" />
              </>
            )}
            <span>/ {phrase}</span>
          </button>
        );
      })}
    </div>
  );
}

/* -----------------------------------------------------------
   2. DecryptedText (Lightweight cipher scramble resolve)
   ----------------------------------------------------------- */
const CIPHER_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-*#";

interface DecryptedTextProps {
  text: string;
  className?: string;
  triggerOnHover?: boolean;
}

export function DecryptedText({
  text,
  className = "",
  triggerOnHover = true,
}: DecryptedTextProps) {
  const [display, setDisplay] = useState(text);
  const rafRef = useRef<number>(0);

  const runDecrypt = () => {
    cancelAnimationFrame(rafRef.current);
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      rafRef.current = requestAnimationFrame(() => setDisplay(text));
      return;
    }
    const start = performance.now();
    const duration = Math.min(700, 220 + text.length * 16);

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const revealedCount = Math.floor(progress * text.length);

      let next = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === " " || i < revealedCount) {
          next += ch;
        } else {
          next += CIPHER_CHARS[Math.floor(Math.random() * CIPHER_CHARS.length)];
        }
      }
      setDisplay(next);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setDisplay(text);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    runDecrypt();
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <span
      className={className}
      onMouseEnter={triggerOnHover ? runDecrypt : undefined}
    >
      {display}
    </span>
  );
}

/* -----------------------------------------------------------
   3. BlurText (GSAP ScrollTrigger word-by-word blur reveal)
   ----------------------------------------------------------- */
interface BlurTextProps {
  text: string;
  className?: string;
}

export function BlurText({ text, className = "" }: BlurTextProps) {
  const rootRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const words = el.querySelectorAll<HTMLElement>("[data-blur-word]");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0.15, filter: "blur(8px)", y: 10 },
        {
          opacity: 1,
          filter: "blur(0px)",
          y: 0,
          duration: 0.65,
          stagger: 0.025,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text]);

  return (
    <p ref={rootRef} className={className}>
      {text.split(" ").map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          data-blur-word
          className="mr-[0.28em] inline-block will-change-transform"
        >
          {word}
        </span>
      ))}
    </p>
  );
}

/* -----------------------------------------------------------
   4. SplitTextReveal (GSAP SplitText chars/lines on scroll)
   ----------------------------------------------------------- */
interface SplitTextRevealProps {
  text: string;
  as?: "h2" | "h3" | "p" | "span";
  mode?: "chars" | "lines";
  className?: string;
}

export function SplitTextReveal({
  text,
  as = "h2",
  mode = "chars",
  className = "",
}: SplitTextRevealProps) {
  const elRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let split: SplitText | null = null;
    const ctx = gsap.context(() => {
      split = SplitText.create(el, {
        type: mode === "chars" ? "chars,words" : "lines",
      });
      const targets = mode === "chars" ? split.chars : split.lines;
      gsap.from(targets, {
        yPercent: 75,
        opacity: 0,
        duration: 0.72,
        stagger: mode === "chars" ? 0.02 : 0.08,
        ease: "power4.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          once: true,
        },
      });
    }, el);

    return () => {
      ctx.revert();
      split?.revert();
    };
  }, [text, mode]);

  const Tag = as;
  return (
    <Tag ref={elRef as React.RefObject<HTMLHeadingElement>} className={className}>
      {text}
    </Tag>
  );
}

/* -----------------------------------------------------------
   5. CurvedLoop (React Bits style draggable SVG textPath loop)
   ----------------------------------------------------------- */
interface CurvedLoopProps {
  text?: string;
  speed?: number;
  className?: string;
}

export function CurvedLoop({
  text = "LET’S WORK ✦ AVAILABLE FOR FRONTEND & AI WEB ✦ HO CHI MINH CITY ✦ ",
  speed = 1.4,
  className = "",
}: CurvedLoopProps) {
  const pathId = useId();
  const textPathRef = useRef<SVGTextPathElement | null>(null);
  const offsetRef = useRef(0);
  const dragRef = useRef({ active: false, lastX: 0, velocity: 0 });
  const dirRef = useRef(1);

  const repeatedText = `${text}${text}${text}${text}`;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    const tick = () => {
      if (!dragRef.current.active) {
        dragRef.current.velocity *= 0.92;
        offsetRef.current -= speed * dirRef.current - dragRef.current.velocity;
      }

      if (offsetRef.current <= -1400) offsetRef.current += 1400;
      if (offsetRef.current > 0) offsetRef.current -= 1400;

      if (textPathRef.current) {
        textPathRef.current.setAttribute(
          "startOffset",
          `${offsetRef.current.toFixed(1)}px`
        );
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [speed]);

  return (
    <div
      data-cursor="Drag"
      onPointerDown={(e) => {
        dragRef.current.active = true;
        dragRef.current.lastX = e.clientX;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.lastX;
        dragRef.current.lastX = e.clientX;
        dragRef.current.velocity = dx * 0.45;
        dirRef.current = dx >= 0 ? -1 : 1;
        offsetRef.current += dx;
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onPointerCancel={() => {
        dragRef.current.active = false;
      }}
      className={`select-none overflow-hidden py-3 ${className}`}
    >
      <svg
        viewBox="0 0 1440 160"
        className="h-24 w-full overflow-visible sm:h-32"
        aria-label={text}
      >
        <defs>
          <path
            id={pathId}
            d="M -120 75 Q 720 155 1560 75"
            fill="none"
          />
        </defs>
        <text className="fill-[#EDECF1]/85 text-[40px] font-black tracking-[0.06em] uppercase sm:text-[48px]">
          <textPath
            ref={textPathRef}
            href={`#${pathId}`}
            startOffset="0px"
          >
            {repeatedText}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

/* -----------------------------------------------------------
   6. Global Magnet Binding Hook (React Bits Magnet via GSAP)
   ----------------------------------------------------------- */
export function useMagnetBindings(
  refreshKey?: string | boolean,
  containerRef?: RefObject<HTMLElement | null>
) {
  useEffect(() => {
    if (
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const els = Array.from(
      (containerRef?.current ?? document).querySelectorAll<HTMLElement>(
        "[data-magnetic]"
      )
    );

    const cleanups = els.map((el) => {
      const strength = Number(el.dataset.magnetic || "0.22");
      const xTo = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });

      const onMove = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        xTo(relX * strength);
        yTo(relY * strength);
      };

      const onLeave = () => {
        xTo(0);
        yTo(0);
      };

      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);

      return () => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
      };
    });

    return () => cleanups.forEach((fn) => fn());
  }, [refreshKey, containerRef]);
}

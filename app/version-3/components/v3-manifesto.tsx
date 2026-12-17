"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MANIFESTO_BEATS, MANIFESTO_TOOLS } from "../data/v3-data";

gsap.registerPlugin(ScrollTrigger);

export function V3Manifesto() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const ceilingRef = useRef<HTMLDivElement | null>(null);
  const floorRef = useRef<HTMLDivElement | null>(null);
  const bgWordsRef = useRef<HTMLDivElement | null>(null);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [activeBeat, setActiveBeat] = useState(0);
  const [tickerStep, setTickerStep] = useState(0);

  // Subtle live weekly tool ticker while user reads Beat 0 ("THE TOOLS CHANGE EVERY WEEK.")
  useEffect(() => {
    if (activeBeat !== 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = window.setInterval(() => {
      setTickerStep((s) => s + 1);
    }, 1150);
    return () => window.clearInterval(id);
  }, [activeBeat]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const totalBeats = MANIFESTO_BEATS.length;
    let lastBeat = 0;

    const ctx = gsap.context(() => {
      // Position beats: Beat 0 visible, Beats 1..4 hidden below
      beatRefs.current.forEach((el, i) => {
        if (!el) return;
        gsap.set(el, {
          autoAlpha: i === 0 ? 1 : 0,
          yPercent: i === 0 ? 0 : 28,
          scale: i === 0 ? 1 : 0.94,
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=320%",
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            const idx = Math.min(totalBeats - 1, Math.floor(p * totalBeats));
            if (idx !== lastBeat) {
              lastBeat = idx;
              setActiveBeat(idx);
              if (idx > 0) {
                setTickerStep(idx * 4 + 12);
              }
            }

            // Fly smoothly forward into the 3D tunnel (ceiling + floor scroll in sync)
            const travel = p * 560;
            if (ceilingRef.current) {
              ceilingRef.current.style.backgroundPosition = `0px ${-travel.toFixed(1)}px`;
            }
            if (floorRef.current) {
              floorRef.current.style.backgroundPosition = `0px ${travel.toFixed(1)}px`;
            }
          },
        },
      });

      // Scroll giant wireframe tool stack smoothly upward across the entire pinned duration
      if (bgWordsRef.current) {
        tl.to(
          bgWordsRef.current,
          { yPercent: -52, ease: "none", duration: totalBeats },
          0
        );
      }

      // Sequential kinetic beat handoffs (0 -> 1 -> 2 -> 3 -> 4)
      for (let i = 0; i < totalBeats - 1; i++) {
        const curr = beatRefs.current[i];
        const next = beatRefs.current[i + 1];
        const at = i + 0.62;

        if (curr) {
          tl.to(
            curr,
            {
              yPercent: -30,
              scale: 0.93,
              autoAlpha: 0,
              ease: "power2.in",
              duration: 0.34,
            },
            at
          );
        }
        if (next) {
          tl.fromTo(
            next,
            { yPercent: 30, scale: 0.94, autoAlpha: 0 },
            {
              yPercent: 0,
              scale: 1,
              autoAlpha: 1,
              ease: "power3.out",
              duration: 0.4,
            },
            at + 0.14
          );
        }
      }

      // Brief hold on final beat before releasing pin
      tl.to({}, { duration: 0.4 }, totalBeats - 0.4);
    }, section);

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, []);

  const weekNum = ((15 + tickerStep) % 52) + 1;
  const activeTool = MANIFESTO_TOOLS[tickerStep % MANIFESTO_TOOLS.length];

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      className="relative isolate z-30 flex h-screen min-h-[650px] w-full flex-col items-center justify-center overflow-hidden border-t border-[#EDECF1]/12 bg-[#040306] shadow-[0_-40px_110px_rgba(4,3,6,0.94)]"
    >
      {/* Ambient Violet Depth Glow */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(180,161,251,0.16),rgba(12,8,21,0.45)_52%,transparent_78%)]"
        aria-hidden="true"
      />

      {/* 3D Perspective Tunnel — Ceiling Grid */}
      <div
        className="v3-tunnel-ceiling-wrap pointer-events-none absolute inset-x-0 top-0 z-[1] h-[48%] overflow-hidden"
        aria-hidden="true"
      >
        <div ref={ceilingRef} className="v3-tunnel-ceiling" />
      </div>

      {/* 3D Perspective Tunnel — Floor Grid */}
      <div
        className="v3-tunnel-floor-wrap pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[48%] overflow-hidden"
        aria-hidden="true"
      >
        <div ref={floorRef} className="v3-tunnel-floor" />
      </div>

      {/* Giant Wireframe Outline Tool Names Stack (scrolls vertically behind headline) */}
      <div
        className="pointer-events-none absolute inset-0 z-[2] flex items-start justify-center overflow-hidden"
        aria-hidden="true"
      >
        <div
          ref={bgWordsRef}
          className="flex flex-col items-center gap-3 pt-[4vh] will-change-transform select-none"
        >
          {MANIFESTO_TOOLS.map((tool) => (
            <div
              key={tool}
              className="v3-outline-word text-center text-[clamp(4.8rem,16.5vw,15.5rem)] leading-[0.86] font-black tracking-[-0.04em] whitespace-nowrap uppercase"
            >
              {tool}
            </div>
          ))}
        </div>
      </div>

      {/* Center Pinned Editorial Stage */}
      <div className="relative z-10 mx-auto flex h-full w-full max-w-[1440px] flex-col items-center justify-center px-6 sm:px-11">
        {/* Beat Counter (01 / 05) */}
        <div className="v3-mono mb-6 text-[11px] tracking-[0.22em]">
          <span className="text-[#EDECF1]">
            {String(activeBeat + 1).padStart(2, "0")}
          </span>
          <span className="text-[#A4A2A9]/60">
            {" "}
            / {String(MANIFESTO_BEATS.length).padStart(2, "0")}
          </span>
        </div>

        {/* Stacked Animated Beats */}
        <div className="relative flex min-h-[160px] w-full max-w-5xl items-center justify-center sm:min-h-[240px]">
          {MANIFESTO_BEATS.map((beat, idx) => (
            <div
              key={beat.lines.join("-")}
              ref={(el) => {
                beatRefs.current[idx] = el;
              }}
              className={`absolute inset-0 flex flex-col items-center justify-center text-center will-change-transform ${
                idx === 0 ? "" : "invisible opacity-0"
              }`}
            >
              <h2 className="text-[clamp(2.3rem,6.8vw,6.2rem)] leading-[0.94] font-black tracking-[-0.04em] text-[#EDECF1] uppercase">
                {beat.lines.map((line, lineIdx) => (
                  <span
                    key={line}
                    className={`block ${
                      beat.highlightLine === lineIdx ? "text-[#B4A1FB]" : ""
                    }`}
                  >
                    {line}
                  </span>
                ))}
              </h2>
            </div>
          ))}
        </div>

        {/* Bottom Live Weekly Tool Ticker Badge ([ WEEK 16 ] [ NEW: GEMINI ]) */}
        <div className="v3-mono mt-10 flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase sm:mt-14">
          <span className="border border-[#EDECF1]/18 bg-[#040306]/85 px-3.5 py-1.5 text-[#EDECF1] backdrop-blur-sm">
            WEEK {String(weekNum).padStart(2, "0")}
          </span>
          <span className="border border-[#B4A1FB]/35 bg-[#0C0815]/85 px-3.5 py-1.5 text-[#A4A2A9] backdrop-blur-sm">
            NEW:{" "}
            <span className="font-bold text-[#B4A1FB]">{activeTool}</span>
          </span>
        </div>

        {/* Subtle Progress Dots */}
        <div
          className="mt-5 flex items-center gap-2"
          aria-label="Manifesto progress"
        >
          {MANIFESTO_BEATS.map((beat, idx) => (
            <span
              key={beat.lines[0]}
              className={`h-[2px] transition-all duration-300 ${
                idx === activeBeat
                  ? "w-8 bg-[#B4A1FB]"
                  : "w-2.5 bg-[#EDECF1]/20"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

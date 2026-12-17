"use client";

import { useEffect, useState } from "react";

interface V3IntroProps {
  onFinish: () => void;
}

export function V3Intro({ onFinish }: V3IntroProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 1350;
    let raf = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(onFinish, 180);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onFinish]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio intro"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#040306] p-6 text-[#EDECF1] sm:p-10"
    >
      {/* Top viewfinder metadata */}
      <div className="v3-mono flex items-center justify-between text-[11px] tracking-[0.18em] text-[#A4A2A9]">
        <span>TV.PORTFOLIO // V3.0</span>
        <button
          type="button"
          onClick={onFinish}
          className="border border-[#EDECF1]/25 px-3 py-1 text-[#EDECF1] transition hover:border-[#B4A1FB] hover:text-[#B4A1FB]"
        >
          SKIP INTRO →
        </button>
      </div>

      {/* Center calibration box */}
      <div className="relative mx-auto flex w-full max-w-md flex-col items-center border border-[#EDECF1]/12 bg-[#140C23]/30 px-6 py-10 text-center">
        <span className="absolute top-0 left-0 size-2.5 border-t border-l border-[#B4A1FB]" />
        <span className="absolute top-0 right-0 size-2.5 border-t border-r border-[#B4A1FB]" />
        <span className="absolute bottom-0 left-0 size-2.5 border-b border-l border-[#B4A1FB]" />
        <span className="absolute right-0 bottom-0 size-2.5 border-r border-b border-[#B4A1FB]" />

        <div className="v3-mono text-[10px] tracking-[0.25em] text-[#B4A1FB]">
          INITIALIZING STAGE
        </div>
        <div className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
          HELLO SGN
        </div>
        <div className="v3-mono mt-1.5 text-[11px] tracking-[0.2em] text-[#A4A2A9]">
          10.82°N · 106.62°E
        </div>

        <div className="mt-7 h-[2px] w-full overflow-hidden bg-[#EDECF1]/12">
          <div
            className="h-full bg-[#B4A1FB] transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="v3-mono mt-2 flex w-full justify-between text-[10px] text-[#A4A2A9]">
          <span>WEBGL / SCROLL DIRECTOR</span>
          <span className="text-[#EDECF1]">{String(progress).padStart(3, "0")}%</span>
        </div>
      </div>

      {/* Bottom cue */}
      <div className="v3-mono flex items-center justify-between text-[10px] tracking-[0.18em] text-[#A4A2A9]">
        <span>NGUYEN THANH VINH</span>
        <span>FRONTEND &amp; AI ENGINEER</span>
      </div>
    </div>
  );
}

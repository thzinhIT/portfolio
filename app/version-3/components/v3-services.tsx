"use client";

import { useState } from "react";
import { FigmaCard } from "@/components/ui/figma-hover-frame";
import { V3_SERVICES } from "../data/v3-data";
import { FlipText } from "./flip-text";
import { SplitTextReveal } from "./v3-text-fx";

interface V3ServicesProps {
  onHoverSound?: () => void;
}

export function V3Services({ onHoverSound }: V3ServicesProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = V3_SERVICES[activeIndex];

  return (
    <section
      id="services"
      className="border-t border-[#EDECF1]/10 py-20 sm:py-28"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="v3-mono text-xs uppercase tracking-[0.2em] text-[#B4A1FB]">
            04 · Services &amp; Capabilities
          </div>
          <SplitTextReveal
            text="What I Build"
            className="mt-2 text-3xl font-black tracking-tight text-[#EDECF1] sm:text-5xl"
          />
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#A4A2A9]">
          Designing and engineering production web interfaces, clinical SaaS,
          real-time communication flows, and high-craft interactive motion.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Numbered Interactive Services List */}
        <ol className="divide-y divide-[#EDECF1]/12 border-y border-[#EDECF1]/12">
          {V3_SERVICES.map((svc, idx) => {
            const isActive = idx === activeIndex;
            return (
              <li key={svc.id}>
                <button
                  type="button"
                  data-cursor="Inspect"
                  data-cursor-mode="label"
                  onMouseEnter={() => {
                    if (activeIndex !== idx) onHoverSound?.();
                    setActiveIndex(idx);
                  }}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  className={`v3-flip-trigger flex w-full items-start justify-between gap-4 py-6 text-left transition ${
                    isActive
                      ? "text-[#EDECF1]"
                      : "text-[#A4A2A9] hover:text-[#EDECF1]"
                  }`}
                >
                  <div className="flex items-baseline gap-5 sm:gap-7">
                    <span
                      className={`v3-mono text-xs ${
                        isActive ? "text-[#B4A1FB]" : "text-[#A4A2A9]/60"
                      }`}
                    >
                      {svc.num}
                    </span>
                    <div>
                      <h3 className="text-xl font-bold tracking-tight sm:text-3xl">
                        <FlipText
                          text={svc.title}
                          backClassName="text-[#B4A1FB]"
                        />
                      </h3>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#A4A2A9]">
                        {svc.subtitle}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`v3-mono mt-1 text-xs transition ${
                      isActive ? "translate-x-0 text-[#B4A1FB]" : "opacity-40"
                    }`}
                  >
                    ↗
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Sticky Hover Preview Panel */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <FigmaCard
            variant="elevated"
            className="relative overflow-hidden p-6 sm:p-8"
          >
            <div
              className="pointer-events-none absolute -top-20 -right-20 size-52 rounded-full bg-[#B4A1FB]/15 blur-3xl"
              aria-hidden="true"
            />
            <div className="v3-mono flex items-center justify-between text-[10px] tracking-[0.18em] text-[#B4A1FB]">
              <span>{active.accentLabel}</span>
              <span>SPEC {active.num}</span>
            </div>

            <div className="mt-6 text-4xl font-black tracking-tight text-[#EDECF1]">
              {active.metric}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#A4A2A9]">
              {active.subtitle}
            </p>

            <div className="mt-6 border-t border-[#EDECF1]/10 pt-5">
              <div className="v3-mono text-[10px] tracking-[0.16em] text-[#A4A2A9]">
                CORE STACK
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {active.tags.map((tag) => (
                  <span
                    key={tag}
                    className="v3-mono border border-[#B4A1FB]/30 bg-[#140C23]/70 px-3 py-1 text-[11px] text-[#EDECF1]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </FigmaCard>
        </div>
      </div>
    </section>
  );
}

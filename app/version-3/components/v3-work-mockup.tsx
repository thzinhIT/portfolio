"use client";

import { FigmaCard } from "@/components/ui/figma-hover-frame";
import { WORK_METRICS } from "../data/v3-data";

interface V3WorkMockupProps {
  slug: string;
}

export function V3WorkMockup({ slug }: V3WorkMockupProps) {
  const meta = WORK_METRICS[slug] ?? {
    badge: "FIG. — SYSTEM",
    statValue: "PROD",
    statLabel: "Shipped Architecture",
    tint: "#B4A1FB",
  };

  return (
    <FigmaCard
      variant="elevated"
      className="relative mb-6 overflow-hidden p-4 sm:p-5"
    >
      {/* Subtle blueprint grid */}
      <div
        className="v3-bg-grid pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
      />

      <div className="relative z-10 flex items-center justify-between border-b border-[#EDECF1]/10 pb-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2 rounded-full bg-[#EDECF1]/25" />
          <span className="size-2 rounded-full bg-[#EDECF1]/25" />
          <span
            className="size-2 rounded-full"
            style={{ backgroundColor: meta.tint }}
          />
        </div>
        <span className="v3-mono text-[10px] tracking-[0.16em] text-[#A4A2A9]">
          {meta.badge}
        </span>
      </div>

      {/* Bespoke schematic SVG preview per project */}
      <div className="relative z-10 mt-4 grid items-center gap-4 sm:grid-cols-[1fr_auto]">
        <svg
          viewBox="0 0 320 96"
          className="h-24 w-full"
          aria-hidden="true"
        >
          {/* Left node */}
          <rect
            x="4"
            y="18"
            width="86"
            height="60"
            rx="4"
            fill="#140C23"
            stroke="rgba(237,236,241,0.18)"
          />
          <rect x="14" y="30" width="44" height="5" rx="2" fill={meta.tint} />
          <rect x="14" y="42" width="64" height="4" rx="2" fill="rgba(237,236,241,0.28)" />
          <rect x="14" y="52" width="52" height="4" rx="2" fill="rgba(237,236,241,0.16)" />

          {/* Connector 1 */}
          <line
            x1="90"
            y1="48"
            x2="117"
            y2="48"
            stroke={meta.tint}
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />

          {/* Center engine */}
          <rect
            x="117"
            y="10"
            width="88"
            height="76"
            rx="4"
            fill="#040306"
            stroke={meta.tint}
            strokeOpacity="0.65"
          />
          {slug === "y360" ? (
            <>
              <polyline
                points="129,64 146,52 162,56 178,34 194,28"
                fill="none"
                stroke={meta.tint}
                strokeWidth="2"
              />
              <circle cx="178" cy="34" r="3" fill="#EDECF1" />
            </>
          ) : slug === "ecommerce-ai" ? (
            <>
              <circle cx="161" cy="42" r="14" fill="none" stroke={meta.tint} strokeWidth="1.5" />
              <circle cx="161" cy="42" r="5" fill={meta.tint} />
              <rect x="135" y="66" width="52" height="5" rx="2" fill="rgba(237,236,241,0.3)" />
            </>
          ) : (
            <>
              <rect x="129" y="24" width="64" height="8" rx="2" fill={meta.tint} fillOpacity="0.85" />
              <rect x="129" y="40" width="64" height="12" rx="2" fill="rgba(237,236,241,0.1)" />
              <rect x="129" y="58" width="44" height="12" rx="2" fill="rgba(237,236,241,0.16)" />
            </>
          )}

          {/* Connector 2 */}
          <line
            x1="205"
            y1="48"
            x2="232"
            y2="48"
            stroke={meta.tint}
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />

          {/* Right API / Live node */}
          <rect
            x="232"
            y="18"
            width="84"
            height="60"
            rx="4"
            fill="#140C23"
            stroke="rgba(237,236,241,0.18)"
          />
          <circle cx="246" cy="34" r="4" fill={meta.tint} />
          <rect x="256" y="31" width="46" height="6" rx="2" fill="rgba(237,236,241,0.45)" />
          <rect x="242" y="48" width="60" height="4" rx="2" fill="rgba(237,236,241,0.22)" />
          <rect x="242" y="58" width="48" height="4" rx="2" fill="rgba(237,236,241,0.14)" />
        </svg>

        <div className="border-t border-[#EDECF1]/10 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
          <div
            className="text-2xl font-black tracking-tight"
            style={{ color: meta.tint }}
          >
            {meta.statValue}
          </div>
          <div className="v3-mono mt-0.5 text-[10px] tracking-wider text-[#A4A2A9]">
            {meta.statLabel}
          </div>
        </div>
      </div>
    </FigmaCard>
  );
}

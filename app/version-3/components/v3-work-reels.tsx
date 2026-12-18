"use client";

import { useEffect, useRef, useState } from "react";
import type { CaseStudy } from "@/app/version-2/data/v2-portfolio";

interface V3WorkReelProps {
  project: CaseStudy;
  hovered: boolean;
  tintColor: string;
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
   ITEM 02 — Doctor Workspace (mirrors diegogomes.nl Earbuds Restore reel)
   4-phase looping Brand & System Reel:
   0: Blueprint Construction -> 1: Solid Clinical Blue Lockup ->
   2: 4-Col Sliding Swatches -> 3: Editorial Typeface Specimen
   ===================================================================== */
const DW_SWATCHES = [
  { name: "Clinical White", hex: "#F6F4F1", bg: "#F6F4F1", light: true },
  { name: "Night Void", hex: "#040306", bg: "#040306", light: false },
  { name: "Console Slate", hex: "#0E1525", bg: "#0E1525", light: false },
  { name: "Clean Blue", hex: "#2A4FFB", bg: "#2A4FFB", light: false },
] as const;

const DW_STAGE_LABELS = [
  "Doctor Workspace / Construction",
  "Doctor Workspace / Brand Lockup",
  "Doctor Workspace / Colour System",
  "Doctor Workspace / Typeface",
] as const;

function DoctorWorkspaceReel({ hovered }: { hovered: boolean }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(rootRef);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const intervalMs = hovered ? 1950 : 2800;
    const id = window.setInterval(() => {
      setPhase((prev) => (prev + 1) % 4);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [inView, hovered]);

  return (
    <div
      ref={rootRef}
      className="relative h-full w-full overflow-hidden bg-[#040306] select-none"
    >
      {/* Phase 0 & 1: Blueprint Construction -> Clean Clinical Blue Brand Lockup */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-colors duration-700 ${
          phase === 0 ? "bg-[#040306]" : "bg-[#2A4FFB]"
        }`}
      >
        {/* Subtle technical construction grid (visible in phase 0) */}
        <div
          className={`v3-bg-grid pointer-events-none absolute inset-0 transition-opacity duration-500 ${
            phase === 0 ? "opacity-90" : "opacity-0"
          }`}
        />

        <div className="relative flex flex-col items-center justify-center px-6 sm:flex-row sm:gap-7">
          {/* Geometric Clinical Emblem SVG with live anchor callouts in phase 0 */}
          <div className="relative size-24 sm:size-32">
            <svg
              viewBox="-60 -60 120 120"
              className={`h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                phase === 0 ? "scale-105 -rotate-3" : "scale-100 rotate-0"
              }`}
              aria-hidden="true"
            >
              {/* Outer circular ring */}
              <circle
                cx="0"
                cy="0"
                r="46"
                fill={phase === 0 ? "rgba(42,79,251,0.1)" : "#F6F4F1"}
                stroke={phase === 0 ? "#8CE9FF" : "none"}
                strokeWidth="1.5"
                strokeDasharray={phase === 0 ? "4 3" : "none"}
              />
              {/* Precision medical cross cutout / mark */}
              <path
                d="M-11 -26 H11 V-11 H26 V11 H11 V26 H-11 V11 H-26 V-11 H-11 Z"
                fill={phase === 0 ? "none" : "#2A4FFB"}
                stroke={phase === 0 ? "#F6F4F1" : "none"}
                strokeWidth="2"
              />
              {/* Construction anchor points + coordinates in phase 0 */}
              {phase === 0 && (
                <>
                  {[
                    [-46, 0],
                    [46, 0],
                    [0, -46],
                    [0, 46],
                    [-11, -26],
                    [26, 11],
                  ].map(([cx, cy], idx) => (
                    <g key={idx} transform={`translate(${cx} ${cy})`}>
                      <rect
                        x="-3"
                        y="-3"
                        width="6"
                        height="6"
                        fill="#040306"
                        stroke="#B4A1FB"
                        strokeWidth="1.4"
                      />
                    </g>
                  ))}
                  <line
                    x1="-56"
                    y1="0"
                    x2="56"
                    y2="0"
                    stroke="rgba(237,236,241,0.28)"
                    strokeWidth="0.7"
                    strokeDasharray="2 2"
                  />
                  <line
                    x1="0"
                    y1="-56"
                    x2="0"
                    y2="56"
                    stroke="rgba(237,236,241,0.28)"
                    strokeWidth="0.7"
                    strokeDasharray="2 2"
                  />
                </>
              )}
            </svg>

            {phase === 0 && (
              <span className="v3-mono absolute -top-5 -right-8 text-[9px] tracking-[0.14em] text-[#8CE9FF]">
                492:500
              </span>
            )}
          </div>

          {/* Wordmark Lockup */}
          <div className="mt-4 text-center sm:mt-0 sm:text-left">
            <div
              className={`text-3xl leading-[0.9] font-black tracking-[-0.04em] transition-all duration-500 sm:text-5xl ${
                phase === 0
                  ? "text-transparent [-webkit-text-stroke:1.2px_rgba(246,244,241,0.85)]"
                  : "text-[#F6F4F1]"
              }`}
            >
              doctor
              <br />
              workspace
            </div>
            <div
              className={`v3-mono mt-2.5 text-[10px] tracking-[0.18em] uppercase transition-opacity duration-500 ${
                phase === 0 ? "text-[#8CE9FF]/80" : "text-[#F6F4F1]/80"
              }`}
            >
              EMR · LIVE PATIENT QUEUE
            </div>
          </div>
        </div>
      </div>

      {/* Phase 2: 4-Column Sliding Color Swatch Curtain */}
      <div
        className={`pointer-events-none absolute inset-0 z-10 grid grid-cols-4 transition-opacity duration-300 ${
          phase >= 2 ? "opacity-100" : "opacity-0"
        }`}
      >
        {DW_SWATCHES.map((sw, idx) => (
          <div
            key={sw.hex}
            style={{
              backgroundColor: sw.bg,
              transitionDelay: phase >= 2 ? `${idx * 75}ms` : "0ms",
            }}
            className={`flex h-full flex-col justify-end p-3 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-5 ${
              phase >= 2 ? "translate-y-0" : "translate-y-full"
            } ${sw.light ? "text-[#040306]" : "text-[#F6F4F1]"}`}
          >
            <span className="v3-mono text-[8px] tracking-[0.14em] uppercase opacity-60 sm:text-[9px]">
              Primary
            </span>
            <span className="mt-0.5 text-xs font-black tracking-tight sm:text-base">
              {sw.name}
            </span>
            <span className="v3-mono mt-0.5 text-[9px] tracking-[0.1em] opacity-75 sm:text-[10px]">
              {sw.hex}
            </span>
          </div>
        ))}
      </div>

      {/* Phase 3: Editorial Typeface Specimen Wipe */}
      <div
        style={{
          clipPath:
            phase === 3 ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
        }}
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[#F6F4F1] p-6 text-[#040306] transition-[clip-path] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-10"
      >
        <div className="flex items-end gap-6 sm:gap-10">
          <div className="text-[clamp(4.8rem,10vw,8.5rem)] leading-[0.8] font-black tracking-[-0.05em]">
            Aa
          </div>
          <div className="flex flex-col gap-1 border-l border-[#040306]/15 pl-5 sm:pl-7">
            <span className="v3-mono text-[10px] tracking-[0.16em] text-[#2A4FFB] uppercase">
              Clinical UI System
            </span>
            <span className="text-2xl font-black tracking-tight sm:text-3xl">
              Satoshi
            </span>
            <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs sm:text-sm">
              <span className="font-black">Black</span>
              <span className="font-bold">Bold</span>
              <span className="font-medium">Medium</span>
              <span className="font-normal opacity-75">Regular</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom-left live reel stage caption */}
      <div className="v3-mono pointer-events-none absolute bottom-3.5 left-4 z-30 border border-[#EDECF1]/16 bg-[#08060D]/85 px-2.5 py-1 text-[10px] tracking-[0.12em] text-[#EDECF1]/85 backdrop-blur-sm">
        {DW_STAGE_LABELS[phase]}
      </div>
    </div>
  );
}

/* =====================================================================
   ITEM 03 — Y360 Pharmacist Platform (mirrors diegogomes.nl Fabio Capri reel)
   Floating 3D Tilted Browser Window with live animated app tour
   ===================================================================== */
function Y360BrowserReel({ hovered }: { hovered: boolean }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(rootRef);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = window.setInterval(() => {
      setActiveTab((prev) => (prev + 1) % 3);
    }, hovered ? 2000 : 3000);
    return () => window.clearInterval(id);
  }, [inView, hovered]);

  return (
    <div
      ref={rootRef}
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_20%,rgba(198,183,255,0.2),rgba(14,11,20,0.98)_65%,#040306_100%)] p-5 sm:p-9"
      style={{ perspective: "1200px" }}
    >
      <div className="v3-bg-grid pointer-events-none absolute inset-0 opacity-45" />

      {/* 3D Tilted Browser Rig (sways cleanly, dives on hover like reel--fabio) */}
      <div
        style={{
          transform: hovered
            ? "rotateY(-6deg) rotateX(4deg) scale(1.03)"
            : "rotateY(-15deg) rotateX(8deg) scale(0.98)",
          transformStyle: "preserve-3d",
        }}
        className="relative w-full max-w-[540px] overflow-hidden rounded-lg border border-[#EDECF1]/20 bg-[#0A0812] shadow-[0_32px_90px_rgba(0,0,0,0.85)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        {/* Browser Chrome Bar */}
        <div className="flex items-center justify-between border-b border-[#EDECF1]/12 bg-[#130E20] px-3.5 py-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-[#EDECF1]/25" />
            <span className="size-2.5 rounded-full bg-[#EDECF1]/25" />
            <span className="size-2.5 rounded-full bg-[#C6B7FF]" />
          </div>
          <span className="v3-mono text-[10px] tracking-[0.14em] text-[#A4A2A9]">
            y360.vn · PHARMACIST PORTAL
          </span>
          <span className="v3-mono text-[9px] text-[#C6B7FF]">LIVE</span>
        </div>

        {/* Browser App Viewport */}
        <div className="grid gap-3.5 p-4 sm:grid-cols-[1.15fr_0.85fr] sm:p-5">
          {/* Left: Live Telehealth Video/Voice Room + Course Progress */}
          <div className="flex flex-col gap-3">
            <div className="relative overflow-hidden rounded border border-[#C6B7FF]/30 bg-[linear-gradient(145deg,#19102C,#090611)] p-3.5">
              <div className="v3-mono flex items-center justify-between text-[9px] tracking-[0.14em] text-[#C6B7FF]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  LIVE CONSULT ROOM
                </span>
                <span>HD · 2-WAY</span>
              </div>

              {/* Animated Waveform Bars */}
              <div className="mt-4 flex h-12 items-end justify-center gap-1.5">
                {[38, 65, 92, 54, 84, 100, 62, 78, 45, 70, 88, 52].map(
                  (h, i) => (
                    <span
                      key={i}
                      style={{
                        height: `${activeTab === 1 ? Math.max(24, 100 - h * 0.6) : h}%`,
                      }}
                      className="w-1.5 rounded-full bg-gradient-to-t from-[#B4A1FB]/40 to-[#EDECF1] transition-all duration-700"
                    />
                  )
                )}
              </div>

              <div className="v3-mono mt-3 flex items-center justify-between text-[9px] text-[#A4A2A9]">
                <span>DR. NGUYEN · CARDIOLOGY</span>
                <span className="text-[#EDECF1]">14:28</span>
              </div>
            </div>

            {/* Learning Analytics Curve */}
            <div className="rounded border border-[#EDECF1]/10 bg-[#0F0B19] p-3">
              <div className="v3-mono flex items-center justify-between text-[9px] tracking-[0.12em] text-[#A4A2A9]">
                <span>CME PROGRESS ANALYTICS</span>
                <span className="text-[#C6B7FF]">94% AVG</span>
              </div>
              <svg viewBox="0 0 220 52" className="mt-2 h-11 w-full" aria-hidden="true">
                <defs>
                  <linearGradient id="y360Area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C6B7FF" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#C6B7FF" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 44 L36 36 L74 39 L112 22 L150 26 L186 11 L220 6 L220 52 L0 52 Z"
                  fill="url(#y360Area)"
                />
                <polyline
                  points="0,44 36,36 74,39 112,22 150,26 186,11 220,6"
                  fill="none"
                  stroke="#C6B7FF"
                  strokeWidth="2"
                />
                <circle cx="186" cy="11" r="3.5" fill="#EDECF1" />
              </svg>
            </div>
          </div>

          {/* Right: Interactive Course Module List */}
          <div className="flex flex-col justify-between gap-2 rounded border border-[#EDECF1]/10 bg-[#0E0A17] p-3">
            <div className="v3-mono text-[9px] tracking-[0.16em] text-[#A4A2A9]">
              ACTIVE MODULES
            </div>
            <div className="space-y-2">
              {[
                { code: "RX-01", title: "Clinical Pharmacy", pct: "100%" },
                { code: "RX-02", title: "Drug Interactions", pct: "86%" },
                { code: "RX-03", title: "Tele-Consult SOP", pct: "64%" },
              ].map((mod, idx) => {
                const isActive = idx === activeTab;
                return (
                  <div
                    key={mod.code}
                    className={`rounded border p-2 transition-all duration-500 ${
                      isActive
                        ? "border-[#C6B7FF]/60 bg-[#C6B7FF]/12"
                        : "border-[#EDECF1]/10 bg-[#07050C]/70 opacity-70"
                    }`}
                  >
                    <div className="v3-mono flex items-center justify-between text-[8px] text-[#C6B7FF]">
                      <span>{mod.code}</span>
                      <span>{mod.pct}</span>
                    </div>
                    <div className="mt-0.5 text-xs font-bold text-[#EDECF1]">
                      {mod.title}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="v3-mono border-t border-[#EDECF1]/10 pt-2 text-[8px] tracking-[0.14em] text-[#A4A2A9]">
              REACT + TS · WEBRTC
            </div>
          </div>
        </div>
      </div>

      {/* Bottom-left live caption */}
      <div className="v3-mono pointer-events-none absolute bottom-3.5 left-4 z-20 border border-[#EDECF1]/16 bg-[#08060D]/85 px-2.5 py-1 text-[10px] tracking-[0.12em] text-[#EDECF1]/85 backdrop-blur-sm">
        Y360 / Pharmacist Web App
      </div>
    </div>
  );
}

/* =====================================================================
   ITEM 04 — National Healthcare Facility Portal (mirrors diegogomes.nl Explore reel)
   3D Multi-Screen Floating Device Fan (Left + Center Elevated + Right)
   ===================================================================== */
function KcbMultiDeviceReel({ hovered }: { hovered: boolean }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(rootRef);
  const [focusIdx, setFocusIdx] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = window.setInterval(() => {
      setFocusIdx((prev) => (prev + 1) % 3);
    }, hovered ? 1800 : 2800);
    return () => window.clearInterval(id);
  }, [inView, hovered]);

  const facilities = [
    { name: "Cho Ray Hospital", city: "HCMC", code: "MOH-001", verified: true },
    { name: "Bach Mai Hospital", city: "Hanoi", code: "MOH-002", verified: true },
    { name: "Hue Central Clinic", city: "Hue", code: "MOH-003", verified: true },
  ];

  return (
    <div
      ref={rootRef}
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_20%,rgba(165,243,252,0.14),rgba(15,15,18,0.98)_60%,#070709_100%)] px-4 py-6"
      style={{ perspective: "1200px" }}
    >
      <div className="v3-bg-grid pointer-events-none absolute inset-0 opacity-35" />

      {/* 3-Device 3D Fan Rig (exact silhouette of diegogomes.nl Explore reel) */}
      <div
        style={{
          transform: hovered
            ? "rotateY(6deg) rotateX(3deg) scale(1.03)"
            : "rotateY(0deg) rotateX(2deg) scale(1)",
          transformStyle: "preserve-3d",
        }}
        className="relative flex items-center justify-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        {/* Left Tilted Device: Province Filter & RxJS Search */}
        <div
          style={{
            transform: hovered
              ? "translateX(14%) rotateY(16deg) scale(0.87)"
              : "translateX(20%) rotateY(20deg) scale(0.85)",
          }}
          className="hidden h-[250px] w-[158px] shrink-0 overflow-hidden rounded-[22px] border border-[#EDECF1]/18 bg-[#0B0D12] p-3 shadow-2xl transition-transform duration-700 sm:flex sm:flex-col sm:justify-between lg:h-[290px] lg:w-[178px]"
        >
          <div>
            <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[#EDECF1]/15" />
            <div className="v3-mono text-[8px] tracking-[0.14em] text-[#A5F3FC]">
              RXJS STREAM
            </div>
            <div className="mt-1 text-xs font-bold text-[#EDECF1]">
              Province Filter
            </div>
            <div className="mt-2.5 space-y-1.5">
              {["Ho Chi Minh", "Ha Noi", "Da Nang", "Can Tho"].map((p, i) => (
                <div
                  key={p}
                  className={`v3-mono flex items-center justify-between rounded px-2 py-1 text-[8px] ${
                    i === focusIdx % 4
                      ? "bg-[#A5F3FC]/20 text-[#A5F3FC]"
                      : "bg-[#EDECF1]/5 text-[#A4A2A9]"
                  }`}
                >
                  <span>{p}</span>
                  <span>●</span>
                </div>
              ))}
            </div>
          </div>
          <div className="v3-mono text-[8px] text-[#A4A2A9]/70">
            63 PROVINCES SYNCED
          </div>
        </div>

        {/* Center Hero Device: Ministry of Health Licensed Registry */}
        <div className="relative z-20 flex h-[275px] w-[198px] shrink-0 flex-col justify-between overflow-hidden rounded-[26px] border-2 border-[#A5F3FC]/45 bg-[#0D1017] p-3.5 shadow-[0_28px_80px_rgba(0,0,0,0.92)] sm:h-[310px] sm:w-[218px] lg:h-[340px] lg:w-[238px]">
          <div>
            <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-[#EDECF1]/20" />
            <div className="flex items-center justify-between">
              <div>
                <div className="v3-mono text-[8px] tracking-[0.16em] text-[#A5F3FC]">
                  MOH PORTAL · VN
                </div>
                <div className="mt-0.5 text-sm font-black tracking-tight text-[#EDECF1]">
                  Facility Lookup
                </div>
              </div>
              <span className="v3-mono rounded-full border border-[#A5F3FC]/40 bg-[#A5F3FC]/15 px-2 py-0.5 text-[8px] font-bold text-[#A5F3FC]">
                63+
              </span>
            </div>

            {/* Search bar */}
            <div className="v3-mono mt-3 flex items-center justify-between rounded border border-[#EDECF1]/15 bg-[#05070B] px-2.5 py-1.5 text-[8px] text-[#A4A2A9]">
              <span>thongtinkcb.gov.vn</span>
              <span className="text-[#A5F3FC]">⌕</span>
            </div>

            {/* Facility rows */}
            <div className="mt-3 space-y-2">
              {facilities.map((fac, idx) => {
                const isSelected = idx === focusIdx;
                return (
                  <div
                    key={fac.code}
                    className={`rounded-lg border p-2 transition-all duration-500 ${
                      isSelected
                        ? "border-[#A5F3FC]/60 bg-[#A5F3FC]/12"
                        : "border-[#EDECF1]/10 bg-[#080A0F]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#EDECF1]">
                        {fac.name}
                      </span>
                      <span className="size-1.5 rounded-full bg-emerald-400" />
                    </div>
                    <div className="v3-mono mt-0.5 flex items-center justify-between text-[8px] text-[#A4A2A9]">
                      <span>{fac.city}</span>
                      <span className="text-[#A5F3FC]">{fac.code}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="v3-mono flex items-center justify-between border-t border-[#EDECF1]/10 pt-2 text-[8px] text-[#A4A2A9]">
            <span>ANGULAR + PRIMENG</span>
            <span className="text-emerald-400">VERIFIED</span>
          </div>
        </div>

        {/* Right Tilted Device: License Telemetry & Inspector */}
        <div
          style={{
            transform: hovered
              ? "translateX(-14%) rotateY(-16deg) scale(0.87)"
              : "translateX(-20%) rotateY(-20deg) scale(0.85)",
          }}
          className="hidden h-[250px] w-[158px] shrink-0 overflow-hidden rounded-[22px] border border-[#EDECF1]/18 bg-[#0B0D12] p-3 shadow-2xl transition-transform duration-700 sm:flex sm:flex-col sm:justify-between lg:h-[290px] lg:w-[178px]"
        >
          <div>
            <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[#EDECF1]/15" />
            <div className="v3-mono text-[8px] tracking-[0.14em] text-[#A5F3FC]">
              PRIMENG GRID
            </div>
            <div className="mt-1 text-xs font-bold text-[#EDECF1]">
              License Audit
            </div>
            <div className="mt-3 rounded border border-emerald-400/30 bg-emerald-400/10 p-2 text-center">
              <div className="text-lg font-black text-emerald-300">99.8%</div>
              <div className="v3-mono text-[7px] text-[#A4A2A9]">
                INDEX ACCURACY
              </div>
            </div>
            <div className="mt-2.5 space-y-1.5">
              <div className="h-1.5 w-full rounded bg-[#EDECF1]/10">
                <div className="h-full w-4/5 rounded bg-[#A5F3FC]" />
              </div>
              <div className="h-1.5 w-full rounded bg-[#EDECF1]/10">
                <div className="h-full w-3/5 rounded bg-[#A5F3FC]/70" />
              </div>
            </div>
          </div>
          <div className="v3-mono text-[8px] text-[#A4A2A9]/70">
            GOVTECH REGISTRY
          </div>
        </div>
      </div>

      {/* Bottom-left live caption */}
      <div className="v3-mono pointer-events-none absolute bottom-3.5 left-4 z-30 border border-[#EDECF1]/16 bg-[#08060D]/85 px-2.5 py-1 text-[10px] tracking-[0.12em] text-[#EDECF1]/85 backdrop-blur-sm">
        KCB Portal / National Registry
      </div>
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

export function V3WorkReel({ project, hovered }: V3WorkReelProps) {
  switch (project.slug) {
    case "doctor-workspace":
      return <DoctorWorkspaceReel hovered={hovered} />;
    case "y360":
      return <Y360BrowserReel hovered={hovered} />;
    case "kcb-portal":
      return <KcbMultiDeviceReel hovered={hovered} />;
    case "ecommerce-ai":
      return <EcommerceAiReel hovered={hovered} />;
    default:
      return <DoctorWorkspaceReel hovered={hovered} />;
  }
}

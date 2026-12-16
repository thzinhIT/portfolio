"use client";

import { useEffect, useRef, useState } from "react";
import {
  HERO_DATA,
  TOTAL_METERS,
  ZONES,
  ZoneConfig,
  ZoneId,
} from "../data/v2-portfolio";

interface HudProps {
  currentMeter: number;
  activeZone: ZoneConfig;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onNavigateZone: (zoneId: ZoneId) => void;
}

export function Hud({
  currentMeter,
  activeZone,
  soundEnabled,
  onToggleSound,
  onNavigateZone,
}: HudProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const cursorRef = useRef<HTMLDivElement | null>(null);

  const isLight = activeZone.theme === "light";
  const pillClass = isLight ? "v2-pill-light" : "v2-pill-dark";
  const progressPct = Math.min(100, Math.max(0, (currentMeter / TOTAL_METERS) * 100));

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && cursorRef.current) {
        cursorRef.current.style.opacity = "1";
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }
    };
    const onLeave = () => {
      if (cursorRef.current) {
        cursorRef.current.style.opacity = "0";
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <>
      {/* Subtle custom cursor dot on desktop (DOM-driven, zero re-renders) */}
      <div
        ref={cursorRef}
        className={`pointer-events-none fixed top-0 left-0 z-50 hidden size-2.5 rounded-full opacity-0 transition-colors duration-300 md:block ${
          isLight ? "bg-slate-900/75" : "bg-white/85"
        }`}
        aria-hidden="true"
      />

      {/* Top Persistent HUD */}
      <header
        className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 px-4 py-4 sm:px-7 sm:py-5"
        role="banner"
      >
        {/* Top-left: Brand Pill */}
        <button
          type="button"
          onClick={() => onNavigateZone("home")}
          className={`${pillClass} pointer-events-auto inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 text-xs font-medium tracking-tight transition-all duration-300 hover:scale-[1.02]`}
        >
          <span className="v2-mono text-[11px] font-medium text-[#e8b482]">
            [||]
          </span>
          <span>{HERO_DATA.brandName}</span>
        </button>

        {/* Top-center: Segmented Pill Navbar (Desktop) */}
        <nav
          aria-label="Primary sections"
          className={`${pillClass} pointer-events-auto hidden items-center gap-1 rounded-full p-1 transition-all duration-300 lg:flex`}
        >
          {ZONES.map((zone) => {
            const isActive = zone.id === activeZone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => onNavigateZone(zone.id)}
                className={`v2-mono rounded-full px-3 py-1.5 text-[11px] tracking-wider transition-all duration-200 ${
                  isActive
                    ? isLight
                      ? "bg-[#111318] text-white shadow-sm"
                      : "bg-white text-[#0b0e17] shadow-sm"
                    : isLight
                      ? "text-slate-600 hover:text-slate-950"
                      : "text-slate-300 hover:text-white"
                }`}
              >
                {zone.navNumber} {zone.navLabel}
              </button>
            );
          })}
        </nav>

        {/* Top-right: Sound + Status Pill (Desktop) & Menu (Mobile) */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Mute sound" : "Enable sound"}
            className={`${pillClass} inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition-all duration-300 hover:scale-[1.02]`}
          >
            <span
              className={`size-2 rounded-full ${
                soundEnabled ? "bg-[#e8b482]" : "bg-slate-400/70"
              }`}
            />
            <span className="hidden sm:inline">
              {soundEnabled ? "Sound on" : "Sound off"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateZone("contact")}
            className={`${pillClass} hidden items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition-all duration-300 hover:scale-[1.02] sm:inline-flex`}
          >
            <span className="v2-status-dot size-2 rounded-full bg-indigo-400" />
            <span>{HERO_DATA.statusText}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className={`${pillClass} v2-mono inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] tracking-wider lg:hidden`}
          >
            {mobileMenuOpen ? "CLOSE ✕" : "MENU ="}
          </button>
        </div>
      </header>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex flex-col justify-between bg-[#090c16]/95 p-6 backdrop-blur-xl lg:hidden">
          <div className="flex items-center justify-between">
            <span className="v2-mono text-xs text-[#e8b482]">
              [||] {HERO_DATA.brandName}
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="v2-mono rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-white"
            >
              CLOSE ✕
            </button>
          </div>
          <div className="flex flex-col gap-3">
            {ZONES.map((zone) => (
              <button
                key={zone.id}
                type="button"
                onClick={() => {
                  onNavigateZone(zone.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-baseline justify-between border-b border-white/10 py-3 text-left ${
                  zone.id === activeZone.id ? "text-[#e8b482]" : "text-white"
                }`}
              >
                <span className="text-2xl font-semibold">
                  <span className="v2-mono mr-3 text-sm opacity-60">
                    {zone.navNumber}
                  </span>
                  {zone.navLabel}
                </span>
                <span className="v2-mono text-xs opacity-60">
                  {String(zone.meter).padStart(3, "0")} m
                </span>
              </button>
            ))}
          </div>
          <div className="v2-mono text-xs text-slate-400">
            {HERO_DATA.location} · {HERO_DATA.statusText}
          </div>
        </div>
      )}

      {/* Right-edge Vertical Progress Rail */}
      <aside
        aria-label="Walkthrough progress"
        className="pointer-events-none fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 sm:right-6 md:flex"
      >
        <div
          className={`v2-mono text-right text-[11px] tracking-wider transition-colors duration-300 ${
            isLight ? "text-slate-700" : "text-slate-300"
          }`}
        >
          <div className="font-medium">{activeZone.zoneName}</div>
          <div className="opacity-70">
            {String(currentMeter).padStart(3, "0")} / {TOTAL_METERS} m
          </div>
        </div>
        <div
          className={`relative h-36 w-[2px] overflow-hidden rounded-full ${
            isLight ? "bg-slate-900/15" : "bg-white/15"
          }`}
        >
          <div
            className="w-full rounded-full bg-[#e8b482] transition-all duration-150"
            style={{ height: `${progressPct}%` }}
          />
        </div>
      </aside>
    </>
  );
}

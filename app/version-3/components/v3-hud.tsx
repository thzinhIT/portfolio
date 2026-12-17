"use client";

import { useEffect, useState } from "react";
import { V3_CHAPTERS, type V3Chapter } from "../data/v3-data";
import { FlipText } from "./flip-text";

interface V3HudProps {
  activeChapter: V3Chapter;
  scrollProgress: number;
  soundOn: boolean;
  lightTheme?: boolean;
  onToggleSound: () => void;
  onReplayIntro: () => void;
  onNavigate: (selector: string) => void;
  onHoverSound?: () => void;
}

export function V3Hud({
  activeChapter,
  scrollProgress,
  soundOn,
  lightTheme = false,
  onToggleSound,
  onReplayIntro,
  onNavigate,
  onHoverSound,
}: V3HudProps) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const formatTimecode = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `00:00:${m}:${s}`;
  };

  const handleNavClick = (selector: string) => {
    onHoverSound?.();
    setMenuOpen(false);
    onNavigate(selector);
  };

  return (
    <>
      {/* Fixed Technical HUD Frame + Rulers + Corner Crosses */}
      <div
        className={`pointer-events-none fixed inset-0 z-30 ${
          lightTheme ? "v3-hud-light" : ""
        }`}
        aria-hidden="true"
      >
        <div
          className={`absolute inset-2.5 border transition-colors duration-300 sm:inset-5 ${
            lightTheme
              ? "border-[rgba(4,3,6,0.14)]"
              : "border-[rgba(237,236,241,0.12)]"
          }`}
        />
        <div className="v3-hud-ruler-top absolute top-2.5 right-10 left-10 h-1.5 opacity-60 sm:top-5 sm:right-14 sm:left-14" />
        <div className="v3-hud-ruler-left absolute top-14 bottom-14 left-2.5 hidden w-1.5 opacity-55 sm:left-5 md:block" />

        {[
          "top-1.5 left-1.5 sm:top-4 sm:left-4",
          "top-1.5 right-1.5 sm:top-4 sm:right-4",
          "bottom-1.5 left-1.5 sm:bottom-4 sm:left-4",
          "bottom-1.5 right-1.5 sm:bottom-4 sm:right-4",
        ].map((pos, idx) => (
          <span
            key={idx}
            className={`v3-mono absolute text-[11px] leading-none transition-colors duration-300 ${
              lightTheme ? "text-[#040306]/45" : "text-[#EDECF1]/45"
            } ${pos}`}
          >
            +
          </span>
        ))}
      </div>

      {/* Top Navigation Bar (aligned full-width inside HUD frame: Logo left, Nav + Tools right like diegogomes.nl) */}
      <header className="fixed inset-x-0 top-0 z-40 px-6 pt-5 sm:px-11 sm:pt-8">
        <div className="flex w-full items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleNavClick("#identity")}
            data-cursor="Top"
            data-magnetic="0.2"
            className={`v3-flip-trigger text-lg font-black tracking-tight transition-colors duration-300 ${
              lightTheme ? "text-[#040306]" : "text-[#EDECF1]"
            }`}
            aria-label="Thanh Vinh, back to top"
          >
            <FlipText
              text="TV."
              backText="TV."
              backClassName={lightTheme ? "text-[#5B3FE8]" : "text-[#B4A1FB]"}
            />
          </button>

          {/* Right-aligned Nav + Intro + Sound group (leaves center open for Stage 3 silhouette) */}
          <div className="v3-mono flex items-center gap-5 text-[11px] tracking-[0.16em] lg:gap-7">
            <nav
              aria-label="Primary navigation"
              className={`hidden items-center gap-5 transition-colors duration-300 md:flex lg:gap-7 ${
                lightTheme ? "text-[#040306]/75" : "text-[#EDECF1]/80"
              }`}
            >
              {[
                { id: "work", label: "WORK", href: "#work" },
                { id: "manifesto", label: "MANIFESTO", href: "#manifesto" },
                { id: "services", label: "SERVICES", href: "#services" },
                { id: "about", label: "ABOUT", href: "#about" },
                { id: "contact", label: "CONTACT", href: "#contact" },
              ].map((item) => {
                const isActive = activeChapter.id === item.id;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleNavClick(item.href)}
                    data-cursor="Go"
                    className={`v3-flip-trigger inline-flex items-center gap-1.5 transition ${
                      isActive
                        ? lightTheme
                          ? "border-b border-[#040306] pb-0.5 text-[#040306]"
                          : "border-b border-[#EDECF1] pb-0.5 text-[#EDECF1]"
                        : lightTheme
                          ? "hover:text-[#040306]"
                          : "hover:text-[#EDECF1]"
                    }`}
                  >
                    {isActive && (
                      <span
                        className={`inline-block size-1 ${
                          lightTheme ? "bg-[#040306]" : "bg-[#EDECF1]"
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <FlipText
                      text={item.label}
                      backClassName={
                        lightTheme ? "text-[#5B3FE8]" : "text-[#B4A1FB]"
                      }
                    />
                  </button>
                );
              })}
              <a
                href="/cv-nguyen-thanh-vinh.pdf"
                target="_blank"
                rel="noreferrer"
                data-cursor="PDF"
                className={`v3-flip-trigger transition-colors duration-300 ${
                  lightTheme ? "text-[#040306]" : "text-[#EDECF1]"
                }`}
              >
                <FlipText
                  text="▸ RÉSUMÉ"
                  backClassName={lightTheme ? "text-[#5B3FE8]" : "text-[#B4A1FB]"}
                />
              </a>
            </nav>

            {/* Minimal inline tools matching diegogomes.nl (▶ INTRO & .... SOUND OFF) */}
            <div className="flex items-center gap-4 lg:gap-6">
              <button
                type="button"
                onClick={() => {
                  onHoverSound?.();
                  onReplayIntro();
                }}
                data-cursor="Intro"
                data-magnetic="0.15"
                className={`v3-flip-trigger hidden items-center gap-1.5 transition-colors duration-300 sm:inline-flex ${
                  lightTheme
                    ? "text-[#040306]/85 hover:text-[#040306]"
                    : "text-[#EDECF1]/85 hover:text-[#EDECF1]"
                }`}
              >
                <span className="text-[9px]">▶</span>
                <FlipText
                  text="INTRO"
                  backClassName={lightTheme ? "text-[#5B3FE8]" : "text-[#B4A1FB]"}
                />
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={soundOn}
                data-cursor={soundOn ? "Mute" : "Audio"}
                data-magnetic="0.15"
                className={`inline-flex items-center gap-2 transition-colors duration-300 ${
                  lightTheme
                    ? "text-[#040306]/85 hover:text-[#040306]"
                    : "text-[#EDECF1]/85 hover:text-[#EDECF1]"
                }`}
              >
                <span className="flex h-2.5 items-end gap-[2px]" aria-hidden="true">
                  {[0, 1, 2, 3].map((i) => (
                    <i
                      key={i}
                      style={{
                        animationDelay: `${i * 0.14}s`,
                        animationPlayState: soundOn ? "running" : "paused",
                      }}
                      className={`v3-eq-bar block w-[2px] ${
                        soundOn
                          ? lightTheme
                            ? "h-2.5 bg-[#5B3FE8]"
                            : "h-2.5 bg-[#B4A1FB]"
                          : lightTheme
                            ? "h-[2px] bg-[#040306]/55"
                            : "h-[2px] bg-[#EDECF1]/55"
                      }`}
                    />
                  ))}
                </span>
                <span className="hidden sm:inline">
                  {soundOn ? "SOUND ON" : "SOUND OFF"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onHoverSound?.();
                  setMenuOpen((v) => !v);
                }}
                aria-expanded={menuOpen}
                className={`border px-2.5 py-1 text-[10px] backdrop-blur-md transition-colors duration-300 md:hidden ${
                  lightTheme
                    ? "border-[#040306]/25 bg-[#EDECF1]/85 text-[#040306]"
                    : "border-[#EDECF1]/25 bg-[#040306]/80 text-[#EDECF1]"
                }`}
              >
                {menuOpen ? "CLOSE" : "MENU"}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Fullscreen Mobile Index Drawer */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation index"
          className="fixed inset-0 z-40 flex flex-col justify-between bg-[#040306]/96 p-7 pt-24 backdrop-blur-2xl md:hidden"
        >
          <div>
            <p className="v3-mono text-[11px] tracking-[0.2em] text-[#B4A1FB]">
              INDEX · CHAPTERS
            </p>
            <ol className="mt-6 space-y-2">
              {V3_CHAPTERS.map((ch) => (
                <li key={ch.id}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(`#${ch.id}`)}
                    className="flex w-full items-baseline justify-between border-b border-[#EDECF1]/12 py-3 text-left"
                  >
                    <span className="text-2xl font-bold tracking-tight text-[#EDECF1]">
                      {ch.name}
                    </span>
                    <span className="v3-mono text-xs text-[#B4A1FB]">
                      {ch.num}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="v3-mono flex items-center justify-between border-t border-[#EDECF1]/15 pt-4 text-[11px] text-[#A4A2A9]">
            <span>SGN 10.82N 106.62E</span>
            <a
              href="/cv-nguyen-thanh-vinh.pdf"
              target="_blank"
              rel="noreferrer"
              className="text-[#B4A1FB]"
            >
              RÉSUMÉ ↗
            </a>
          </div>
        </div>
      )}

      {/* Fixed Bottom HUD Bar */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-5 pb-3.5 sm:px-9 sm:pb-6"
        aria-hidden="true"
      >
        <div className="mx-auto max-w-[1440px]">
          <div
            className={`v3-mono flex items-center justify-between border-t bg-transparent px-2 pt-2.5 text-xs tracking-[0.14em] transition-colors duration-300 sm:text-sm ${
              lightTheme
                ? "border-[#040306]/15 text-[#040306]/60"
                : "border-[#EDECF1]/14 text-[#A4A2A9]"
            }`}
          >
            <div className="flex items-center gap-4">
              <span className={lightTheme ? "text-[#040306]" : "text-[#EDECF1]"}>
                {formatTimecode(elapsedSec)}
              </span>
              <span className="hidden sm:inline">
                <span className={lightTheme ? "text-[#040306]" : "text-[#B4A1FB]"}>
                  {activeChapter.num}
                </span>{" "}
                / {String(V3_CHAPTERS.length).padStart(2, "0")} —{" "}
                {activeChapter.name}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <span className="hidden md:inline">SGN 10.82N 106.62E</span>
              <div
                className={`h-[2px] w-20 overflow-hidden sm:w-28 ${
                  lightTheme ? "bg-[#040306]/15" : "bg-[#EDECF1]/15"
                }`}
              >
                <div
                  className={`h-full transition-[width] duration-75 ${
                    lightTheme ? "bg-[#040306]" : "bg-[#B4A1FB]"
                  }`}
                  style={{ width: `${Math.round(scrollProgress * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
